import type { Id } from "../_generated/dataModel";

type Entry = {
  level: "warning" | "error";
  source: "auth" | "notifications" | "http" | "n8n";
  message: string;
  loanId?: Id<"loans">;
};

// One JSON line per problem. Convex adds the time and keeps it even when a mutation rolls back.
// Never put names or tokens in a message. E-mail addresses, which mail servers repeat in their errors, are masked.
export function log(entry: Entry) {
  const message = entry.message.replace(/[^\s<>"]+@[^\s<>"]+/g, "[e-mail]").slice(0, 300);
  const line = JSON.stringify({ ...entry, message });
  if (entry.level === "error") console.error(line);
  else console.warn(line);
}
