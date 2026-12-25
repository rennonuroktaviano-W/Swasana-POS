"use client";

import { animate, useMotionValue, useTransform, motion } from "motion/react";
import { useEffect } from "react";
import { formatRupiah } from "@/utils/format-currency";

/** Angka rupiah yang menghitung naik atau turun saat nilainya berubah. */
export function AnimatedRupiah({ value }: { value: number }) {
  const current = useMotionValue(value);
  const text = useTransform(current, (latest) =>
    formatRupiah(Math.round(latest)),
  );

  useEffect(() => {
    const controls = animate(current, value, {
      duration: 0.45,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [current, value]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
}
