"use client";

import { motion } from "motion/react";

type QuantityProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  label: string;
};

export function Quantity({ value, onChange, min = 0, label }: QuantityProps) {
  const buttonClass =
    "grid size-8 place-items-center rounded-full bg-brand text-lg leading-none text-white transition active:scale-90 disabled:opacity-35";
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={`Kurangi ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={buttonClass}
      >
        −
      </button>
      <motion.span
        key={value}
        initial={{ scale: 1.5 }}
        animate={{ scale: 1 }}
        className="min-w-5 text-center text-sm font-semibold tabular-nums"
      >
        {value}
      </motion.span>
      <button
        type="button"
        aria-label={`Tambah ${label}`}
        disabled={value >= 50}
        onClick={() => onChange(value + 1)}
        className={buttonClass}
      >
        +
      </button>
    </div>
  );
}
