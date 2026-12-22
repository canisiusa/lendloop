export function PageTitle({ children, hint, action }: { children: string; hint: string; action?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl text-balance">{children}</h1>
        <p className="mt-2 max-w-prose text-muted">{hint}</p>
      </div>
      {action}
    </header>
  );
}
