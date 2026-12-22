const tones = {
  good: "bg-sage text-forest",
  wait: "bg-board text-ink",
  alert: "bg-ember text-white",
  quiet: "bg-paper text-muted",
};

export function Pill({ tone, children }: { tone: keyof typeof tones; children: React.ReactNode }) {
  return <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
