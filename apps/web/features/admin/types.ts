import type { PaginatedQueryItem } from "convex/react";
import type { api } from "@lendloop/backend/api";

export type AdminTool = PaginatedQueryItem<typeof api.modules.tools.controller.listForAdmin>;
export type AdminUser = PaginatedQueryItem<typeof api.modules.users.controller.list>;
