"use client";

import { usePathname } from "next/navigation";
import { messages, toAppError } from "@/shared/lib/errors";
import { Button } from "./ui";

// Shown when a page cannot load its data.
export function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  const { code } = toAppError(error, usePathname());
  return (
    <div role="alert" className="mx-auto max-w-md px-5 py-16">
      <h1 className="font-display text-3xl">This page could not load</h1>
      <p className="mt-3 mb-6 text-muted">{messages[code]}</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
