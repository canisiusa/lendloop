import type { Doc } from "@lendloop/backend/dataModel";
import { Pill } from "./ui";

export function LoanStatus({ loan }: { loan: Pick<Doc<"loans">, "status" | "endDate"> }) {
  // Same UTC day as the server uses for reminders.
  if (loan.status === "approved" && loan.endDate < new Date().toISOString().slice(0, 10)) {
    return <Pill tone="alert">Overdue</Pill>;
  }
  const tone = { pending: "wait", approved: "good", declined: "quiet", returned: "quiet" } as const;
  const text = { pending: "Waiting", approved: "Approved", declined: "Declined", returned: "Returned" };
  return <Pill tone={tone[loan.status]}>{text[loan.status]}</Pill>;
}
