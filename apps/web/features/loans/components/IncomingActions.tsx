import { ConfirmButton } from "@/shared/components/ui";
import { useIncomingActions } from "../hooks/useIncomingActions";
import type { Loan } from "../types";

export function IncomingActions({ loan }: { loan: Loan }) {
  const { approve, decline, markReturned, busy, alert } = useIncomingActions(loan);
  if (loan.status !== "pending" && loan.status !== "approved") return null;
  return (
    <div className="mt-4 flex shrink-0 flex-wrap gap-2 sm:mt-0">
      {loan.status === "pending" && (
        <>
          <ConfirmButton disabled={busy} title="Approve this request?"
            message={`${loan.borrowerName} will be able to borrow "${loan.toolName}". They are notified right away.`}
            onConfirm={approve}>Approve</ConfirmButton>
          <ConfirmButton variant="danger" disabled={busy} title="Decline this request?"
            message={`${loan.borrowerName} asked to borrow "${loan.toolName}". This can't be undone.`}
            onConfirm={decline}>Decline</ConfirmButton>
        </>
      )}
      {loan.status === "approved" && (
        <ConfirmButton disabled={busy} title="Mark as returned?"
          message={`Confirm that "${loan.toolName}" is back. It can then be borrowed again.`}
          onConfirm={markReturned}>Mark as returned</ConfirmButton>
      )}
      {alert}
    </div>
  );
}
