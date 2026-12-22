export function Alert({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="text-sm font-semibold text-ember">{children}</p>;
}
