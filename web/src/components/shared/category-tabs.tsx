"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { categories } from "@/lib/menu";
import type { MenuCategory } from "@/types/menu";

type CategoryTabsProps = {
  value: MenuCategory | null;
  onChange: (value: MenuCategory | null) => void;
};

export function CategoryTabs({ value, onChange }: CategoryTabsProps) {
  const id = useId();
  return (
    <nav
      aria-label="Kategori menu"
      className="no-scrollbar flex gap-2 overflow-x-auto p-1"
    >
      {[null, ...categories].map((category) => (
        <button
          key={category ?? "semua"}
          type="button"
          aria-pressed={category === value}
          onClick={() => onChange(category)}
          className={`relative shrink-0 rounded-full border-[1.5px] border-brand min-h-11 px-5 text-sm font-medium transition-colors ${
            category === value ? "text-white" : "bg-card text-brand"
          }`}
        >
          {category === value && (
            <motion.span
              layoutId={id}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute -inset-px rounded-full bg-brand"
            />
          )}
          <span className="relative">{category ?? "Semua"}</span>
        </button>
      ))}
    </nav>
  );
}
