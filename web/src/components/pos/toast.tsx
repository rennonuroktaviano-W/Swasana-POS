"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";

export type ToastMessage = { text: string; id: number };

export function Toast({ message }: { message: ToastMessage | null }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Dibuka ulang setiap ada pesan supaya selalu di atas dialog yang terbuka.
    if (element.matches(":popover-open")) element.hidePopover();
    element.showPopover();
  }, [message?.id]);

  return (
    <div
      ref={ref}
      role="status"
      popover="manual"
      className="pointer-events-none fixed inset-x-0 top-4 mx-auto w-fit overflow-visible bg-transparent"
    >
      <AnimatePresence>
        {message && (
          <motion.p
            key={message.id}
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white shadow-xl"
          >
            {message.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
