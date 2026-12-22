import { ConvexError } from "convex/values";
import type { QueryCtx } from "../_generated/server";

export type ErrorCode =
  | "UNAUTHENTICATED"
  | "PROFILE_NOT_FOUND"
  | "ADMIN_ONLY"
  | "USER_NOT_FOUND"
  | "CANNOT_CHANGE_OWN_ROLE"
  | "TOOL_NOT_FOUND"
  | "TOOL_NOT_OWNED"
  | "TOOL_ON_LOAN"
  | "TOOL_ALREADY_BOOKED"
  | "CANNOT_BORROW_OWN_TOOL"
  | "LOAN_NOT_FOUND"
  | "LOAN_ALREADY_DECIDED"
  | "LOAN_ALREADY_PENDING"
  | "TOO_MANY_PENDING_REQUESTS"
  | "TOOL_REQUESTS_FULL"
  | "LOAN_EXPIRED"
  | "LOAN_NOT_ACTIVE"
  | "INVALID_SIGNATURE"
  | "INVALID_PAYLOAD"
  | "SERVER_MISCONFIGURED"
  | "INTERNAL_ERROR";

export type FieldCode = "TOOL_NAME_INVALID" | "TOOL_DESCRIPTION_TOO_LONG" | "LOAN_DATES_INVALID";
export type FieldErrors = Record<string, FieldCode>;

// The one error shape every route sends. `fields` exists only for VALIDATION_ERROR.
export type AppError = { path: string; timestamp: string } & (
  | { code: ErrorCode }
  | { code: "VALIDATION_ERROR"; fields: FieldErrors }
);

const now = () => new Date(Date.now()).toISOString();

export const errorBody = (code: ErrorCode, path: string): AppError => ({ code, path, timestamp: now() });

type Ctx = Pick<QueryCtx, "meta">;

// Usage: throw await appError(ctx, "TOOL_NOT_FOUND"). Throwing rolls back every write.
export async function appError(ctx: Ctx, code: ErrorCode) {
  const { name } = await ctx.meta.getFunctionMetadata();
  return new ConvexError(errorBody(code, name));
}

export async function assertValid(ctx: Ctx, fields: FieldErrors) {
  if (Object.keys(fields).length === 0) return;
  const { name } = await ctx.meta.getFunctionMetadata();
  throw new ConvexError<AppError>({ code: "VALIDATION_ERROR", path: name, timestamp: now(), fields });
}
