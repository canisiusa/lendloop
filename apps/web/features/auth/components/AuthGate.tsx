"use client";

import { SignInButton } from "@clerk/nextjs";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { useEffect } from "react";
import { api } from "@lendloop/backend/api";
import { useAction } from "@/shared/hooks/useAction";
import { Button, Logo } from "@/shared/components/ui";
import { useMe } from "../hooks/useMe";

function Profile({ children }: { children: React.ReactNode }) {
  const me = useMe();
  const { run, alert } = useAction(api.modules.users.controller.store);

  useEffect(() => {
    void run({});
    // Once per sign-in: `run` is recreated on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (me) return children;
  return <div className="p-10 text-muted">{alert || <p role="status">Loading your profile…</p>}</div>;
}

// Shared by the neighbor and admin areas. Access itself is enforced in Convex.
export function AuthGate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthLoading><p role="status" className="p-10 text-muted">Loading…</p></AuthLoading>
      <Unauthenticated>
        <main className="mx-auto max-w-md px-5 py-24">
          <Logo />
          <h1 className="mt-10 font-display text-4xl">Sign in to see the board</h1>
          <p className="mt-3 mb-6 text-muted">You need an account to lend a tool or request one.</p>
          <SignInButton mode="modal">
            <Button>Sign in</Button>
          </SignInButton>
        </main>
      </Unauthenticated>
      <Authenticated><Profile>{children}</Profile></Authenticated>
    </>
  );
}
