"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, buttonClass, Field, Input, Modal, ModalFooter } from "@/shared/components/ui";
import { api } from "@lendloop/backend/api";
import type { Id } from "@lendloop/backend/dataModel";
import { useAction } from "@/shared/hooks/useAction";
import { requestSchema, today } from "../schema";

type Tool = { toolId: Id<"tools">; toolName: string };

// Its own component, so that every opening starts with an empty form.
function RequestDialog({ toolId, toolName, onClose }: Tool & { onClose: () => void }) {
  const { run, busy, alert, fieldError } = useAction(api.modules.loans.controller.request);
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: { startDate: "", endDate: "" },
  });
  const start = useWatch({ control, name: "startDate" });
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
        <form noValidate onSubmit={handleSubmit(async (dates) => setSent(await run({ toolId, ...dates })))}>
          <div className="grid grid-cols-2 gap-3 pb-5">
            <Field label="From" error={errors.startDate?.message ?? fieldError("startDate")}>
              <Input type="date" min={today()} aria-required aria-invalid={!!errors.startDate}
                {...register("startDate", { deps: ["endDate"] })} />
            </Field>
            <Field label="To" error={errors.endDate?.message ?? fieldError("endDate")}>
              <Input type="date" min={start || today()} aria-required aria-invalid={!!errors.endDate} {...register("endDate")} />
            </Field>
          </div>
          <ModalFooter>
            {alert}
            <div className="flex justify-end"><Button disabled={busy}>Send request</Button></div>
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
      <Button onClick={() => setOpen(true)}>Request to borrow</Button>
      {open && <RequestDialog {...tool} onClose={() => setOpen(false)} />}
    </>
  );
}
