import { ManageUsers } from "@/features/admin";

// Rendered only after sign-in, so Next.js cannot validate instant navigation here.
export const instant = false;

export default function Page() {
  return <ManageUsers />;
}
