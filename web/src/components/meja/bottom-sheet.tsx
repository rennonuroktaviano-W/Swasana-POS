"use client";

import { motion, useDragControls } from "motion/react";
import { useEffect, useRef } from "react";

type BottomSheetProps = {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
};

/** Lembar bawah yang bisa ditarik turun untuk menutup. Pakai di dalam AnimatePresence. */
export function BottomSheet({ label, onClose, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useDragControls();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
      dialog?.close();
    };
  }, []);

  return (
    <motion.dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-[#3a1414]/60 text-ink backdrop:bg-transparent"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 w-full"
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 340, damping: 36 }}
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.8 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 600) onClose();
        }}
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[90dvh] max-w-lg flex-col rounded-t-[2rem] bg-card"
      >
        <div
          onPointerDown={(event) => drag.start(event)}
          className="shrink-0 cursor-grab touch-none py-3.5"
        >
          <span className="mx-auto block h-1.5 w-12 rounded-full bg-line" />
        </div>
        <div className="overflow-y-auto px-5 pb-6">{children}</div>
      </motion.div>
    </motion.dialog>
  );
}
