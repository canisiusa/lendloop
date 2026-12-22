"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass, Field, Input, Modal, ModalFooter } from "@/shared/components/ui";
import { api } from "@lendloop/backend/api";
import type { Id } from "@lendloop/backend/dataModel";
import { useAction } from "@/shared/hooks/useAction";

type Tool = { toolId: Id<"tools">; toolName: string };

// Its own component, so that every opening starts with an empty form.
function RequestDialog({ toolId, toolName, onClose }: Tool & { onClose: () => void }) {
  const { run, busy, alert, fieldError } = useAction(api.modules.loans.controller.request);
  const [start, setStart] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <Modal title={`Borrow ${toolName}`} onClose={onClose}>
      {sent ? (
        <>
          <p role="status" className="pb-5">Request sent. The owner will approve or decline it.</p>
          <ModalFooter>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>Close</Button>
              <Link href="/requests" className={buttonClass()}>See my requests</Link>
            </div>
          </ModalFooter>
        </>
      ) : (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setSent(await run({
              toolId,
              startDate: String(data.get("startDate")),
              endDate: String(data.get("endDate")),
            }));
          }}
        >
          <div className="grid grid-cols-2 gap-3 pb-5">
            <Field label="From" error={fieldError("startDate")}>
              <Input type="date" name="startDate" required
                min={new Date().toISOString().slice(0, 10)} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field label="To" error={fieldError("endDate")}>
              <Input type="date" name="endDate" required min={start} />
            </Field>
          </div>
          <ModalFooter>
            {alert}
            <Button className="w-full" disabled={busy}>Send request</Button>
          </ModalFooter>
        </form>
      )}
    </Modal>
  );
}

export function RequestForm(tool: Tool) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="w-full" onClick={() => setOpen(true)}>Request to borrow</Button>
      {open && <RequestDialog {...tool} onClose={() => setOpen(false)} />}
    </>
  );
}
