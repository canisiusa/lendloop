import type { PaginationOptions } from "convex/server";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { appError, assertValid, type FieldErrors } from "../../lib/errors";
import { capped } from "../../lib/pagination";
import { notify } from "../n8n/notifications";

type User = Doc<"users">;
type ToolInput = Pick<Doc<"tools">, "name" | "category" | "condition" | "description">;

async function clean(ctx: QueryCtx, input: ToolInput) {
  // One line: the name goes into e-mail subjects.
  const name = input.name.replace(/\s+/g, " ").trim();
  const description = input.description.trim();
  const invalid: FieldErrors = {};
  if (!name || name.length > 80) invalid.name = "TOOL_NAME_INVALID";
  if (description.length > 500) invalid.description = "TOOL_DESCRIPTION_TOO_LONG";
  await assertValid(ctx, invalid);
  return { ...input, name, description };
}

export async function getLiveTool(ctx: QueryCtx, toolId: Id<"tools">) {
  const tool = await ctx.db.get("tools", toolId);
  if (!tool || tool.removed) throw await appError(ctx, "TOOL_NOT_FOUND");
  return tool;
}

export async function listPublic(ctx: QueryCtx, options: PaginationOptions) {
  const result = await ctx.db
    .query("tools")
    .withIndex("by_available", (q) => q.eq("available", true))
    .paginate(capped(options));
  // Public: build the result field by field so owner details can never leak.
  return { ...result, page: result.page.map(({ _id, name, category }) => ({ _id, name, category })) };
}

export async function list(
  ctx: QueryCtx,
  user: User,
  options: PaginationOptions,
  category?: Doc<"tools">["category"],
) {
  const tools = category
    ? ctx.db
        .query("tools")
        .withIndex("by_removed_and_category", (q) => q.eq("removed", false).eq("category", category))
    : ctx.db.query("tools").withIndex("by_removed", (q) => q.eq("removed", false));
  const result = await tools.paginate(capped(options));
  const page = await Promise.all(
    result.page.map(async ({ ownerId, removed: _removed, ...tool }) => {
      const owner = await ctx.db.get("users", ownerId);
      return {
        ...tool,
        isMine: ownerId === user._id,
        trustedLender: owner?.trustedLender ?? false,
      };
    }),
  );
  return { ...result, page };
}

// Adds who owns each tool, which the board never shows.
export async function listForAdmin(ctx: QueryCtx, options: PaginationOptions) {
  const result = await ctx.db
    .query("tools")
    .withIndex("by_removed", (q) => q.eq("removed", false))
    .paginate(capped(options));
  const page = await Promise.all(
    result.page.map(async ({ _id, name, category, available, ownerId }) => {
      const owner = await ctx.db.get("users", ownerId);
      return {
        _id,
        name,
        category,
        available,
        ownerName: owner?.name ?? "Unknown",
      };
    }),
  );
  return { ...result, page };
}

// Everything about one listing, removed ones included. Null when the id matches nothing.
export async function detailForAdmin(ctx: QueryCtx, id: string) {
  const toolId = ctx.db.normalizeId("tools", id);
  const tool = toolId && (await ctx.db.get("tools", toolId));
  if (!tool) return null;
  const { ownerId, _creationTime, ...fields } = tool;
  const owner = await ctx.db.get("users", ownerId);
  return {
    ...fields,
    createdAt: _creationTime,
    owner: owner && {
      name: owner.name,
      email: owner.email ?? null,
      role: owner.role,
      trustedLender: owner.trustedLender,
    },
  };
}

export function listOwnedBy(ctx: QueryCtx, user: User, options: PaginationOptions) {
  return ctx.db
    .query("tools")
    .withIndex("by_owner", (q) => q.eq("ownerId", user._id).eq("removed", false))
    .paginate(capped(options));
}

export async function create(ctx: MutationCtx, user: User, input: ToolInput) {
  return ctx.db.insert("tools", {
    ...(await clean(ctx, input)),
    ownerId: user._id,
    available: true,
    removed: false,
  });
}

export async function update(ctx: MutationCtx, user: User, toolId: Id<"tools">, input: ToolInput) {
  const tool = await getLiveTool(ctx, toolId);
  if (tool.ownerId !== user._id) throw await appError(ctx, "TOOL_NOT_OWNED");
  await ctx.db.patch("tools", toolId, await clean(ctx, input));
}

// Owners cannot remove a tool that is out on loan. Admins can remove any listing.
export async function remove(ctx: MutationCtx, user: User, toolId: Id<"tools">) {
  const tool = await getLiveTool(ctx, toolId);
  const isAdmin = user.role === "admin";
  if (!isAdmin && tool.ownerId !== user._id) {
    throw await appError(ctx, "TOOL_NOT_OWNED");
  }
  const open = await ctx.db
    .query("loans")
    .withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", "approved"))
    .first();
  if (open && !isAdmin) throw await appError(ctx, "TOOL_ON_LOAN");
  const pending = await ctx.db
    .query("loans")
    .withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", "pending"))
    .collect();
  for (const loan of pending) {
    await ctx.db.patch("loans", loan._id, { status: "declined" });
    await notify(ctx, loan._id, "declined");
  }
  await ctx.db.patch("tools", toolId, { removed: true, available: false });
}
