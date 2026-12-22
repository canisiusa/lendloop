"use client";

import { api } from "@lendloop/backend/api";
import { Pill, Table } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { day } from "@/shared/lib/dates";
import { RoleButton } from "../components/RoleButton";
import { TrustButton } from "../components/TrustButton";

export function ManageUsers() {
  const { items, more } = useList(api.modules.users.controller.list, {});
  return (
    <>
      <p className="mb-4 text-muted">Everyone with an account, newest first. Neighbors see the Trusted Lender badge on the tools of people you trust.</p>
      <Table items={items} empty="No users yet." columns={["User", "Role", "Trusted Lender", "Tools listed", "Loan requests", "Joined", "Actions"]}>
        {(user) => (
          <tr key={user._id}>
            <td>
              <p className="font-semibold">{user.name}{user.isMe && <span className="font-normal text-muted"> (you)</span>}</p>
              {user.email && <a href={`mailto:${user.email}`} className="text-muted underline-offset-4 hover:underline">{user.email}</a>}
            </td>
            <td>{user.role === "admin" ? <Pill tone="wait">Admin</Pill> : "User"}</td>
            <td>{user.trustedLender ? <Pill tone="good">Trusted</Pill> : <span className="text-muted">No</span>}</td>
            <td className="tabular-nums">{user.tools}</td>
            <td className="tabular-nums">{user.requests}</td>
            <td className="whitespace-nowrap text-muted">{day(user.joinedAt)}</td>
            <td>
              <div className="flex gap-2">
                <TrustButton user={user} />
                {!user.isMe && <RoleButton user={user} />}
              </div>
            </td>
          </tr>
        )}
      </Table>
      {more}
    </>
  );
}
