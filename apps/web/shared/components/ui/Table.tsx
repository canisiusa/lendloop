import { List } from "./List";

// Scrolls sideways on small screens. `children` renders one row.
export function Table<T>({ items, empty, columns, children }: {
  items: T[] | undefined;
  empty: string;
  columns: string[];
  children: (item: T) => React.ReactNode;
}) {
  if (!items?.length) return <List items={items} empty={empty}>{children}</List>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-2xl text-left [&_td]:px-5 [&_td]:py-3 [&_th]:px-5 [&_th]:py-3">
        <thead className="bg-sage text-forest">
          <tr>{columns.map((name) => <th key={name} scope="col" className="font-semibold">{name}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line [&>tr:hover]:bg-paper">{items.map(children)}</tbody>
      </table>
    </div>
  );
}
