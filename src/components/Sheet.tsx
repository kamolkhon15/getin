"use client";

import { useEffect, useRef, type ReactNode, type TouchEvent } from "react";
import { X } from "lucide-react";

/**
 * Bottom sheet on phones, centred dialog on larger screens.
 * Built on <dialog>, so the browser handles focus, Escape and blocking the page behind.
 */
export function Sheet({ open, onClose, title, closeLabel, children }: { open: boolean; onClose: () => void; title: ReactNode; closeLabel: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<number | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // Pull the header down to close, like native sheets.
  const start = (e: TouchEvent) => { from.current = e.touches[0].clientY; };
  const move = (e: TouchEvent) => {
    if (from.current === null) return;
    ref.current?.style.setProperty("--drag", `${Math.max(0, e.touches[0].clientY - from.current)}px`);
  };
  const end = (e: TouchEvent) => {
    const pulled = from.current === null ? 0 : e.changedTouches[0].clientY - from.current;
    from.current = null;
    ref.current?.style.removeProperty("--drag");
    if (pulled > 80) onClose();
  };

  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div onTouchStart={start} onTouchMove={move} onTouchEnd={end} className="sticky top-0 z-10 -mx-1 touch-none bg-card px-1 pb-3 pt-2.5 sm:pt-5">
        <span aria-hidden className="mx-auto mb-3 block h-1 w-10 rounded-full bg-line sm:hidden" />
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold leading-tight">{title}</h2>
          <button onClick={onClose} aria-label={closeLabel} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-soft text-muted hover:text-ink"><X size={18} /></button>
        </div>
      </div>
      {children}
    </dialog>
  );
}
