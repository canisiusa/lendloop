"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthGate, useMe } from "@/features/auth";
import { Logo } from "@/shared/components/ui";

const links = [
  ["/tools", "All tools"],
  ["/listings", "My listings"],
  ["/requests", "My requests"],
  ["/incoming", "Incoming requests"],
];

function Header() {
  const me = useMe();
  const path = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
        <Logo />
        <nav aria-label="Main" className="order-last -mx-5 flex w-[calc(100%+2.5rem)] gap-1 overflow-x-auto px-5 py-1 lg:order-none lg:mx-0 lg:w-auto lg:px-0">
          {links.map(([href, text]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-ink aria-[current=page]:bg-sage aria-[current=page]:text-forest"
            >
              {text}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          {me?.role === "admin" && (
            <Link href="/admin" className="text-sm font-semibold underline-offset-4 hover:underline">Admin</Link>
          )}
          <UserButton />
        </div>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <Header />
      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </AuthGate>
  );
}
