import { ago } from "@/shared/lib/dates";
import type { PaginatedQueryItem } from "convex/react";
import type { api } from "@lendloop/backend/api";

type Loan = PaginatedQueryItem<typeof api.modules.loans.controller.mine>;

const labels = {
  requested: "Request notification",
  approved: "Approval notification",
  declined: "Decline notification",
  returned: "Return notification",
  reminder: "Reminder",
};

export function LoanActivity({ activity, className = "mt-3" }: Pick<Loan, "activity"> & { className?: string }) {
  if (activity.length === 0) return null;
  return (
    <ul aria-label="Recent activity" className={`space-y-1 border-l-2 border-line pl-3 text-sm text-muted ${className}`}>
      {activity.map((event) => (
        <li key={event._id} className={event.status === "failed" ? "font-semibold text-ember" : ""}>
          {labels[event.type]} {event.status === "pending" ? "on its way" : `${event.status} ${ago(event.updatedAt)}`}
        </li>
      ))}
    </ul>
  );
}
