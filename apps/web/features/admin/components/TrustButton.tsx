import { api } from "@lendloop/backend/api";
import { Button } from "@/shared/components/ui";
import { useAction } from "@/shared/hooks/useAction";
import type { AdminUser } from "../types";

export function TrustButton({ user }: { user: AdminUser }) {
  const { run, busy, alert } = useAction(api.modules.users.controller.setTrustedLender);
  return (
    <div>
      <Button variant="outline" size="sm" disabled={busy}
        onClick={() => run({ userId: user._id, trusted: !user.trustedLender })}>
        {user.trustedLender ? "Remove trust" : "Mark as trusted"}
      </Button>
      {alert}
    </div>
  );
}
