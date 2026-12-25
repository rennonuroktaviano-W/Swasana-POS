"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { Segmented } from "@/components/shared/segmented";
import type { PaymentInput, PaymentMethod } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

const methods: readonly PaymentMethod[] = ["Tunai", "QRIS", "Transfer"];
const quickCash = [20000, 50000, 100000];

type PaymentFormProps = {
  total: number;
  disabled?: boolean;
  onPay: (payment: PaymentInput) => Promise<void>;
};

export function PaymentForm({ total, disabled, onPay }: PaymentFormProps) {
  const [method, setMethod] = useState<PaymentMethod>("Tunai");
  const [cash, setCash] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const paid = Number(cash) || 0;
  const isShort = method === "Tunai" && paid < total;

  async function pay() {
    setBusy(true);
    try {
      await onPay({ method, paid: method === "Tunai" ? paid : total });
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <div className="grid gap-2.5">
      <Segmented
        label="Metode pembayaran"
        options={methods}
        value={method}
        onChange={setMethod}
      />
      {method === "Tunai" && (
        <>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={cash}
            onChange={(event) => setCash(event.target.value)}
            placeholder="Uang diterima"
            aria-label="Uang diterima"
            className="w-full rounded-xl border-[1.5px] border-line bg-white px-3 py-2 focus:border-brand"
          />
          <div className="flex gap-1.5">
            {[total, ...quickCash].map((amount, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCash(String(amount))}
                className="flex-1 rounded-xl border-[1.5px] border-line bg-white py-1.5 text-xs font-medium transition hover:border-brand hover:text-brand active:scale-95"
              >
                {index === 0 ? "Uang pas" : `${amount / 1000}K`}
              </button>
            ))}
          </div>
          <p className="flex justify-between text-sm font-semibold">
            <span>Kembalian</span>
            <span className="tabular-nums">
              {formatRupiah(Math.max(paid - total, 0))}
            </span>
          </p>
        </>
      )}
      <Button
        disabled={disabled || isShort || busy}
        onClick={() => (method === "Tunai" ? pay() : setConfirming(true))}
        className="py-3 text-base"
      >
        {busy ? "Menyimpan…" : `Bayar ${formatRupiah(total)}`}
      </Button>

      {confirming && (
        <Dialog
          label={`Bayar dengan ${method}`}
          onClose={() => setConfirming(false)}
        >
          <h2 className="font-script text-3xl text-brand">
            Bayar dengan {method}
          </h2>
          <p className="my-3 text-center font-display text-3xl text-brand">
            {formatRupiah(total)}
          </p>
          {method === "QRIS" && (
            <Image
              src="/qris.png"
              alt="Kode QRIS Warkop Swasana"
              width={1053}
              height={1494}
              className="mx-auto max-h-[46dvh] w-auto rounded-2xl border-[1.5px] border-line"
            />
          )}
          <p className="my-4 text-center text-sm text-muted">
            Cek dulu uangnya sudah masuk, baru tekan tombol di bawah.
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setConfirming(false)}
              className="flex-1"
            >
              Batal
            </Button>
            <Button onClick={pay} disabled={busy} className="flex-1">
              Uang sudah masuk
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
