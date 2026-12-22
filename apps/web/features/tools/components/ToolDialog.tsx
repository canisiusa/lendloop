import type { Doc } from "@lendloop/backend/dataModel";
import { Modal } from "@/shared/components/ui";
import { useSaveTool } from "../hooks/useSaveTool";
import { ToolForm } from "./ToolForm";

export function ToolDialog({ tool, onClose }: { tool?: Doc<"tools">; onClose: () => void }) {
  const action = useSaveTool(tool?._id);
  return (
    <Modal title={tool ? "Edit listing" : "List a tool"} onClose={onClose}>
      <ToolForm
        initial={tool}
        submitLabel={tool ? "Save changes" : "List tool"}
        action={action}
        onSubmit={async (values) => {
          if (await action.save(values)) onClose();
        }}
      />
    </Modal>
  );
}
