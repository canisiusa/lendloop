// One item of a List.
export function Card({ className = "", ...props }: React.ComponentProps<"li">) {
  return <li className={`rounded-2xl border border-line bg-white p-5 ${className}`} {...props} />;
}
