"use client";

import { RequestForm } from "@/features/loans";
import { AllTools } from "@/features/tools";

export function ToolBoard() {
  return <AllTools actions={(tool) => !tool.isMine && <RequestForm toolId={tool._id} toolName={tool.name} />} />;
}
