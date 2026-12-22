import Link from "next/link";

export function LogoMark({ className = "h-6 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 24" className={className} fill="none" strokeWidth="4" aria-hidden>
      <circle cx="12" cy="12" r="9" className="stroke-forest" />
      <path d="M17 5a9 9 0 1 1 0 14" className="stroke-ember" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-2xl text-forest">
      <LogoMark />
      LendLoop
    </Link>
  );
}
