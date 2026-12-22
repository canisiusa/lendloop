import type { PaginationOptions } from "convex/server";

// The page size comes from the client, so cap it.
export const capped = (options: PaginationOptions) => ({
  ...options,
  numItems: Math.min(options.numItems, 100),
});
