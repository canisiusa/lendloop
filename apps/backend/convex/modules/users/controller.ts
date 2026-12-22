import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "../../_generated/server";
import { requireAdmin } from "../../lib/auth";
import { appError } from "../../lib/errors";
import * as Users from "./service";

// Called once after sign-in.
export const store = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw await appError(ctx, "UNAUTHENTICATED");
    return { data: { _id: await Users.saveProfile(ctx, identity) } };
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    const user = identity && (await Users.findByToken(ctx, identity.tokenIdentifier));
    return { data: user && { _id: user._id, name: user.name, role: user.role } };
  },
});

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const admin = await requireAdmin(ctx);
    return Users.listAll(ctx, admin, paginationOpts);
  },
});

export const setTrustedLender = mutation({
  args: { userId: v.id("users"), trusted: v.boolean() },
  handler: async (ctx, { userId, trusted }) => {
    await requireAdmin(ctx);
    await Users.setTrustedLender(ctx, userId, trusted);
    return { data: null };
  },
});

export const setRole = mutation({
  args: { userId: v.id("users"), role: v.union(v.literal("admin"), v.literal("user")) },
  handler: async (ctx, { userId, role }) => {
    const admin = await requireAdmin(ctx);
    await Users.setRole(ctx, admin, userId, role);
    return { data: null };
  },
});
