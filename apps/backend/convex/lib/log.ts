import type { Id } from "../_generated/dataModel";

type Entry = {
  level: "warning" | "error";
  source: "auth" | "notifications" | "http" | "n8n";
  message: string;
  loanId?: Id<"loans">;
};

// One JSON line per problem. Convex adds the time and keeps it even when a mutation rolls back.
// Never put names, e-mails or tokens in a message.
export function log(entry: Entry) {
  const line = JSON.stringify({ ...entry, message: entry.message.slice(0, 300) });
  if (entry.level === "error") console.error(line);
  else console.warn(line);
}
