import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "../../_generated/server";
import { requireAdmin, requireUser } from "../../lib/auth";
import * as Loans from "./service";

export const mine = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const user = await requireUser(ctx);
    return Loans.listBorrowedBy(ctx, user, paginationOpts);
  },
});

export const incoming = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const user = await requireUser(ctx);
    return Loans.listLentBy(ctx, user, paginationOpts);
  },
});

export const all = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    await requireAdmin(ctx);
    return Loans.listAll(ctx, paginationOpts);
  },
});

export const forTool = query({
  args: { toolId: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { toolId, paginationOpts }) => {
    await requireAdmin(ctx);
    return Loans.listForTool(ctx, toolId, paginationOpts);
  },
});

export const request = mutation({
  args: { toolId: v.id("tools"), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, input) => {
    const user = await requireUser(ctx);
    return { data: { _id: await Loans.request(ctx, user, input) } };
  },
});

export const decide = mutation({
  args: { loanId: v.id("loans"), approve: v.boolean() },
  handler: async (ctx, { loanId, approve }) => {
    const user = await requireUser(ctx);
    await Loans.decide(ctx, user, loanId, approve);
    return { data: null };
  },
});

export const markReturned = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, { loanId }) => {
    const user = await requireUser(ctx);
    await Loans.markReturned(ctx, user, loanId);
    return { data: null };
  },
});
