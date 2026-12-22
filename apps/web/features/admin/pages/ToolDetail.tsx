"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { api } from "@lendloop/backend/api";
import { List } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { HistoryRow } from "../components/HistoryRow";
import { ToolSheet } from "../components/ToolSheet";

export function ToolDetail() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = useQuery(api.modules.tools.controller.detailForAdmin, { toolId })?.data;
  const { items, more } = useList(api.modules.loans.controller.forTool, { toolId });

  if (tool === undefined) return <p role="status" className="text-muted">Loading…</p>;
  if (tool === null) notFound();

  return (
    <>
      <Link href="/admin/tools" className="mb-4 inline-flex items-center gap-1.5 text-muted underline-offset-4 hover:text-ink hover:underline">
        <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M10 3.5 5.5 8l4.5 4.5" />
        </svg>
        All tools
      </Link>
      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <ToolSheet tool={tool} />
        <section aria-labelledby="history">
          <h2 id="history" className="mb-3 font-display text-xl">Loan history</h2>
          <List items={items} empty="Nobody has asked for this tool yet."
            className="divide-y divide-line rounded-2xl border border-line bg-white">
            {(loan) => <HistoryRow key={loan._id} loan={loan} />}
          </List>
          {more}
        </section>
      </div>
    </>
  );
}
