import type { FunctionReturnType } from "convex/server";
import type { api } from "@lendloop/backend/api";
import { ToolIcon } from "@/shared/components/ToolIcon";
import { Pill } from "@/shared/components/ui";
import { day } from "@/shared/lib/dates";
import { RemoveButton } from "./RemoveButton";

type Detail = NonNullable<FunctionReturnType<typeof api.modules.tools.controller.detailForAdmin>["data"]>;

// Everything about the tool itself: what it is, whose it is, what an admin can do.
export function ToolSheet({ tool }: { tool: Detail }) {
  const { owner } = tool;
  return (
    <section aria-labelledby="tool" className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="pegboard flex justify-center py-8">
        <ToolIcon category={tool.category} out={!tool.available} className="size-32" />
      </div>
      <div className="divide-y divide-line [&>div]:p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 id="tool" className="min-w-0 font-display text-2xl leading-tight break-words">{tool.name}</h2>
            <Pill tone={tool.removed ? "quiet" : tool.available ? "good" : "wait"}>
              {tool.removed ? "Removed" : tool.available ? "Available" : "On loan"}
            </Pill>
          </div>
          <p className="mt-1 text-muted">{tool.category}, {tool.condition.toLowerCase()} condition</p>
          <p className={`mt-3 break-words ${tool.description ? "" : "text-muted"}`}>{tool.description || "No description."}</p>
        </div>
        <div>
          <h3 className="text-muted">Owner</h3>
          <p className="mt-1 text-base font-semibold break-words">{owner?.name ?? "Unknown"}</p>
          {owner?.email && (
            <a href={`mailto:${owner.email}`} className="break-all underline-offset-4 hover:underline">{owner.email}</a>
          )}
          {owner?.trustedLender && <p className="mt-1 font-semibold text-forest">✓ Trusted Lender</p>}
          {owner?.role === "admin" && <p className="mt-1 text-muted">This person is an admin.</p>}
        </div>
        {!tool.removed && <div><RemoveButton tool={tool} /></div>}
        <div className="text-xs text-muted">
          <p>Listed on {day(tool.createdAt)}</p>
          <p className="mt-1 break-all">ID {tool._id}</p>
        </div>
      </div>
    </section>
  );
}
