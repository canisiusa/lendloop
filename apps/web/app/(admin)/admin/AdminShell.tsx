"use client";

import { UserButton } from "@clerk/nextjs";
import { useConvexAuth } from "convex/react";
import Link from "next/link";
import { notFound, usePathname } from "next/navigation";
import { AuthGate, useMe } from "@/features/auth";
import { LogoMark } from "@/shared/components/ui";

const links = [
  ["/admin", "Loans", "M2.5 5.5h9M9 3l2.5 2.5L9 8M13.5 10.5h-9M7 8l-2.5 2.5L7 13"],
  ["/admin/tools", "Tools", "M8 2 13.5 5v6L8 14l-5.5-3V5zM2.5 5 8 8l5.5-3M8 8v6"],
  ["/admin/users", "Users", "M8 8a2.75 2.75 0 1 0 0-5.5A2.75 2.75 0 0 0 8 8zM2.75 13.5c.5-2.4 2.6-3.5 5.25-3.5s4.75 1.1 5.25 3.5"],
];

const item =
  "flex h-7 shrink-0 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium text-admin-muted hover:bg-admin-hover hover:text-admin-ink aria-[current=page]:bg-admin-hover aria-[current=page]:text-admin-ink pointer-coarse:h-11";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-current" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function Area({ children }: { children: React.ReactNode }) {
  const me = useMe();
  const path = usePathname();
  if (!me) return null;
  // A detail page belongs to its section: /admin/tools/abc is under "Tools".
  const current = links.findLast(([href]) => (href === "/admin" ? path === href : path.startsWith(href)));
  // Only hides the page. Convex refuses the data to anyone who is not an admin.
  if (me.role !== "admin") notFound();
  return (
    <div className="min-h-screen bg-paper text-[13px] text-admin-ink lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="flex flex-col gap-2 border-b border-admin-line bg-white p-3 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
        <div className="flex h-8 items-center gap-2 px-2">
          <LogoMark className="h-4 w-6" />
          <p className="flex items-baseline gap-1.5">
            <span className="font-display text-base text-forest">LendLoop</span>
            <span className="text-admin-muted">admin</span>
          </p>
        </div>
        <nav aria-label="Admin" className="flex gap-0.5 overflow-x-auto p-0.5 lg:flex-col">
          {links.map(([href, text, icon]) => (
            <Link key={href} href={href} aria-current={current?.[0] === href ? "page" : undefined} className={item}>
              <Icon d={icon} />
              {text}
            </Link>
          ))}
        </nav>
        <Link href="/tools" className={`${item} lg:mt-auto`}>
          <Icon d="M10 3.5 5.5 8l4.5 4.5" />
          Back to the board
        </Link>
      </aside>
      <div className="min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-admin-line bg-white px-4 sticky top-0 z-10">
          <h1 className="font-display text-lg text-ink">{current?.[1]}</h1>
          <UserButton />
        </header>
        <main className="p-4 font-sans text-sm text-ink">{children}</main>
      </div>
    </div>
  );
}

// Signed-out visitors get the same 404, so the address does not reveal an admin area.
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading) return <p role="status" className="p-10 text-muted">Loading…</p>;
  if (!isAuthenticated) notFound();
  return <AuthGate><Area>{children}</Area></AuthGate>;
}
