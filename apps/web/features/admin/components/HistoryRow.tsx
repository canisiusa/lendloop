import type { PaginatedQueryItem } from "convex/react";
import type { api } from "@lendloop/backend/api";
import { LoanActivity } from "@/shared/components/LoanActivity";
import { LoanStatus } from "@/shared/components/LoanStatus";
import { day, loanDates } from "@/shared/lib/dates";

type Loan = PaginatedQueryItem<typeof api.modules.loans.controller.forTool>;

// One loan: when, who, and what happened.
export function HistoryRow({ loan }: { loan: Loan }) {
  return (
    <li className="grid gap-x-8 gap-y-4 p-5 md:grid-cols-2">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <p className="text-base font-semibold">{loanDates(loan)}</p>
          <LoanStatus loan={loan} />
        </div>
        <p className="font-semibold break-words">{loan.borrowerName}</p>
        {loan.borrowerEmail && (
          <a href={`mailto:${loan.borrowerEmail}`} className="break-all underline-offset-4 hover:underline">{loan.borrowerEmail}</a>
        )}
        <p className="mt-1 text-muted">Asked on {day(loan._creationTime)}</p>
      </div>
      <LoanActivity activity={loan.activity} className="" />
    </li>
  );
}
