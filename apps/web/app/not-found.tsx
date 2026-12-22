import type { Metadata } from "next";
import Link from "next/link";
import { ToolIcon } from "@/shared/components/ToolIcon";
import { buttonClass, Logo } from "@/shared/components/ui";

export const metadata: Metadata = { title: "Page not found · LendLoop" };

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5">
      <header className="py-5">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center pb-24 text-center">
        {/* The board's own language: a dashed outline is a tool that is not there. */}
        <div className="pegboard flex w-full max-w-md justify-center rounded-3xl py-10">
          <ToolIcon category="Power tools" out className="size-40" />
        </div>
        <h1 className="mt-10 font-display text-4xl text-balance sm:text-5xl">Nothing hangs here</h1>
        <p className="mt-3 max-w-sm text-lg text-muted">
          Error 404: this page does not exist. Check the address, or head back to the board.
        </p>
        <Link href="/" className={`mt-8 ${buttonClass({ variant: "accent" })}`}>Back to home</Link>
      </main>
    </div>
  );
}
