import { api } from "@lendloop/backend/api";
import { ConfirmButton } from "@/shared/components/ui";
import { useAction } from "@/shared/hooks/useAction";
import type { AdminUser } from "../types";

export function RoleButton({ user }: { user: AdminUser }) {
  const { run, busy, alert } = useAction(api.modules.users.controller.setRole);
  const isAdmin = user.role === "admin";
  return (
    <div>
      <ConfirmButton variant={isAdmin ? "danger" : "outline"} size="sm" disabled={busy}
        title={isAdmin ? "Remove admin access?" : "Make this person an admin?"}
        message={isAdmin
          ? `${user.name} will lose access to the admin area. Their tools and loans stay.`
          : `${user.name} will see every loan and e-mail address, and can remove any listing and name other admins.`}
        onConfirm={() => run({ userId: user._id, role: isAdmin ? "user" : "admin" })}>
        {isAdmin ? "Remove admin" : "Make admin"}
      </ConfirmButton>
      {alert}
    </div>
  );
}
