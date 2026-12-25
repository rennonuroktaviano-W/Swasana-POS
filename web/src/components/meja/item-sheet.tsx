"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { BottomSheet } from "@/components/meja/bottom-sheet";
import { Button } from "@/components/shared/button";
import { Quantity } from "@/components/shared/quantity";
import type { MenuItem, MenuVariant } from "@/types/menu";
import { formatRupiah } from "@/utils/format-currency";

type ItemSheetProps = {
  item: MenuItem;
  onClose: () => void;
  onAdd: (
    variant: MenuVariant,
    qty: number,
    note: string,
    photo: Element | null,
  ) => void;
};

export function ItemSheet({ item, onClose, onAdd }: ItemSheetProps) {
  const photo = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState(item.variants[0]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  return (
    <BottomSheet label={item.name} onClose={onClose}>
      <motion.div
        ref={photo}
        initial={{ scale: 0.8, rotate: -4 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
        className="relative mx-auto aspect-[5/4] w-full max-w-72 overflow-hidden rounded-t-[9rem] rounded-b-3xl"
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="288px"
          className="object-cover"
        />
      </motion.div>
      <h2 className="mt-4 text-center font-display text-2xl text-brand">
        {item.name}
      </h2>
      {item.description && (
        <p className="mt-1 text-center text-sm text-muted">
          {item.description}
        </p>
      )}

      {item.variants.length > 1 && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-semibold">Pilih varian</legend>
          <div className="grid grid-cols-2 gap-2">
            {item.variants.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer justify-between gap-2 rounded-2xl border-[1.5px] border-line bg-white px-4 py-3 text-sm transition has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand"
              >
                <input
                  type="radio"
                  name="varian"
                  checked={option.id === variant.id}
                  onChange={() => setVariant(option)}
                  className="sr-only"
                />
                <span>{option.name}</span>
                <b>{option.price / 1000}K</b>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <label className="mt-5 grid gap-2 text-sm font-semibold">
        Catatan
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={180}
          placeholder="Contoh: jangan terlalu pedas"
          className="rounded-2xl border-[1.5px] border-line bg-white px-4 py-3 text-base font-normal focus:border-brand"
        />
      </label>

      <div className="mt-6 flex items-center gap-5">
        <Quantity label={item.name} value={qty} min={1} onChange={setQty} />
        <Button
          onClick={() => onAdd(variant, qty, note.trim(), photo.current)}
          className="flex-1 py-3.5 text-base"
        >
          Tambah {formatRupiah(variant.price * qty)}
        </Button>
      </div>
    </BottomSheet>
  );
}
