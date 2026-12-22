import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import { env, httpAction, type ActionCtx } from "./_generated/server";
import { errorBody, type ErrorCode } from "./lib/errors";
import { verify } from "./lib/hmac";
import { log } from "./lib/log";

const http = httpRouter();

const statuses = {
  INVALID_PAYLOAD: 400,
  INVALID_SIGNATURE: 401,
  LOAN_NOT_FOUND: 404,
  SERVER_MISCONFIGURED: 500,
  INTERNAL_ERROR: 500,
} satisfies Partial<Record<ErrorCode, number>>;
type HttpErrorCode = keyof typeof statuses;
type Result = { data: unknown } | { page: unknown[]; isDone: boolean; continueCursor: string } | { code: HttpErrorCode };

// Signed POST endpoint for n8n. Same success and error shapes as every other route.
// Rejections and crashes are all logged.
function signedRoute(name: string, handler: (ctx: ActionCtx, input: Record<string, unknown>) => Promise<Result>) {
  const path = `/${name}`;
  http.route({
    path,
    method: "POST",
    handler: httpAction(async (ctx, request) => {
      const fail = (code: HttpErrorCode, detail: string = code) => {
        log({ level: "error", source: "http", message: `${path}: ${detail}` });
        return Response.json(errorBody(code, path), { status: statuses[code] });
      };
      const secret = env.N8N_WEBHOOK_SECRET;
      if (!secret) return fail("SERVER_MISCONFIGURED", "N8N_WEBHOOK_SECRET is not set");
      const body = await request.text();
      const timestamp = request.headers.get("x-timestamp") ?? "";
      const signature = request.headers.get("x-signature") ?? "";
      if (!(await verify(secret, timestamp, name, body, signature))) return fail("INVALID_SIGNATURE");
      let input: unknown;
      try {
        input = JSON.parse(body);
      } catch {
        return fail("INVALID_PAYLOAD");
      }
      try {
        const result = await handler(ctx, (input ?? {}) as Record<string, unknown>);
        return "code" in result ? fail(result.code) : Response.json(result);
      } catch (error) {
        return fail("INTERNAL_ERROR", error instanceof Error ? error.message : undefined);
      }
    }),
  });
}

signedRoute("overdue", async (ctx, { cursor = null }) => {
  if (cursor !== null && typeof cursor !== "string") return { code: "INVALID_PAYLOAD" };
  return await ctx.runQuery(internal.modules.n8n.reminders.overdue, { cursor });
});

signedRoute("reminders", async (ctx, { loanId, date, status }) => {
  if (
    typeof loanId !== "string" ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    (status !== "sent" && status !== "failed")
  ) {
    return { code: "INVALID_PAYLOAD" };
  }
  const found = await ctx.runMutation(internal.modules.n8n.reminders.record, { loanId, date, status });
  return found ? { data: null } : { code: "LOAN_NOT_FOUND" };
});

// The n8n error workflow reports every failed execution here.
signedRoute("errors", async (_ctx, { workflow, message }) => {
  if (typeof workflow !== "string" || typeof message !== "string") return { code: "INVALID_PAYLOAD" };
  log({ level: "error", source: "n8n", message: `${workflow}: ${message}` });
  return { data: null };
});

export default http;
