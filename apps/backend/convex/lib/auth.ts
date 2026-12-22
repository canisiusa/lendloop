import type { QueryCtx } from "../_generated/server";
import { findByToken } from "../modules/users/service";
import { appError } from "./errors";

// The only place identity and role are decided. Never take either from client arguments.
export async function requireUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw await appError(ctx, "UNAUTHENTICATED");
  const user = await findByToken(ctx, identity.tokenIdentifier);
  if (!user) throw await appError(ctx, "PROFILE_NOT_FOUND");
  return user;
}

export async function requireAdmin(ctx: QueryCtx) {
  const user = await requireUser(ctx);
  if (user.role !== "admin") throw await appError(ctx, "ADMIN_ONLY");
  return user;
}
