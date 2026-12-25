"use client";

import { useEffect, useRef } from "react";

type DialogProps = {
  label: string;
  onClose: () => void;
  /** Dua kolom di tablet, misalnya untuk pembayaran. */
  wide?: boolean;
  children: React.ReactNode;
};

/** Dialog bawaan browser: fokus terkunci dan tombol Escape sudah berfungsi. */
export function Dialog({ label, onClose, wide, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto max-h-[96dvh] ${wide ? "w-[min(720px,96vw)]" : "w-[min(420px,94vw)]"} overflow-auto rounded-3xl border-2 border-brand bg-card text-ink transition duration-300 ease-out backdrop:bg-[#3a1414]/60 backdrop:backdrop-blur-sm starting:translate-y-10 starting:scale-95 starting:opacity-0`}
    >
      <div className={wide ? "p-4 md:p-6 short:p-3" : "p-6"}>{children}</div>
    </dialog>
  );
}
