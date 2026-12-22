"use client";

import { useEffect, useId, useRef } from "react";

// Render it to open it. The native <dialog> keeps focus inside and closes with Escape.
// The title and a <ModalFooter> stay visible while the content scrolls.
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element>(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialog.current?.open) {
      opener.current = document.activeElement;
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLElement>("input, textarea")?.focus();
    }
    return () => {
      if (opener.current instanceof HTMLElement) opener.current.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-3rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl bg-white text-ink backdrop:bg-ink/50"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between bg-white py-3 pr-3 pl-6">
        <h2 id={titleId} className="font-display text-2xl">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
          className="grid size-8 pointer-coarse:size-11 place-items-center rounded-full text-muted hover:bg-sage hover:text-ink"
        >
          <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="m3.5 3.5 9 9m0-9-9 9" />
          </svg>
        </button>
      </header>
      <div className="px-6 pt-1">{children}</div>
    </dialog>
  );
}
