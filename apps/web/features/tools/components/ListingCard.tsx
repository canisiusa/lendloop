import { useState } from "react";
import { api } from "@lendloop/backend/api";
import type { Doc } from "@lendloop/backend/dataModel";
import { Button, ConfirmButton } from "@/shared/components/ui";
import { useAction } from "@/shared/hooks/useAction";
import { ToolCard } from "./ToolCard";
import { ToolDialog } from "./ToolDialog";

export function ListingCard({ tool }: { tool: Doc<"tools"> }) {
  const [editing, setEditing] = useState(false);
  const { run, busy, alert } = useAction(api.modules.tools.controller.remove);
  return (
    <ToolCard tool={tool}>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => setEditing(true)}>Edit</Button>
        <ConfirmButton variant="danger" disabled={busy || !tool.available} className="disabled:pointer-events-none" title="Delete this tool?"
          message={`"${tool.name}" will be removed from the board. Pending requests will be declined.`}
          onConfirm={() => run({ toolId: tool._id })}>Delete</ConfirmButton>
      </div>
      {!tool.available && <p className="mt-2 text-sm text-muted">You can delete it once it is returned.</p>}
      {alert}
      {editing && <ToolDialog tool={tool} onClose={() => setEditing(false)} />}
    </ToolCard>
  );
}
