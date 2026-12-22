import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "../../_generated/server";
import { requireAdmin, requireUser } from "../../lib/auth";
import { category, condition } from "../../schema";
import * as Tools from "./service";

const fields = { name: v.string(), category, condition, description: v.string() };

// The only function open to signed-out visitors.
export const listPublic = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: (ctx, { paginationOpts }) => Tools.listPublic(ctx, paginationOpts),
});

export const list = query({
  args: { paginationOpts: paginationOptsValidator, category: v.optional(category) },
  handler: async (ctx, { paginationOpts, category }) => {
    const user = await requireUser(ctx);
    return Tools.list(ctx, user, paginationOpts, category);
  },
});

export const listForAdmin = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    await requireAdmin(ctx);
    return Tools.listForAdmin(ctx, paginationOpts);
  },
});

export const detailForAdmin = query({
  args: { toolId: v.string() }, // Comes from the address bar, so it may be anything.
  handler: async (ctx, { toolId }) => {
    await requireAdmin(ctx);
    return { data: await Tools.detailForAdmin(ctx, toolId) };
  },
});

export const mine = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const user = await requireUser(ctx);
    return Tools.listOwnedBy(ctx, user, paginationOpts);
  },
});

export const create = mutation({
  args: fields,
  handler: async (ctx, input) => {
    const user = await requireUser(ctx);
    return { data: { _id: await Tools.create(ctx, user, input) } };
  },
});

export const update = mutation({
  args: { toolId: v.id("tools"), ...fields },
  handler: async (ctx, { toolId, ...input }) => {
    const user = await requireUser(ctx);
    await Tools.update(ctx, user, toolId, input);
    return { data: null };
  },
});

export const remove = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    const user = await requireUser(ctx);
    await Tools.remove(ctx, user, toolId);
    return { data: null };
  },
});
