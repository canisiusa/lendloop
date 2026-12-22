import { Pill } from "@/shared/components/ui";
import type { Tool } from "../types";
import { ToolIcon } from "@/shared/components/ToolIcon";

type Listed = Pick<Tool, "name" | "category" | "condition" | "description" | "available"> & { trustedLender?: boolean };

export function ToolCard({ tool, children }: { tool: Listed; children?: React.ReactNode }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <div className="pegboard flex justify-center py-6">
        <ToolIcon category={tool.category} out={!tool.available} className="size-24" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-lg leading-snug font-semibold break-words">{tool.name}</h2>
          <Pill tone={tool.available ? "good" : "wait"}>{tool.available ? "Available" : "On loan"}</Pill>
        </div>
        <p className="text-sm text-muted">{tool.category}, {tool.condition.toLowerCase()} condition</p>
        {tool.trustedLender && <p className="mt-1 text-sm font-semibold text-forest">✓ Trusted Lender</p>}
        {tool.description && <p className="mt-3 break-words">{tool.description}</p>}
        <div className="mt-auto pt-4">
          {children}
        </div>
      </div>
    </li>
  );
}
