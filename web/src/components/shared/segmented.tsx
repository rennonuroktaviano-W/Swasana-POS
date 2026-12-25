"use client";

import { motion } from "motion/react";
import { useId } from "react";

type SegmentedProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  const id = useId();
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-full border-[1.5px] border-brand p-0.5"
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={`relative flex-1 rounded-full min-h-11 px-2 text-sm font-medium transition-colors ${
            option === value ? "text-white" : "text-brand"
          }`}
        >
          {option === value && (
            <motion.span
              layoutId={id}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-full bg-brand"
            />
          )}
          <span className="relative">{option}</span>
        </button>
      ))}
    </div>
  );
}
