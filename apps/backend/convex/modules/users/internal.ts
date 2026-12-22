import { v } from "convex/values";
import { internalMutation } from "../../_generated/server";

// For the first admin, who then names others on the users page. Command line only: npx convex run modules/users/internal:makeAdmin '{"userId":"..."}'
export const makeAdmin = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    await ctx.db.patch("users", userId, { role: "admin" });
  },
});
