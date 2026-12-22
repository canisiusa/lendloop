"use client";

import { Chip, List, PageTitle } from "@/shared/components/ui";
import { ToolCard } from "../components/ToolCard";
import { useToolBoard } from "../hooks/useToolBoard";
import type { Tool } from "../types";

export function AllTools({ actions }: { actions: (tool: Tool) => React.ReactNode }) {
  const { items, more, filter, setFilter, categories } = useToolBoard();
  return (
    <>
      <PageTitle hint="A solid tool is ready to borrow. A dashed outline is out on loan.">All tools</PageTitle>
      <div role="group" aria-label="Filter by category" className="mb-6 flex flex-wrap gap-2">
        <Chip selected={!filter} onClick={() => setFilter(undefined)}>All</Chip>
        {categories.map((value) => (
          <Chip key={value} selected={filter === value} onClick={() => setFilter(value)}>{value}</Chip>
        ))}
      </div>
      <List
        items={items}
        empty="Nothing here yet. List a tool to get the board started."
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {(tool) => (
          <ToolCard key={tool._id} tool={tool}>
            {tool.isMine && <p className="text-sm text-muted">This is your listing.</p>}
            {actions(tool)}
          </ToolCard>
        )}
      </List>
      {more}
    </>
  );
}
