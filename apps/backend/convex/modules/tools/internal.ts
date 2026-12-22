import { v } from "convex/values";
import { internalMutation } from "../../_generated/server";

// Command line only. Gives four sample tools to a real account, which can then approve requests:
// npx convex run modules/tools/internal:seed '{"ownerEmail":"you@example.com"}'
export const seed = internalMutation({
  args: { ownerEmail: v.string() },
  handler: async (ctx, { ownerEmail }) => {
    const owner = (await ctx.db.query("users").collect()).find((user) => user.email === ownerEmail);
    if (!owner) throw new Error("No account with this e-mail. Sign in on the site once, then run this again.");
    // Running it twice must not duplicate the tools.
    const listed = await ctx.db
      .query("tools")
      .withIndex("by_owner", (q) => q.eq("ownerId", owner._id).eq("removed", false))
      .first();
    if (listed) return "Nothing added: this account already has tools.";
    for (const [name, category] of [
      ["Cordless drill", "Power tools"],
      ["Hedge trimmer", "Garden"],
      ["Stand mixer", "Kitchen"],
      ["4-person tent", "Camping"],
    ] as const) {
      await ctx.db.insert("tools", {
        ownerId: owner._id,
        name,
        category,
        condition: "Good",
        description: "",
        available: true,
        removed: false,
      });
    }
    return "Added four sample tools.";
  },
});
