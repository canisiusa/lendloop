import type { PaginatedQueryItem } from "convex/react";
import type { Infer } from "convex/values";
import type { api } from "@lendloop/backend/api";
import type { category, condition } from "@lendloop/backend/schema";

export type Tool = PaginatedQueryItem<typeof api.modules.tools.controller.list>;

export type ToolValues = {
  name: string;
  category: Infer<typeof category>;
  condition: Infer<typeof condition>;
  description: string;
};
