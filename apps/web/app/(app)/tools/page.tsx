import { ToolBoard } from "./ToolBoard";

// Rendered only after sign-in, so Next.js cannot validate instant navigation here.
export const instant = false;

export default function Page() {
  return <ToolBoard />;
}
