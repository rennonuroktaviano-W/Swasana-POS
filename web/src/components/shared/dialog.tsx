"use client";

import { useEffect, useRef } from "react";

type DialogProps = {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
};

/** Dialog bawaan browser: fokus terkunci dan tombol Escape sudah berfungsi. */
export function Dialog({ label, onClose, children }: DialogProps) {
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
      className="m-auto max-h-[92dvh] w-[min(420px,94vw)] overflow-auto rounded-3xl border-2 border-brand bg-card text-ink transition duration-300 ease-out backdrop:bg-[#3a1414]/60 backdrop:backdrop-blur-sm starting:translate-y-10 starting:scale-95 starting:opacity-0"
    >
      <div className="p-6">{children}</div>
    </dialog>
  );
}
