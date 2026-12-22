"use client";

import { api } from "@lendloop/backend/api";
import { List, PageTitle } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { IncomingActions } from "../components/IncomingActions";
import { LoanCard } from "../components/LoanCard";

export function IncomingRequests() {
  const { items, more } = useList(api.modules.loans.controller.incoming, {});
  return (
    <>
      <PageTitle hint="Neighbors who want to borrow your tools. Mark a loan as returned when the tool is back.">Incoming requests</PageTitle>
      <List items={items} empty="No requests yet. They show up here when a neighbor asks for one of your tools.">
        {(loan) => (
          <LoanCard key={loan._id} loan={loan}>
            <IncomingActions loan={loan} />
          </LoanCard>
        )}
      </List>
      {more}
    </>
  );
}
