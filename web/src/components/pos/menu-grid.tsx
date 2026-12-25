"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { MenuItem, MenuVariant } from "@/types/menu";
import { formatRupiah } from "@/utils/format-currency";

type MenuGridProps = {
  items: MenuItem[];
  onAdd: (item: MenuItem, variant: MenuVariant, photo: Element | null) => void;
};

export function MenuGrid({ items, onAdd }: MenuGridProps) {
  if (!items.length) {
    return (
      <p className="py-10 text-muted">
        Menu tidak ditemukan. Coba kata kunci lain.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(215px,1fr))] gap-4">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => {
          const [single] = item.variants;
          const hasOptions = item.variants.length > 1;
          const photo = (target: Element) =>
            target.closest("article")?.querySelector("[data-photo]") ?? null;
          return (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="relative flex flex-col gap-3 rounded-3xl border-[1.5px] border-brand bg-card p-3 transition-shadow hover:shadow-press"
            >
              <div className="flex items-center gap-3">
                <div
                  data-photo
                  className="relative size-18 shrink-0 overflow-hidden rounded-2xl"
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm leading-snug font-semibold">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-muted">
                      {item.description}
                    </p>
                  )}
                  {!hasOptions && (
                    <p className="mt-1 font-display text-brand">
                      {formatRupiah(single.price)}
                    </p>
                  )}
                </div>
              </div>
              {hasOptions ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={(event) =>
                        onAdd(item, variant, photo(event.currentTarget))
                      }
                      className="flex flex-auto justify-between gap-2 rounded-full border-[1.5px] border-brand px-3 py-1.5 text-xs font-medium text-brand transition hover:bg-brand hover:text-white active:scale-95"
                    >
                      <span>{variant.name}</span>
                      <b>{variant.price / 1000}K</b>
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  aria-label={`Tambah ${item.name}`}
                  onClick={(event) =>
                    onAdd(item, single, photo(event.currentTarget))
                  }
                  className="absolute inset-0 rounded-3xl"
                />
              )}
            </motion.article>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
