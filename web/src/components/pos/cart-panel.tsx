"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { PaymentForm } from "@/components/pos/payment-form";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { Quantity } from "@/components/shared/quantity";
import { Segmented } from "@/components/shared/segmented";
import type { useCart } from "@/hooks/use-cart";
import type { OrderType, PaymentInput } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

const types: readonly OrderType[] = ["Makan di sini", "Bawa pulang"];

export type Checkout = {
  type: OrderType;
  customer: string;
  discount: number;
  payment: PaymentInput;
};

type CartPanelProps = {
  cart: ReturnType<typeof useCart>;
  onCheckout: (checkout: Checkout) => Promise<void>;
  onClose: () => void;
};

export function CartPanel({ cart, onCheckout, onClose }: CartPanelProps) {
  const [type, setType] = useState<OrderType>("Makan di sini");
  const [customer, setCustomer] = useState("");
  const [discountText, setDiscountText] = useState("");
  const discount = Math.min(
    Math.max(Math.round(Number(discountText)) || 0, 0),
    cart.subtotal,
  );
  const total = cart.subtotal - discount;

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-script text-3xl text-brand">Pesanan</h2>
        <div className="flex gap-4 text-sm font-medium text-brand">
          {cart.lines.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Kosongkan semua pesanan?")) cart.clear();
              }}
            >
              Kosongkan
            </button>
          )}
          <button type="button" onClick={onClose} className="lg:hidden">
            Tutup
          </button>
        </div>
      </div>
      <Segmented
        label="Jenis pesanan"
        options={types}
        value={type}
        onChange={setType}
      />
      <input
        value={customer}
        onChange={(event) => setCustomer(event.target.value)}
        maxLength={30}
        placeholder="Nama / No. meja"
        aria-label="Nama atau nomor meja"
        className="rounded-xl border-[1.5px] border-line bg-white px-3 py-2 text-sm focus:border-brand"
      />

      <ul className="min-h-24 flex-1 overflow-x-hidden overflow-y-auto border-y-2 border-dashed border-line">
        <AnimatePresence initial={false}>
          {cart.lines.map((line) => (
            <motion.li
              key={line.key}
              layout
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              className="border-b border-line py-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm leading-snug font-semibold">
                    {line.name}
                  </p>
                  <p className="text-xs text-muted">
                    {formatRupiah(line.price * line.qty)}
                  </p>
                </div>
                <Quantity
                  label={line.name}
                  value={line.qty}
                  onChange={(qty) => cart.setQty(line.key, qty)}
                />
              </div>
              <input
                value={line.note}
                onChange={(event) => cart.setNote(line.key, event.target.value)}
                maxLength={180}
                placeholder="Catatan"
                aria-label={`Catatan ${line.name}`}
                className="mt-2 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs focus:border-brand"
              />
            </motion.li>
          ))}
        </AnimatePresence>
        {!cart.lines.length && (
          <li className="py-8 text-center text-sm text-muted">
            Belum ada pesanan. Pilih menu untuk mulai.
          </li>
        )}
      </ul>

      <label className="flex items-center justify-between gap-3 text-sm">
        Diskon (Rp)
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={500}
          value={discountText}
          onChange={(event) => setDiscountText(event.target.value)}
          placeholder="0"
          className="w-28 rounded-xl border-[1.5px] border-line bg-white px-3 py-1.5 text-right focus:border-brand"
        />
      </label>
      <p className="flex justify-between font-display text-2xl text-brand">
        <span>Total</span>
        <AnimatedRupiah value={total} />
      </p>
      <PaymentForm
        total={total}
        disabled={!cart.lines.length}
        onPay={(payment) => onCheckout({ type, customer, discount, payment })}
      />
    </div>
  );
}
