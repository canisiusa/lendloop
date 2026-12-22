import { useMutation } from "convex/react";
import { getFunctionName, type FunctionArgs, type FunctionReference } from "convex/server";
import { useState } from "react";
import { Alert } from "@/shared/components/ui";
import type { AppError } from "@lendloop/backend/errors";
import { messages, toAppError } from "@/shared/lib/errors";

// Runs a mutation, blocks double clicks and turns error codes into messages.
export function useAction<M extends FunctionReference<"mutation">>(mutation: M) {
  const mutate = useMutation(mutation) as unknown as (args: FunctionArgs<M>) => Promise<unknown>;
  const [error, setError] = useState<AppError>();
  const [busy, setBusy] = useState(false);

  async function run(args: FunctionArgs<M>) {
    setBusy(true);
    setError(undefined);
    try {
      await mutate(args);
      return true;
    } catch (e) {
      setError(toAppError(e, getFunctionName(mutation)));
      return false;
    } finally {
      setBusy(false);
    }
  }

  const fieldError = (name: string) =>
    error?.code === "VALIDATION_ERROR" && error.fields[name] ? messages[error.fields[name]] : undefined;
  return { run, busy, fieldError, alert: error && <Alert>{messages[error.code]}</Alert> };
}
