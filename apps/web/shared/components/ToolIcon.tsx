const shapes: Record<string, string> = {
  "Power tools":
    "M6 12h22a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5h-4l2 12H15l-3-12H9a4 4 0 0 1-4-4v-7a1 1 0 0 1 1-1zM33 16.5h11v3H33zM12 37h18v6H12z",
  Garden:
    "M20 3h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM22.5 19h3v6h-3zM15 26h18c0 8-3 14-9 19-6-5-9-11-9-19z",
  Kitchen:
    "M21 5h6v4h-6zM9 18a15 8 0 0 1 30 0zM8 20h32v16a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6zM2 23h5v5H2zM41 23h5v5h-5z",
  Camping: "M24 7 45 41H31l-7-14-7 14H3z",
  Other: "M16 8h16v9h-4v-5h-8v5h-4zM4 18h40v9H4zM4 29h17v4h6v-4h17v12H4z",
};

// Solid when the tool is there, dashed outline when it is out on loan.
export function ToolIcon({ category, out = false, className = "size-20" }: {
  category: string;
  out?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path
        d={shapes[category] ?? shapes.Other}
        strokeLinejoin="round"
        className={out ? "fill-none stroke-ink/50" : "fill-forest"}
        strokeWidth={out ? 1.2 : 0}
        strokeDasharray={out ? "2.5 2" : undefined}
      />
    </svg>
  );
}
