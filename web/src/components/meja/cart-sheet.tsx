"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { BottomSheet } from "@/components/meja/bottom-sheet";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { Button } from "@/components/shared/button";
import { Quantity } from "@/components/shared/quantity";
import { Segmented } from "@/components/shared/segmented";
import type { useCart } from "@/hooks/use-cart";
import type { TablePayment } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

const payments: readonly TablePayment[] = ["Kasir", "QRIS"];

type CartSheetProps = {
  table: number;
  cart: ReturnType<typeof useCart>;
  customer: string;
  onCustomer: (name: string) => void;
  payWith: TablePayment;
  onPayWith: (payment: TablePayment) => void;
  busy: boolean;
  error: string;
  onSubmit: () => void;
  onClose: () => void;
};

export function CartSheet({
  table,
  cart,
  customer,
  onCustomer,
  payWith,
  onPayWith,
  busy,
  error,
  onSubmit,
  onClose,
}: CartSheetProps) {
  return (
    <BottomSheet label="Pesananmu" onClose={onClose}>
      <h2 className="font-script text-3xl text-brand">Pesanan meja {table}</h2>
      <ul className="my-4 border-y-2 border-dashed border-line">
        <AnimatePresence initial={false}>
          {cart.lines.map((line) => (
            <motion.li
              key={line.key}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-b border-line last:border-0"
            >
              <div className="flex items-center gap-3 py-3">
                <Image
                  src={line.image}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug font-semibold">
                    {line.name}
                  </p>
                  {line.note && (
                    <p className="text-xs wrap-break-word text-muted">
                      {line.note}
                    </p>
                  )}
                  <p className="text-sm text-brand">
                    {formatRupiah(line.price * line.qty)}
                  </p>
                </div>
                <Quantity
                  label={line.name}
                  value={line.qty}
                  onChange={(qty) => cart.setQty(line.key, qty)}
                />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {!cart.lines.length && (
          <li className="py-8 text-center text-sm text-muted">
            Keranjang masih kosong. Pilih menu dulu, ya.
          </li>
        )}
      </ul>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="grid gap-4"
      >
        <label className="grid gap-2 text-sm font-semibold">
          Nama pemesan
          <input
            value={customer}
            onChange={(event) => onCustomer(event.target.value)}
            required
            pattern=".*\S.*"
            maxLength={30}
            autoComplete="given-name"
            className="rounded-2xl border-[1.5px] border-line bg-white px-4 py-3 text-base font-normal focus:border-brand"
          />
        </label>
        <div className="grid gap-2 text-sm">
          <p className="font-semibold">Bayar lewat</p>
          <Segmented
            label="Bayar lewat"
            options={payments}
            value={payWith}
            onChange={onPayWith}
          />
          <p className="text-muted">
            {payWith === "QRIS"
              ? "Bayar lalu lampirkan buktinya. Pesanan dibuat setelah kasir menyetujui."
              : "Bayar langsung di kasir."}
          </p>
        </div>
        <p className="flex justify-between font-display text-2xl text-brand">
          <span>Total</span>
          <AnimatedRupiah value={cart.subtotal} />
        </p>
        <p
          role="alert"
          className="rounded-2xl bg-rose px-4 py-3 text-sm font-medium text-brand-deep empty:hidden"
        >
          {error}
        </p>
        <Button
          type="submit"
          disabled={busy || !cart.lines.length}
          className="py-4 text-base"
        >
          {busy ? "Mengirim…" : payWith === "QRIS" ? "Lanjut bayar QRIS" : "Kirim pesanan"}
        </Button>
      </form>
    </BottomSheet>
  );
}
