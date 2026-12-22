"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { Button, buttonClass } from "@/shared/components/ui";

// Decided in the browser: a server render can be older than the session,
// and Clerk throws if "Sign in" is clicked by someone already signed in.
export function HomeAction() {
  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button variant="accent">Sign in to lend or borrow</Button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Link href="/tools" className={buttonClass({ variant: "accent" })}>Open the board</Link>
      </Show>
    </>
  );
}
