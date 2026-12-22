import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const category = v.union(
  v.literal("Power tools"),
  v.literal("Garden"),
  v.literal("Kitchen"),
  v.literal("Camping"),
  v.literal("Other"),
);

export const condition = v.union(v.literal("New"), v.literal("Good"), v.literal("Fair"));

export const eventType = v.union(
  v.literal("requested"),
  v.literal("approved"),
  v.literal("declined"),
  v.literal("returned"),
  v.literal("reminder"),
);

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.string(),
    email: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user")),
    trustedLender: v.boolean(),
  }).index("by_token", ["tokenIdentifier"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category,
    condition,
    description: v.string(),
    available: v.boolean(), // false while an approved loan is open, or once removed
    removed: v.boolean(), // soft delete, so loan history stays readable
  })
    .index("by_available", ["available"])
    .index("by_removed", ["removed"])
    .index("by_removed_and_category", ["removed", "category"])
    .index("by_owner", ["ownerId", "removed"]),

  loans: defineTable({
    toolId: v.id("tools"),
    ownerId: v.id("users"),
    borrowerId: v.id("users"),
    startDate: v.string(), // YYYY-MM-DD, inclusive
    endDate: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("declined"),
      v.literal("returned"),
    ),
  })
    .index("by_tool_and_status", ["toolId", "status"])
    .index("by_tool", ["toolId"])
    .index("by_borrower", ["borrowerId"])
    .index("by_borrower_and_status", ["borrowerId", "status"])
    .index("by_owner", ["ownerId"])
    .index("by_status_and_end", ["status", "endDate"]),

  // One row per notification or reminder. `key` makes retries idempotent.
  events: defineTable({
    key: v.string(),
    loanId: v.id("loans"),
    type: eventType,
    status: v.union(v.literal("pending"), v.literal("sent"), v.literal("failed")),
    updatedAt: v.number(),
  }).index("by_key", ["key"])
    .index("by_loan", ["loanId"]),
});
