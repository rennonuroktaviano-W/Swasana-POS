"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useState } from "react";
import { VariantDialog } from "@/components/pos/variant-dialog";
import type { CartLine } from "@/hooks/use-cart";
import { categories, lowestPrice } from "@/lib/menu";
import type { MenuItem, MenuVariant } from "@/types/menu";
import { formatRupiah } from "@/utils/format-currency";

type MenuGridProps = {
  items: MenuItem[];
  lines: CartLine[];
  onAdd: (item: MenuItem, variant: MenuVariant, photo: Element | null) => void;
};

type Choosing = { item: MenuItem; photo: Element | null };

export function MenuGrid({ items, lines, onAdd }: MenuGridProps) {
  const [choosing, setChoosing] = useState<Choosing | null>(null);

  if (!items.length) {
    return (
      <p className="py-10 text-muted">
        Menu tidak ditemukan. Coba kata kunci lain.
      </p>
    );
  }

  const countInCart = (id: string) =>
    lines.reduce((sum, line) => sum + (line.menuId === id ? line.qty : 0), 0);

  function choose(item: MenuItem, card: Element) {
    const photo = card.querySelector("[data-photo]");
    if (item.variants.length > 1) setChoosing({ item, photo });
    else onAdd(item, item.variants[0], photo);
  }

  return (
    <div className="grid gap-8">
      {categories.map((category) => {
        const entries = items.filter((item) => item.category === category);
        if (!entries.length) return null;
        return (
          <section key={category} aria-label={category}>
            <h2 className="mb-3 font-display text-xl text-brand">{category}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-3 lg:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
              {entries.map((item, index) => {
                const count = countInCart(item.id);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: Math.min(index * 0.02, 0.24),
                    }}
                    whileTap={{ scale: 0.96 }}
                    onClick={(event) => choose(item, event.currentTarget)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl select-none border-[1.5px] bg-card text-left transition-[border-color,box-shadow] hover:border-brand hover:shadow-press ${
                      count ? "border-brand" : "border-line"
                    }`}
                  >
                    <span
                      data-photo
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-white"
                    >
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="240px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {item.variants.length > 1 && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-card px-2.5 py-0.5 text-xs font-medium text-ink">
                          {item.variants.length} varian
                        </span>
                      )}
                    </span>
                    {count > 0 && (
                      <motion.span
                        key={count}
                        initial={{ scale: 1.6 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 grid h-7 min-w-7 place-items-center rounded-full bg-brand px-2 text-sm font-semibold text-white ring-2 ring-card"
                      >
                        {count}
                        <span className="sr-only"> di keranjang</span>
                      </motion.span>
                    )}
                    <span className="flex flex-1 flex-col p-3">
                      <span className="text-sm leading-snug font-semibold">
                        {item.name}
                      </span>
                      <span className="mt-auto pt-1.5 font-display text-brand">
                        {formatRupiah(lowestPrice(item))}
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        );
      })}
      {choosing && (
        <VariantDialog
          item={choosing.item}
          onClose={() => setChoosing(null)}
          onChoose={(variant) => {
            setChoosing(null);
            onAdd(choosing.item, variant, choosing.photo);
          }}
        />
      )}
    </div>
  );
}
