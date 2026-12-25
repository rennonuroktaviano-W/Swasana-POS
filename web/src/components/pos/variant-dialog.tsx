"use client";

import Image from "next/image";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import type { MenuItem, MenuVariant } from "@/types/menu";
import { formatRupiah } from "@/utils/format-currency";

type VariantDialogProps = {
  item: MenuItem;
  onChoose: (variant: MenuVariant) => void;
  onClose: () => void;
};

export function VariantDialog({ item, onChoose, onClose }: VariantDialogProps) {
  return (
    <Dialog label={`Pilih varian ${item.name}`} onClose={onClose}>
      <div className="flex items-center gap-4">
        <Image
          src={item.image}
          alt=""
          width={80}
          height={80}
          className="size-20 rounded-2xl object-cover"
        />
        <div>
          <h2 className="font-display text-xl text-brand">{item.name}</h2>
          <p className="text-sm text-muted">
            {item.description ?? "Pilih salah satu varian"}
          </p>
        </div>
      </div>
      <div className="my-5 grid grid-cols-2 gap-2.5">
        {item.variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => onChoose(variant)}
            className="rounded-2xl border-[1.5px] border-brand bg-white min-h-18 px-4 py-3 text-left transition select-none hover:bg-brand hover:text-white active:scale-95"
          >
            <span className="block font-semibold">{variant.name}</span>
            <span className="text-sm">{formatRupiah(variant.price)}</span>
          </button>
        ))}
      </div>
      <Button variant="outline" onClick={onClose} className="w-full">
        Batal
      </Button>
    </Dialog>
  );
}
