import type { PaginationOptions, UserIdentity } from "convex/server";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { appError } from "../../lib/errors";
import { capped } from "../../lib/pagination";
import { log } from "../../lib/log";

export function findByToken(ctx: QueryCtx, tokenIdentifier: string) {
  return ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", tokenIdentifier))
    .unique();
}

// Copies profile fields from the verified token only. New profiles are never admins.
export async function saveProfile(ctx: MutationCtx, identity: UserIdentity) {
  if (!identity.email) {
    // A setup mistake, not a user error: log it for the admin, show the user nothing.
    log({
      level: "warning",
      source: "auth",
      message: "Clerk session token has no e-mail, notifications will fail (README, step 1)",
    });
  }
  // An account without a name shows the start of its e-mail, never the full address.
  const name = identity.name?.trim() || identity.email?.split("@")[0] || "Neighbor";
  const profile = { name, email: identity.email ?? undefined };
  const user = await findByToken(ctx, identity.tokenIdentifier);
  if (user) {
    await ctx.db.patch("users", user._id, profile);
    return user._id;
  }
  return ctx.db.insert("users", {
    ...profile,
    tokenIdentifier: identity.tokenIdentifier,
    role: "user",
    trustedLender: false,
  });
}

// For admins only: the one list that shows e-mail addresses.
// shortcut: counts read every tool and loan of the 20 users shown, store counters if someone reaches thousands
export async function listAll(ctx: QueryCtx, admin: Doc<"users">, options: PaginationOptions) {
  const result = await ctx.db.query("users").order("desc").paginate(capped(options));
  const page = await Promise.all(
    result.page.map(async ({ _id, _creationTime, name, email, role, trustedLender }) => {
      const tools = await ctx.db
        .query("tools")
        .withIndex("by_owner", (q) => q.eq("ownerId", _id).eq("removed", false))
        .collect();
      const borrowed = await ctx.db.query("loans").withIndex("by_borrower", (q) => q.eq("borrowerId", _id)).collect();
      return {
        _id,
        joinedAt: _creationTime,
        name,
        email: email ?? null,
        role,
        isMe: _id === admin._id,
        trustedLender,
        tools: tools.length,
        requests: borrowed.length,
      };
    }),
  );
  return { ...result, page };
}

export async function setTrustedLender(ctx: MutationCtx, userId: Id<"users">, trusted: boolean) {
  if (!(await ctx.db.get("users", userId))) throw await appError(ctx, "USER_NOT_FOUND");
  await ctx.db.patch("users", userId, { trustedLender: trusted });
}

// Nobody changes their own role, so the board always keeps at least one admin.
export async function setRole(ctx: MutationCtx, admin: Doc<"users">, userId: Id<"users">, role: Doc<"users">["role"]) {
  if (userId === admin._id) throw await appError(ctx, "CANNOT_CHANGE_OWN_ROLE");
  if (!(await ctx.db.get("users", userId))) throw await appError(ctx, "USER_NOT_FOUND");
  await ctx.db.patch("users", userId, { role });
}
