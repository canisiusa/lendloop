import Link from "next/link";
import { Pill } from "@/shared/components/ui";
import type { AdminTool } from "../types";
import { RemoveButton } from "./RemoveButton";

export function ToolRow({ tool }: { tool: AdminTool }) {
  return (
    <tr>
      <td className="font-semibold"><Link href={`/admin/tools/${tool._id}`} className="underline-offset-4 hover:underline">{tool.name}</Link></td>
      <td><Pill tone={tool.available ? "good" : "wait"}>{tool.available ? "Available" : "On loan"}</Pill></td>
      <td className="text-muted">{tool.category}</td>
      <td>{tool.ownerName}</td>
      <td><RemoveButton tool={tool} /></td>
    </tr>
  );
}
