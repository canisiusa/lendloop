"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { ModalFooter } from "./ModalFooter";

// A button that asks before it acts. `children` is the label of both buttons.
export function ConfirmButton({ title, message, onConfirm, children, variant, ...button }:
  Omit<React.ComponentProps<typeof Button>, "onClick" | "title"> & { title: string; message: string; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button {...button} variant={variant} onClick={() => setOpen(true)}>{children}</Button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          {/* Table cells must not pass their nowrap or alignment on to the text. */}
          <p className="pb-5 text-left text-sm font-normal whitespace-normal">{message}</p>
          <ModalFooter>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant={variant === "danger" ? "danger" : "primary"} onClick={() => { setOpen(false); onConfirm(); }}>{children}</Button>
            </div>
          </ModalFooter>
        </Modal>
      )}
    </>
  );
}
