import { api } from "@lendloop/backend/api";
import type { Id } from "@lendloop/backend/dataModel";
import { useAction } from "@/shared/hooks/useAction";
import type { ToolValues } from "../schema";

// Creates a listing, or updates it when there is a toolId.
export function useSaveTool(toolId?: Id<"tools">) {
  const create = useAction(api.modules.tools.controller.create);
  const update = useAction(api.modules.tools.controller.update);
  const save = (values: ToolValues) => (toolId ? update.run({ toolId, ...values }) : create.run(values));
  return { ...(toolId ? update : create), save };
}
