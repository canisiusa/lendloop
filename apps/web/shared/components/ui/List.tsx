// Handles the loading and empty states, so every list behaves the same.
export function List<T>({ items, empty, className = "space-y-4", children }: {
  items: T[] | undefined;
  empty: React.ReactNode;
  className?: string;
  children: (item: T) => React.ReactNode;
}) {
  if (items === undefined) return <p role="status">Loading…</p>;
  if (items.length === 0 && typeof empty !== "string") return empty;
  if (items.length === 0) return <p className="rounded-2xl border border-dashed border-line p-8 text-muted">{empty}</p>;
  return <ul className={className}>{items.map(children)}</ul>;
}
