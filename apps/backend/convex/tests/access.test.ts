/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
import { api, internal } from "../_generated/api";
import schema from "../schema";

const modules = import.meta.glob("../**/*.ts");
const first = { paginationOpts: { numItems: 20, cursor: null } };
const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const drill = {
  name: "Drill",
  category: "Power tools",
  condition: "Good",
  description: "secret",
} as const;

async function setup() {
  const t = convexTest(schema, modules);
  const join = async (name: string) => {
    const as = t.withIdentity({ tokenIdentifier: name, name, email: `${name}@example.test` });
    const id = (await as.mutation(api.modules.users.controller.store)).data._id;
    return { as, id };
  };
  const owner = await join("owner");
  const borrower = await join("borrower");
  const stranger = await join("stranger");
  const admin = await join("admin");
  await t.mutation(internal.modules.users.internal.makeAdmin, { userId: admin.id });
  const toolId = (await owner.as.mutation(api.modules.tools.controller.create, drill)).data._id;
  const request = async (from = 1, to = 3, who = borrower) =>
    (await who.as.mutation(api.modules.loans.controller.request, { toolId, startDate: day(from), endDate: day(to) })).data._id;
  return { t, owner, borrower, stranger, admin, toolId, request };
}

test("public list exposes only name and category", async () => {
  const { t, toolId } = await setup();
  expect((await t.query(api.modules.tools.controller.listPublic, first)).page).toEqual([
    { _id: toolId, name: "Drill", category: "Power tools" },
  ]);
});

test("signed-out visitors cannot read or write", async () => {
  const { t } = await setup();
  await expect(t.query(api.modules.tools.controller.list, first)).rejects.toThrow("UNAUTHENTICATED");
  await expect(t.mutation(api.modules.tools.controller.create, drill)).rejects.toThrow("UNAUTHENTICATED");
});

test("only the owner edits, deletes, decides and marks returned", async () => {
  const { owner, borrower, stranger, admin, toolId, request } = await setup();
  await expect(stranger.as.mutation(api.modules.tools.controller.update, { toolId, ...drill })).rejects.toThrow("TOOL_NOT_OWNED");
  await expect(admin.as.mutation(api.modules.tools.controller.update, { toolId, ...drill })).rejects.toThrow("TOOL_NOT_OWNED");
  await expect(stranger.as.mutation(api.modules.tools.controller.remove, { toolId })).rejects.toThrow("TOOL_NOT_OWNED");

  const loanId = await request();
  for (const who of [borrower, stranger, admin]) {
    await expect(who.as.mutation(api.modules.loans.controller.decide, { loanId, approve: true })).rejects.toThrow("LOAN_NOT_FOUND");
  }
  await owner.as.mutation(api.modules.loans.controller.decide, { loanId, approve: true });
  await expect(borrower.as.mutation(api.modules.loans.controller.markReturned, { loanId })).rejects.toThrow("LOAN_NOT_FOUND");
  await expect(owner.as.mutation(api.modules.tools.controller.remove, { toolId })).rejects.toThrow("TOOL_ON_LOAN");
  await owner.as.mutation(api.modules.loans.controller.markReturned, { loanId });
  await owner.as.mutation(api.modules.tools.controller.remove, { toolId });
  expect((await owner.as.query(api.modules.tools.controller.list, first)).page).toEqual([]);
});

test("loans are visible only to the people involved and admins", async () => {
  const { owner, borrower, stranger, admin, request } = await setup();
  await request();
  expect((await borrower.as.query(api.modules.loans.controller.mine, first)).page).toHaveLength(1);
  expect((await owner.as.query(api.modules.loans.controller.incoming, first)).page).toHaveLength(1);
  expect((await stranger.as.query(api.modules.loans.controller.mine, first)).page).toEqual([]);
  expect((await stranger.as.query(api.modules.loans.controller.incoming, first)).page).toEqual([]);
  await expect(owner.as.query(api.modules.loans.controller.all, first)).rejects.toThrow("ADMIN_ONLY");
  const all = (await admin.as.query(api.modules.loans.controller.all, first)).page;
  expect(all).toHaveLength(1);
  expect(JSON.stringify(all)).not.toContain("@example.test");
});

test("each loan shows its recent automation activity", async () => {
  const { owner, request } = await setup();
  const loanId = await request();
  await owner.as.mutation(api.modules.loans.controller.decide, { loanId, approve: true });
  const [loan] = (await owner.as.query(api.modules.loans.controller.incoming, first)).page;
  expect(loan.activity.map((e) => e.type)).toEqual(["approved", "requested"]);
  expect(loan.activity[0]).not.toHaveProperty("key");
});

test("an account without an e-mail is reported to the developers", async () => {
  const { t } = await setup();
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  await t.withIdentity({ tokenIdentifier: "x" }).mutation(api.modules.users.controller.store);
  expect(JSON.parse(warn.mock.calls[0][0])).toMatchObject({ level: "warning", source: "auth" });
  warn.mockRestore();
});

test("admin powers: remove any listing and set trusted lender", async () => {
  const { owner, borrower, admin, toolId, request } = await setup();
  const loanId = await request();
  await expect(owner.as.mutation(api.modules.users.controller.setTrustedLender, { userId: owner.id, trusted: true })).rejects.toThrow("ADMIN_ONLY");
  await admin.as.mutation(api.modules.users.controller.setTrustedLender, { userId: owner.id, trusted: true });
  expect((await borrower.as.query(api.modules.tools.controller.list, first)).page[0].trustedLender).toBe(true);
  await expect(owner.as.query(api.modules.tools.controller.listForAdmin, first)).rejects.toThrow("ADMIN_ONLY");
  expect((await admin.as.query(api.modules.tools.controller.listForAdmin, first)).page).toMatchObject([
    { name: "Drill", ownerName: "owner" },
  ]);
  await admin.as.mutation(api.modules.tools.controller.remove, { toolId });
  expect((await borrower.as.query(api.modules.loans.controller.mine, first)).page[0]).toMatchObject({ _id: loanId, status: "declined" });
});

test("date rules and availability", async () => {
  const { t, owner, stranger, request } = await setup();
  await expect(request(-1, 2)).rejects.toThrow("LOAN_DATES_INVALID");
  await expect(request(3, 1)).rejects.toThrow("LOAN_DATES_INVALID");
  await expect(request(1, 2, owner)).rejects.toThrow("CANNOT_BORROW_OWN_TOOL");
  const booked = await request(1, 3);
  const clash = await request(3, 5, stranger);
  await owner.as.mutation(api.modules.loans.controller.decide, { loanId: booked, approve: true });
  expect((await t.query(api.modules.tools.controller.listPublic, first)).page).toEqual([]);
  await expect(owner.as.mutation(api.modules.loans.controller.decide, { loanId: clash, approve: true })).rejects.toThrow("TOOL_ALREADY_BOOKED");
  await expect(request(2, 4, stranger)).rejects.toThrow("TOOL_ALREADY_BOOKED");
  await owner.as.mutation(api.modules.loans.controller.markReturned, { loanId: booked });
  expect((await t.query(api.modules.tools.controller.listPublic, first)).page).toHaveLength(1);
});

test("every error has a code, path and timestamp, and fields only for validation", async () => {
  const { stranger, owner, toolId } = await setup();
  const errorOf = (call: Promise<unknown>) => call.then(() => null, (error) => error.data);
  const timestamp = expect.stringMatching(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
  expect(await errorOf(stranger.as.mutation(api.modules.tools.controller.update, { toolId, ...drill }))).toEqual({
    code: "TOOL_NOT_OWNED", path: "modules/tools/controller:update", timestamp,
  });
  const invalid = { ...drill, name: " ", description: "x".repeat(501) };
  expect(await errorOf(owner.as.mutation(api.modules.tools.controller.create, invalid))).toEqual({
    code: "VALIDATION_ERROR", path: "modules/tools/controller:create", timestamp,
    fields: { name: "TOOL_NAME_INVALID", description: "TOOL_DESCRIPTION_TOO_LONG" },
  });
});

test("lists are paginated and filtered by category", async () => {
  const { owner } = await setup();
  await owner.as.mutation(api.modules.tools.controller.create, { ...drill, name: "Rake", category: "Garden" });
  const one = await owner.as.query(api.modules.tools.controller.list, { paginationOpts: { numItems: 1, cursor: null } });
  expect(one.page.map((tool) => tool.name)).toEqual(["Drill"]);
  const two = await owner.as.query(api.modules.tools.controller.list, { paginationOpts: { numItems: 1, cursor: one.continueCursor } });
  expect(two.page.map((tool) => tool.name)).toEqual(["Rake"]);
  const garden = await owner.as.query(api.modules.tools.controller.list, { ...first, category: "Garden" });
  expect(garden.page.map((tool) => tool.name)).toEqual(["Rake"]);
});

test("an account without a name is shown by the start of its e-mail", async () => {
  const t = convexTest(schema, modules);
  const as = t.withIdentity({ tokenIdentifier: "x", email: "jane.doe@example.test" });
  await as.mutation(api.modules.users.controller.store);
  expect((await as.query(api.modules.users.controller.me)).data?.name).toBe("jane.doe");
});

test("sample tools go to a real account, once", async () => {
  const { t, stranger } = await setup();
  const seed = () => t.mutation(internal.modules.tools.internal.seed, { ownerEmail: "stranger@example.test" });
  await seed();
  await seed();
  const mine = await stranger.as.query(api.modules.tools.controller.mine, { paginationOpts: { numItems: 20, cursor: null } });
  expect(mine.page).toHaveLength(4);
  await expect(t.mutation(internal.modules.tools.internal.seed, { ownerEmail: "nobody@example.test" })).rejects.toThrow("No account");
});

test("only an admin reads a tool's detail and history, even once removed", async () => {
  const { t, owner, borrower, stranger, toolId, request } = await setup();
  await request(1, 3, borrower);
  await owner.as.mutation(api.modules.tools.controller.remove, { toolId });
  const paginationOpts = { numItems: 10, cursor: null };
  await expect(stranger.as.query(api.modules.tools.controller.detailForAdmin, { toolId })).rejects.toThrow("ADMIN_ONLY");
  await expect(stranger.as.query(api.modules.loans.controller.forTool, { toolId, paginationOpts })).rejects.toThrow("ADMIN_ONLY");
  await t.run(async (ctx) => {
    const user = (await ctx.db.query("users").collect()).find((u) => u.name === "stranger")!;
    await ctx.db.patch("users", user._id, { role: "admin" });
  });
  const { data } = await stranger.as.query(api.modules.tools.controller.detailForAdmin, { toolId });
  expect(data).toMatchObject({ name: "Drill", removed: true, owner: { email: "owner@example.test" } });
  const { page } = await stranger.as.query(api.modules.loans.controller.forTool, { toolId, paginationOpts });
  expect(page).toMatchObject([{ status: "declined", borrowerEmail: "borrower@example.test" }]);
  expect(page[0].activity.map((event) => event.type)).toEqual(["declined", "requested"]);
  const missing = await stranger.as.query(api.modules.tools.controller.detailForAdmin, { toolId: "nope" });
  expect(missing.data).toBeNull();
});

test("only an admin lists the users", async () => {
  const { owner, borrower, admin, request } = await setup();
  await request();
  await expect(owner.as.query(api.modules.users.controller.list, first)).rejects.toThrow("ADMIN_ONLY");
  const { page } = await admin.as.query(api.modules.users.controller.list, first);
  expect(page).toHaveLength(4);
  expect(page.find((user) => user._id === owner.id)).toMatchObject({ email: "owner@example.test", tools: 1, requests: 0 });
  expect(page.find((user) => user._id === borrower.id)).toMatchObject({ tools: 0, requests: 1 });
});

test("only an admin changes roles, never their own", async () => {
  const { owner, stranger, admin } = await setup();
  const { setRole, list } = api.modules.users.controller;
  await expect(owner.as.mutation(setRole, { userId: owner.id, role: "admin" })).rejects.toThrow("ADMIN_ONLY");
  await expect(admin.as.mutation(setRole, { userId: admin.id, role: "user" })).rejects.toThrow("CANNOT_CHANGE_OWN_ROLE");
  await admin.as.mutation(setRole, { userId: stranger.id, role: "admin" });
  expect((await stranger.as.query(list, first)).page).toHaveLength(4);
  await admin.as.mutation(setRole, { userId: stranger.id, role: "user" });
  await expect(stranger.as.query(list, first)).rejects.toThrow("ADMIN_ONLY");
});

test("pending requests are limited per tool and per person", async () => {
  const { t, owner, borrower, stranger, request } = await setup();
  await request();
  await expect(request(5, 6)).rejects.toThrow("LOAN_ALREADY_PENDING");

  const askFor = async (name: string) => {
    const id = (await owner.as.mutation(api.modules.tools.controller.create, { ...drill, name })).data._id;
    return borrower.as.mutation(api.modules.loans.controller.request, { toolId: id, startDate: day(1), endDate: day(2) });
  };
  for (const name of ["2", "3", "4", "5"]) await askFor(name);
  await expect(askFor("6")).rejects.toThrow("TOO_MANY_PENDING_REQUESTS");

  await t.run(async (ctx) => {
    const { _id, _creationTime, ...copy } = (await ctx.db.query("loans").first())!;
    for (let i = 0; i < 49; i++) await ctx.db.insert("loans", copy);
  });
  await expect(request(1, 2, stranger)).rejects.toThrow("TOOL_REQUESTS_FULL");
});

test("a request whose dates have passed can only be declined", async () => {
  const { t, owner, request } = await setup();
  const loanId = await request();
  await t.run((ctx) => ctx.db.patch("loans", loanId, { startDate: day(-3), endDate: day(-1) }));
  await expect(owner.as.mutation(api.modules.loans.controller.decide, { loanId, approve: true })).rejects.toThrow("LOAN_EXPIRED");
  await request(); // the old one no longer blocks a new request
  await owner.as.mutation(api.modules.loans.controller.decide, { loanId, approve: false });
});

test("a tool name stays on one line", async () => {
  const { owner } = await setup();
  await owner.as.mutation(api.modules.tools.controller.create, { ...drill, name: " Saw\r\nBcc:  x " });
  const mine = await owner.as.query(api.modules.tools.controller.mine, first);
  expect(mine.page.map((tool) => tool.name)).toContain("Saw Bcc: x");
});
