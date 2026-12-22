import type { PaginatedQueryItem } from "convex/react";
import type { api } from "@lendloop/backend/api";

export type Tool = PaginatedQueryItem<typeof api.modules.tools.controller.list>;
