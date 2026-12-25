"use client";

import { useState } from "react";
import type { MenuItem, MenuVariant } from "@/types/menu";
import type { OrderLine, OrderLineInput } from "@/types/order";

export type CartLine = OrderLine & { key: string; image: string };

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  function add(item: MenuItem, variant: MenuVariant, qty = 1, note = "") {
    // Menu yang sama dengan catatan berbeda tetap menjadi baris terpisah.
    const key = `${item.id}/${variant.id}/${note}`;
    setLines((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key
            ? { ...line, qty: Math.min(line.qty + qty, 50) }
            : line,
        );
      }
      return [
        ...current,
        {
          key,
          menuId: item.id,
          variantId: variant.id,
          name: variant.name ? `${item.name} (${variant.name})` : item.name,
          image: item.image,
          price: variant.price,
          qty,
          note,
        },
      ];
    });
  }

  const setQty = (key: string, qty: number) =>
    setLines((current) =>
      qty < 1
        ? current.filter((line) => line.key !== key)
        : current.map((line) => (line.key === key ? { ...line, qty } : line)),
    );

  const setNote = (key: string, note: string) =>
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, note } : line)),
    );

  return {
    lines,
    add,
    setQty,
    setNote,
    clear: () => setLines([]),
    count: lines.reduce((sum, line) => sum + line.qty, 0),
    subtotal: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
    toInput: (): OrderLineInput[] =>
      lines.map(({ menuId, variantId, qty, note }) => ({
        menuId,
        variantId,
        qty,
        note,
      })),
  };
}
