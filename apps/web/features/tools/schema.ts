import { z } from "zod";
import { category, condition } from "@lendloop/backend/schema";
import { messages } from "@/shared/lib/errors";

export const categories = category.members.map(({ value }) => value);
export const conditions = condition.members.map(({ value }) => value);

// Same rules as the backend, which checks them again.
export const toolSchema = z.object({
  name: z.string().trim().min(1, messages.TOOL_NAME_INVALID).max(80, messages.TOOL_NAME_INVALID),
  category: z.enum(categories, "Pick a category."),
  condition: z.enum(conditions, "Pick a condition."),
  description: z.string().trim().max(500, messages.TOOL_DESCRIPTION_TOO_LONG),
});

export type ToolValues = z.infer<typeof toolSchema>;
