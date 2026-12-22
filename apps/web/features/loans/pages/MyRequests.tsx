"use client";

import { api } from "@lendloop/backend/api";
import { List, PageTitle } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { LoanCard } from "../components/LoanCard";

export function MyRequests() {
  const { items, more } = useList(api.modules.loans.controller.mine, {});
  return (
    <>
      <PageTitle hint="Tools you asked to borrow, newest first.">My requests</PageTitle>
      <List items={items} empty="No requests yet. Pick a tool from All tools to send your first one.">
        {(loan) => <LoanCard key={loan._id} loan={loan} />}
      </List>
      {more}
    </>
  );
}
