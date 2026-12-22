"use client";

import { api } from "@lendloop/backend/api";
import { useList } from "@/shared/hooks/useList";
import { ToolIcon } from "@/shared/components/ToolIcon";

export function PublicToolList() {
  const { items: tools, more } = useList(api.modules.tools.controller.listPublic, {});

  if (tools === undefined) return <p role="status">Loading tools…</p>;
  if (tools.length === 0) return <p>Every tool is out right now. Sign in to list one of yours.</p>;

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool._id} className="flex flex-col items-center text-center">
            <span aria-hidden className="h-5 w-1.5 rounded-full bg-ink" />
            <ToolIcon category={tool.category} className="-mt-2 size-28 sm:size-32" />
            <span className="mt-3 max-w-full rounded-lg bg-white px-4 py-2">
              <span className="block font-semibold break-words">{tool.name}</span>
              <span className="block text-sm text-muted">{tool.category}</span>
            </span>
          </li>
        ))}
      </ul>
      {more}
    </>
  );
}
