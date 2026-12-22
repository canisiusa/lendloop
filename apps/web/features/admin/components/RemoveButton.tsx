import { api } from "@lendloop/backend/api";
import { ConfirmButton } from "@/shared/components/ui";
import { useAction } from "@/shared/hooks/useAction";
import type { AdminTool } from "../types";

export function RemoveButton({ tool }: { tool: Pick<AdminTool, "_id" | "name"> }) {
  const { run, busy, alert } = useAction(api.modules.tools.controller.remove);
  return (
    <div>
      <ConfirmButton variant="danger" size="sm" disabled={busy} title="Remove this listing?"
        message={`"${tool.name}" will be removed from the board. Pending requests will be declined.`}
        onConfirm={() => run({ toolId: tool._id })}>Remove listing</ConfirmButton>
      {alert}
    </div>
  );
}
