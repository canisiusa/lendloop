import type { PaginationOptions, PaginationResult } from "convex/server";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { appError, assertValid, type FieldErrors } from "../../lib/errors";
import { capped } from "../../lib/pagination";
import { notify } from "../n8n/notifications";
import { getLiveTool } from "../tools/service";

type User = Doc<"users">;

// Every request sends an e-mail, and removing a tool declines all its requests in one transaction.
export const MAX_PENDING_PER_BORROWER = 5;
export const MAX_PENDING_PER_TOOL = 50;

// shortcut: "today" is UTC, store a timezone per user if the board goes beyond one area
const todayUtc = () => new Date(Date.now()).toISOString().slice(0, 10);

function isDate(value: string) {
  const time = Date.parse(`${value}T00:00:00Z`);
  // Round trip rejects impossible dates such as 2027-02-30.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

// Dates are inclusive, so two ranges touching on the same day overlap.
async function assertNoOverlap(ctx: QueryCtx, toolId: Id<"tools">, start: string, end: string) {
  const approved = await ctx.db
    .query("loans")
    .withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", "approved"))
    .collect();
  if (approved.some((l) => start <= l.endDate && l.startDate <= end)) {
    throw await appError(ctx, "TOOL_ALREADY_BOOKED");
  }
}

// A request nobody answered before its end date no longer counts against its borrower.
// It still counts against the tool, so removing it stays within one transaction.
async function assertCanAsk(ctx: QueryCtx, borrowerId: Id<"users">, toolId: Id<"tools">) {
  const today = todayUtc();
  const mine = (
    await ctx.db
      .query("loans")
      .withIndex("by_borrower_and_status", (q) => q.eq("borrowerId", borrowerId).eq("status", "pending"))
      .collect()
  ).filter((l) => l.endDate >= today);
  if (mine.some((l) => l.toolId === toolId)) throw await appError(ctx, "LOAN_ALREADY_PENDING");
  if (mine.length >= MAX_PENDING_PER_BORROWER) throw await appError(ctx, "TOO_MANY_PENDING_REQUESTS");
  const waiting = await ctx.db
    .query("loans")
    .withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", "pending"))
    .take(MAX_PENDING_PER_TOOL);
  if (waiting.length === MAX_PENDING_PER_TOOL) throw await appError(ctx, "TOOL_REQUESTS_FULL");
}

// Someone else's loan looks the same as a missing one.
async function getOwnedLoan(ctx: QueryCtx, user: User, loanId: Id<"loans">) {
  const loan = await ctx.db.get("loans", loanId);
  if (!loan || loan.ownerId !== user._id) throw await appError(ctx, "LOAN_NOT_FOUND");
  return loan;
}

// Returns names only: no email or user id ever reaches the client.
async function present(ctx: QueryCtx, result: PaginationResult<Doc<"loans">>, events = 3) {
  const nameOf = async (id: Id<"users">) => (await ctx.db.get("users", id))?.name ?? "Neighbor";
  const page = await Promise.all(
    result.page.map(async ({ ownerId, borrowerId, ...loan }) => ({
      ...loan,
      // Latest first, without the internal key.
      activity: (
        await ctx.db
          .query("events")
          .withIndex("by_loan", (q) => q.eq("loanId", loan._id))
          .order("desc")
          .take(events)
      ).map(({ _id, type, status, updatedAt }) => ({ _id, type, status, updatedAt })),
      toolName: (await ctx.db.get("tools", loan.toolId))?.name ?? "Removed tool",
      ownerName: await nameOf(ownerId),
      borrowerName: await nameOf(borrowerId),
    })),
  );
  return { ...result, page };
}

export async function listBorrowedBy(ctx: QueryCtx, user: User, options: PaginationOptions) {
  const loans = ctx.db.query("loans").withIndex("by_borrower", (q) => q.eq("borrowerId", user._id));
  return present(ctx, await loans.order("desc").paginate(capped(options)));
}

export async function listLentBy(ctx: QueryCtx, user: User, options: PaginationOptions) {
  const loans = ctx.db.query("loans").withIndex("by_owner", (q) => q.eq("ownerId", user._id));
  return present(ctx, await loans.order("desc").paginate(capped(options)));
}

export async function listAll(ctx: QueryCtx, options: PaginationOptions) {
  return present(ctx, await ctx.db.query("loans").order("desc").paginate(capped(options)));
}

// Every loan of one tool, with what the admin needs to investigate it.
export async function listForTool(ctx: QueryCtx, id: string, options: PaginationOptions) {
  const toolId = ctx.db.normalizeId("tools", id);
  if (!toolId) return { page: [], isDone: true, continueCursor: "" };
  const loans = ctx.db.query("loans").withIndex("by_tool", (q) => q.eq("toolId", toolId));
  const result = await loans.order("desc").paginate(capped(options));
  const shown = await present(ctx, result, 50);
  const page = await Promise.all(
    shown.page.map(async (loan, i) => ({
      ...loan,
      borrowerEmail: (await ctx.db.get("users", result.page[i].borrowerId))?.email ?? null,
    })),
  );
  return { ...shown, page };
}

export async function request(
  ctx: MutationCtx,
  user: User,
  { toolId, startDate, endDate }: Pick<Doc<"loans">, "toolId" | "startDate" | "endDate">,
) {
  const tool = await getLiveTool(ctx, toolId);
  if (tool.ownerId === user._id) throw await appError(ctx, "CANNOT_BORROW_OWN_TOOL");
  const today = todayUtc();
  const invalid: FieldErrors = {};
  if (!isDate(startDate) || startDate < today) invalid.startDate = "LOAN_DATES_INVALID";
  if (!isDate(endDate) || endDate < startDate) invalid.endDate = "LOAN_DATES_INVALID";
  await assertValid(ctx, invalid);
  await assertNoOverlap(ctx, toolId, startDate, endDate);
  await assertCanAsk(ctx, user._id, toolId);
  const loanId = await ctx.db.insert("loans", {
    toolId,
    ownerId: tool.ownerId,
    borrowerId: user._id,
    startDate,
    endDate,
    status: "pending",
  });
  await notify(ctx, loanId, "requested");
  return loanId;
}

export async function decide(ctx: MutationCtx, user: User, loanId: Id<"loans">, approve: boolean) {
  const loan = await getOwnedLoan(ctx, user, loanId);
  if (loan.status !== "pending") throw await appError(ctx, "LOAN_ALREADY_DECIDED");
  if (approve) {
    if (loan.endDate < todayUtc()) throw await appError(ctx, "LOAN_EXPIRED");
    await assertNoOverlap(ctx, loan.toolId, loan.startDate, loan.endDate);
    await ctx.db.patch("tools", loan.toolId, { available: false });
  }
  const status = approve ? "approved" : "declined";
  await ctx.db.patch("loans", loanId, { status });
  await notify(ctx, loanId, status);
}

export async function markReturned(ctx: MutationCtx, user: User, loanId: Id<"loans">) {
  const loan = await getOwnedLoan(ctx, user, loanId);
  if (loan.status !== "approved") throw await appError(ctx, "LOAN_NOT_ACTIVE");
  await ctx.db.patch("loans", loanId, { status: "returned" });
  await notify(ctx, loanId, "returned");
  const other = await ctx.db
    .query("loans")
    .withIndex("by_tool_and_status", (q) => q.eq("toolId", loan.toolId).eq("status", "approved"))
    .first();
  const tool = await ctx.db.get("tools", loan.toolId);
  if (tool && !tool.removed && !other) {
    await ctx.db.patch("tools", tool._id, { available: true });
  }
}
