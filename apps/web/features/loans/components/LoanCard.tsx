import { LoanStatus } from "@/shared/components/LoanStatus";
import { Card } from "@/shared/components/ui";
import { loanDates } from "@/shared/lib/dates";
import type { Loan } from "../types";
import { LoanActivity } from "@/shared/components/LoanActivity";

export function LoanCard({ loan, children }: { loan: Loan; children?: React.ReactNode }) {
  return (
    <Card className="sm:flex sm:items-start sm:justify-between sm:gap-8">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold break-words">{loan.toolName}</h2>
          <LoanStatus loan={loan} />
        </div>
        <p className="mt-1">{loanDates(loan)}</p>
        <p className="text-sm text-muted">{loan.borrowerName} borrows from {loan.ownerName}</p>
        <LoanActivity activity={loan.activity} />
      </div>
      {children}
    </Card>
  );
}
