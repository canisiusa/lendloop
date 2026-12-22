"use client";

import { api } from "@lendloop/backend/api";
import { Table } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { ToolRow } from "../components/ToolRow";

export function ManageTools() {
  const { items, more } = useList(api.modules.tools.controller.listForAdmin, {});
  return (
    <>
      <p className="mb-4 text-muted">Every tool on the board. Open one to see its owner and loan history.</p>
      <Table items={items} empty="No tools on the board." columns={["Tool", "Status", "Category", "Owner", "Actions"]}>
        {(tool) => <ToolRow key={tool._id} tool={tool} />}
      </Table>
      {more}
    </>
  );
}
