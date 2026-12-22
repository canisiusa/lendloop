import { usePaginatedQuery, type PaginatedQueryArgs, type PaginatedQueryReference } from "convex/react";
import { Button } from "@/shared/components/ui";

const PAGE_SIZE = 20;

// A live list, one page at a time. Render `more` below it.
export function useList<Q extends PaginatedQueryReference>(query: Q, args: PaginatedQueryArgs<Q>) {
  const { results, status, loadMore } = usePaginatedQuery(query, args, { initialNumItems: PAGE_SIZE });
  return {
    items: status === "LoadingFirstPage" ? undefined : results,
    more: (status === "CanLoadMore" || status === "LoadingMore") && (
      <div className="mt-6 text-center">
        <Button variant="outline" disabled={status === "LoadingMore"} onClick={() => loadMore(PAGE_SIZE)}>
          Load more
        </Button>
      </div>
    ),
  };
}
