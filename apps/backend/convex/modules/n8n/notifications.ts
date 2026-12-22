import { v } from "convex/values";
import { internal } from "../../_generated/api";
import type { Id } from "../../_generated/dataModel";
import {
  env,
  internalAction,
  internalMutation,
  internalQuery,
  type MutationCtx,
} from "../../_generated/server";
import { sign } from "../../lib/hmac";
import { log } from "../../lib/log";
import type { eventType } from "../../schema";
import type { Infer } from "convex/values";

const RETRY_DELAYS_MS = [10_000, 60_000, 5 * 60_000, 30 * 60_000];

// Runs inside the caller's transaction: the loan change and its notification commit together.
export async function notify(ctx: MutationCtx, loanId: Id<"loans">, type: Infer<typeof eventType>) {
  const key = `${type}:${loanId}`;
  const eventId = await ctx.db.insert("events", {
    key,
    loanId,
    type,
    status: "pending",
    updatedAt: Date.now(),
  });
  await ctx.scheduler.runAfter(0, internal.modules.n8n.notifications.deliver, { eventId, attempt: 0 });
}

// Only the fields n8n needs: one recipient, the tool name and the dates.
export const payload = internalQuery({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const event = await ctx.db.get("events", eventId);
    if (!event || event.status === "sent") return null;
    const loan = await ctx.db.get("loans", event.loanId);
    if (!loan) return null;
    const tool = await ctx.db.get("tools", loan.toolId);
    const recipient = event.type === "requested" ? loan.ownerId : loan.borrowerId;
    const user = await ctx.db.get("users", recipient);
    return {
      key: event.key,
      type: event.type,
      to: user?.email ?? null,
      toolName: tool?.name ?? "Removed tool",
      startDate: loan.startDate,
      endDate: loan.endDate,
    };
  },
});

export const finish = internalMutation({
  args: { eventId: v.id("events"), error: v.optional(v.string()), willRetry: v.boolean() },
  handler: async (ctx, { eventId, error, willRetry }) => {
    const event = await ctx.db.get("events", eventId);
    if (!event) return;
    if (error) {
      log({
        level: willRetry ? "warning" : "error",
        source: "notifications",
        message: `${event.type} notification ${willRetry ? "delayed, will retry" : "failed"}: ${error}`,
        loanId: event.loanId,
      });
    }
    if (!willRetry) {
      const status = error ? "failed" : "sent";
      await ctx.db.patch("events", eventId, { status, updatedAt: Date.now() });
    }
  },
});

// Returns the reason when delivery fails, nothing when n8n accepted the message.
async function send(data: object) {
  const { N8N_WEBHOOK_URL: url, N8N_WEBHOOK_SECRET: secret } = env;
  if (!url || !secret) return "N8N_WEBHOOK_URL or N8N_WEBHOOK_SECRET is not set";
  const body = JSON.stringify(data);
  const timestamp = String(Date.now());
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-timestamp": timestamp,
        "x-signature": await sign(secret, timestamp, "notify", body),
      },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    return response.ok ? undefined : `n8n answered ${response.status}`;
  } catch {
    return "n8n is unreachable";
  }
}

export const deliver = internalAction({
  args: { eventId: v.id("events"), attempt: v.number() },
  handler: async (ctx, { eventId, attempt }) => {
    const data = await ctx.runQuery(internal.modules.n8n.notifications.payload, { eventId });
    if (!data) return;
    // Retrying cannot fix a missing address, so fail at once.
    const error = data.to ? await send(data) : "the recipient has no e-mail address";
    const willRetry = !!error && !!data.to && attempt < RETRY_DELAYS_MS.length;
    await ctx.runMutation(internal.modules.n8n.notifications.finish, { eventId, error, willRetry });
    if (willRetry) {
      await ctx.scheduler.runAfter(RETRY_DELAYS_MS[attempt], internal.modules.n8n.notifications.deliver, {
        eventId,
        attempt: attempt + 1,
      });
    }
  },
});
