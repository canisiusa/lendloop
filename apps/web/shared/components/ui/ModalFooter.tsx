// Last element of a Modal's content. Keeps its buttons in view while the rest scrolls.
export function ModalFooter({ children }: { children: React.ReactNode }) {
  return <div className="sticky bottom-0 z-10 -mx-6 space-y-3 border-t border-line bg-white px-6 py-4">{children}</div>;
}
