/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, expect, test, vi } from "vitest";
import { internal } from "../_generated/api";
import { sign } from "../lib/hmac";
import schema from "../schema";

const modules = import.meta.glob("../**/*.ts");
const secret = "test-secret";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

async function setup() {
  vi.stubEnv("N8N_WEBHOOK_SECRET", secret);
  const t = convexTest(schema, modules);
  const loanId = await t.run(async (ctx) => {
    const borrowerId = await ctx.db.insert("users", {
      tokenIdentifier: "b", name: "B", email: "b@example.test", role: "user", trustedLender: false,
    });
    const ownerId = await ctx.db.insert("users", {
      tokenIdentifier: "o", name: "O", role: "user", trustedLender: false,
    });
    const toolId = await ctx.db.insert("tools", {
      ownerId, name: "Drill", category: "Other", condition: "Good",
      description: "", available: false, removed: false,
    });
    return await ctx.db.insert("loans", {
      toolId, ownerId, borrowerId,
      startDate: "2020-01-01", endDate: "2020-01-02", status: "approved",
    });
  });
  const post = async (path: "overdue" | "reminders" | "errors", body: string, signature?: string, at = Date.now()) =>
    t.fetch(`/${path}`, {
      method: "POST",
      body,
      headers: {
        "x-timestamp": String(at),
        "x-signature": signature ?? (await sign(secret, String(at), path, body)),
      },
    });
  return { t, loanId, post };
}

test("rejects unsigned, tampered and old requests", async () => {
  const { post } = await setup();
  expect((await post("overdue", "{}", "0".repeat(64))).status).toBe(401);
  expect((await post("overdue", "{}", await sign(secret, "1", "overdue", "{}"), 1)).status).toBe(401);
  const now = Date.now();
  const otherPath = await sign(secret, String(now), "reminders", "{}");
  expect((await post("overdue", "{}", otherPath, now)).status).toBe(401);
});

test("overdue reminders are written once per day", async () => {
  const { t, loanId, post } = await setup();
  const { page: loans } = await (await post("overdue", "{}")).json();
  expect(loans).toEqual([
    { loanId, date: expect.any(String), to: "b@example.test", toolName: "Drill", endDate: "2020-01-02" },
  ]);
  const body = JSON.stringify({ loanId, date: loans[0].date, status: "sent" });
  expect((await post("reminders", body)).status).toBe(200);
  expect((await post("reminders", body)).status).toBe(200);
  await post("reminders", body.replace("sent", "failed"));
  const events = await t.run((ctx) => ctx.db.query("events").collect());
  expect(events.map((e) => e.status)).toEqual(["sent"]);
  expect(await t.query(internal.modules.n8n.reminders.overdue, { cursor: null })).toMatchObject({ page: [] });
});

// Reads the JSON lines written to the console, and keeps the test output clean.
function readLogs() {
  const lines: string[] = [];
  const keep = (line: string) => void lines.push(JSON.parse(line).message);
  vi.spyOn(console, "error").mockImplementation(keep);
  vi.spyOn(console, "warn").mockImplementation(keep);
  return lines;
}

test("rejected calls, bad content and n8n failures are logged", async () => {
  const { post } = await setup();
  const logs = readLogs();
  expect(await (await post("overdue", "{}", "0".repeat(64))).json()).toEqual({
    code: "INVALID_SIGNATURE", path: "/overdue", timestamp: expect.any(String),
  });
  expect((await post("reminders", "{}")).status).toBe(400);
  expect((await post("errors", "not json")).status).toBe(400);
  expect((await post("errors", JSON.stringify({ workflow: "Reminders", message: "boom for <a.b@example.test>" }))).status).toBe(200);
  expect(logs).toHaveLength(4);
  expect(logs[0]).toBe("/overdue: INVALID_SIGNATURE");
  expect(logs[1]).toBe("/reminders: INVALID_PAYLOAD");
  expect(logs[3]).toBe("Reminders: boom for <[e-mail]>");
});

test("a failed delivery is retried and its cause logged", async () => {
  const logs = readLogs();
  const { t, loanId } = await setup();
  vi.stubEnv("N8N_WEBHOOK_URL", "http://n8n.test/hook");
  vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }));
  const eventId = await t.run((ctx) =>
    ctx.db.insert("events", { key: "k", loanId, type: "approved", status: "pending", updatedAt: 0 }),
  );
  const status = () => t.run(async (ctx) => (await ctx.db.get("events", eventId))?.status);
  await t.action(internal.modules.n8n.notifications.deliver, { eventId, attempt: 0 });
  expect(await status()).toBe("pending");
  await t.action(internal.modules.n8n.notifications.deliver, { eventId, attempt: 4 });
  expect(await status()).toBe("failed");
  expect(logs).toEqual([
    "approved notification delayed, will retry: n8n answered 500",
    "approved notification failed: n8n answered 500",
  ]);
  vi.unstubAllGlobals();
});

test("overdue loans arrive in batches, and none is skipped", async () => {
  const { t, loanId, post } = await setup();
  await t.run(async (ctx) => {
    const loan = (await ctx.db.get("loans", loanId))!;
    const { _id, _creationTime, ...copy } = loan;
    for (let i = 0; i < 149; i++) await ctx.db.insert("loans", copy);
  });
  // Marks every loan as reminded and returns the size of each batch.
  const run = async () => {
    const sizes: number[] = [];
    let cursor: string | null = null;
    let done = false;
    while (!done) {
      const batch = await (await post("overdue", JSON.stringify({ cursor }))).json();
      for (const { loanId, date } of batch.page) {
        await post("reminders", JSON.stringify({ loanId, date, status: "sent" }));
      }
      sizes.push(batch.page.length);
      cursor = batch.continueCursor;
      done = batch.isDone;
    }
    return sizes;
  };
  expect((await run()).reduce((a, b) => a + b)).toBe(150);
  expect((await run()).reduce((a, b) => a + b)).toBe(0);
  expect((await post("overdue", '{"cursor":5}')).status).toBe(400);
});
