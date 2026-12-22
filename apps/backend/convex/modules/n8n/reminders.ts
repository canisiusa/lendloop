import { v } from "convex/values";
import { internalMutation, internalQuery } from "../../_generated/server";
import { log } from "../../lib/log";

const today = () => new Date(Date.now()).toISOString().slice(0, 10);
const keyFor = (loanId: string, date: string) => `reminder:${loanId}:${date}`;

const BATCH_SIZE = 100;

// One batch of approved loans past their end date, without those already reminded today.
// A page can be empty before the last one: follow continueCursor until isDone.
export const overdue = internalQuery({
  args: { cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, { cursor }) => {
    const date = today();
    const { page: loans, isDone, continueCursor } = await ctx.db
      .query("loans")
      .withIndex("by_status_and_end", (q) => q.eq("status", "approved").lt("endDate", date))
      .paginate({ cursor, numItems: BATCH_SIZE });
    const due = await Promise.all(
      loans.map(async (loan) => {
        const event = await ctx.db
          .query("events")
          .withIndex("by_key", (q) => q.eq("key", keyFor(loan._id, date)))
          .unique();
        if (event?.status === "sent") return null;
        const tool = await ctx.db.get("tools", loan.toolId);
        const borrower = await ctx.db.get("users", loan.borrowerId);
        return {
          loanId: loan._id,
          date,
          to: borrower?.email ?? null,
          toolName: tool?.name ?? "Removed tool",
          endDate: loan.endDate,
        };
      }),
    );
    return { page: due.filter((item) => item !== null), isDone, continueCursor };
  },
});

// Write-back from n8n. Safe to repeat: one row per loan and day, and "sent" is final.
export const record = internalMutation({
  args: { loanId: v.string(), date: v.string(), status: v.union(v.literal("sent"), v.literal("failed")) },
  handler: async (ctx, { loanId, date, status }) => {
    const id = ctx.db.normalizeId("loans", loanId);
    if (!id || !(await ctx.db.get("loans", id))) return false;
    const key = keyFor(id, date);
    const event = await ctx.db
      .query("events")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    const updatedAt = Date.now();
    if (status === "failed") {
      log({
        level: "error",
        source: "notifications",
        message: "Overdue reminder failed: no e-mail address, or the mail server refused it",
        loanId: id,
      });
    }
    if (!event) {
      await ctx.db.insert("events", { key, loanId: id, type: "reminder", status, updatedAt });
    } else if (event.status !== "sent") {
      await ctx.db.patch("events", event._id, { status, updatedAt });
    }
    return true;
  },
});
