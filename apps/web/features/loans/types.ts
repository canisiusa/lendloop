import type { PaginatedQueryItem } from "convex/react";
import type { api } from "@lendloop/backend/api";

export type Loan = PaginatedQueryItem<typeof api.modules.loans.controller.mine>;
