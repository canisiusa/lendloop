"use client";

import Link from "next/link";
import { api } from "@lendloop/backend/api";
import { LoanStatus } from "@/shared/components/LoanStatus";
import { Table } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { loanDates } from "@/shared/lib/dates";

export function AllLoans() {
  const { items, more } = useList(api.modules.loans.controller.all, {});
  return (
    <>
      <p className="mb-4 text-muted">Every loan on the board, newest first. Only owners can approve or close a loan.</p>
      <Table items={items} empty="No loans yet." columns={["Tool", "Status", "Borrower", "Owner", "Dates"]}>
        {(loan) => (
          <tr key={loan._id}>
            <td className="font-semibold"><Link href={`/admin/tools/${loan.toolId}`} className="underline-offset-4 hover:underline">{loan.toolName}</Link></td>
            <td><LoanStatus loan={loan} /></td>
            <td>{loan.borrowerName}</td>
            <td>{loan.ownerName}</td>
            <td className="whitespace-nowrap text-muted">{loanDates(loan)}</td>
          </tr>
        )}
      </Table>
      {more}
    </>
  );
}
