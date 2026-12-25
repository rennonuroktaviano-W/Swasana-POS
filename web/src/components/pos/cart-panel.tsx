"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { PaymentDialog } from "@/components/pos/payment-dialog";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { Button } from "@/components/shared/button";
import { Quantity } from "@/components/shared/quantity";
import { Segmented } from "@/components/shared/segmented";
import type { CartLine, useCart } from "@/hooks/use-cart";
import type { OrderType, PaymentInput } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

const types: readonly OrderType[] = ["Makan di sini", "Bawa pulang"];

export type Checkout = {
  type: OrderType;
  customer: string;
  discount: number;
  payment: PaymentInput;
};

type Cart = ReturnType<typeof useCart>;

function CartItem({ line, cart }: { line: CartLine; cart: Cart }) {
  const [noteOpen, setNoteOpen] = useState(false);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -60 }}
      className="border-b border-line py-3 last:border-0"
    >
      <div className="flex justify-between gap-3">
        <p className="leading-snug font-semibold">{line.name}</p>
        <p className="shrink-0 font-semibold tabular-nums">
          {formatRupiah(line.price * line.qty)}
        </p>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={noteOpen}
          onClick={() => setNoteOpen((open) => !open)}
          className="min-h-11 min-w-0 truncate pr-3 text-left text-sm font-medium text-brand"
        >
          {!noteOpen && line.note ? line.note : "Catatan"}
        </button>
        <Quantity
          label={line.name}
          value={line.qty}
          onChange={(qty) => cart.setQty(line.key, qty)}
        />
      </div>
      {noteOpen && (
        <input
          autoFocus
          value={line.note}
          onChange={(event) => cart.setNote(line.key, event.target.value)}
          onBlur={() => setNoteOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter") setNoteOpen(false);
          }}
          enterKeyHint="done"
          maxLength={180}
          placeholder="Contoh: tidak pedas"
          aria-label={`Catatan ${line.name}`}
          className="mt-2 h-12 w-full rounded-xl border-[1.5px] border-line bg-white px-3 text-base focus:border-brand"
        />
      )}
    </motion.li>
  );
}

type CartPanelProps = {
  cart: Cart;
  onCheckout: (checkout: Checkout) => Promise<void>;
  onClose: () => void;
};

export function CartPanel({ cart, onCheckout, onClose }: CartPanelProps) {
  const [type, setType] = useState<OrderType>("Makan di sini");
  const [customer, setCustomer] = useState("");
  const [paying, setPaying] = useState(false);

  return (
    <div className="flex h-full flex-col gap-3 p-4 short:h-auto short:min-h-full short:pb-0 max-md:short:h-full max-md:short:overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex min-h-12 items-center justify-between">
        <h2 className="font-script text-3xl text-brand">Pesanan</h2>
        <Button variant="outline" onClick={onClose} className="md:hidden">
          Tambah menu
        </Button>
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
        enterKeyHint="done"
        placeholder="Nama / No. meja"
        aria-label="Nama atau nomor meja"
        className="h-12 shrink-0 rounded-xl border-[1.5px] border-line bg-white px-4 text-base focus:border-brand"
      />

      <ul className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain border-y-2 border-dashed border-line short:shrink-0 short:overflow-visible">
        <AnimatePresence initial={false}>
          {cart.lines.map((line) => (
            <CartItem key={line.key} line={line} cart={cart} />
          ))}
        </AnimatePresence>
        {!cart.lines.length && (
          <li className="py-10 text-center text-muted">
            Belum ada pesanan. Ketuk menu untuk mulai.
          </li>
        )}
      </ul>

      <div className="grid gap-3 bg-card short:sticky short:bottom-0 short:gap-1 short:py-2">
        <p className="flex items-baseline justify-between font-display text-2xl text-brand">
          <span>Total</span>
          <AnimatedRupiah value={cart.subtotal} />
        </p>
        <Button
          disabled={!cart.lines.length}
          onClick={() => setPaying(true)}
          className="min-h-14 text-lg short:min-h-12"
        >
          Bayar
        </Button>
      </div>

      {paying && (
        <PaymentDialog
          title="Pembayaran"
          subtotal={cart.subtotal}
          allowDiscount
          onClose={() => setPaying(false)}
          onPay={(payment, discount) =>
            onCheckout({ type, customer, discount, payment })
          }
        />
      )}
    </div>
  );
}
