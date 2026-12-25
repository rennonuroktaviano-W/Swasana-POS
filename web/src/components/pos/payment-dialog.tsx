"use client";

import Image from "next/image";
import { useState } from "react";
import { Numpad } from "@/components/pos/numpad";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { Segmented } from "@/components/shared/segmented";
import type { PaymentInput, PaymentMethod } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

const methods: readonly PaymentMethod[] = ["Tunai", "QRIS", "Transfer"];
const quickCash = [20000, 50000, 100000];

const onlyDigits = (text: string) =>
  text.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9);
const withDots = (digits: string) =>
  digits && Number(digits).toLocaleString("id-ID");

type PaymentDialogProps = {
  title: string;
  subtotal: number;
  allowDiscount?: boolean;
  onPay: (payment: PaymentInput, discount: number) => Promise<void>;
  onClose: () => void;
};

export function PaymentDialog({
  title,
  subtotal,
  allowDiscount,
  onPay,
  onClose,
}: PaymentDialogProps) {
  const [method, setMethod] = useState<PaymentMethod>("Tunai");
  const [cash, setCash] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [discountOpen, setDiscountOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const isCash = method === "Tunai";
  const discount = Math.min(Number(discountText), subtotal);
  const total = subtotal - discount;
  const paid = isCash ? Number(cash) : total;
  const missing = Math.max(total - paid, 0);

  async function pay() {
    setBusy(true);
    try {
      await onPay({ method, paid }, discount);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog label={`Pembayaran ${title}`} onClose={onClose} wide>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium text-muted">{title}</h2>
          <p className="font-display text-2xl whitespace-nowrap text-brand md:text-4xl">
            {formatRupiah(total)}
          </p>
        </div>
        <div className="flex font-semibold text-brand">
          {allowDiscount && !discountOpen && (
            <button
              type="button"
              onClick={() => setDiscountOpen(true)}
              className="min-h-12 px-2 md:px-3"
            >
              Diskon
            </button>
          )}
          <button type="button" onClick={onClose} className="min-h-12 px-2 md:px-3">
            Tutup
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-5">
        <div className="flex min-w-0 flex-col gap-2.5 md:gap-4 short:gap-2">
          <Segmented
            label="Metode pembayaran"
            options={methods}
            value={method}
            onChange={setMethod}
          />
          {discountOpen && (
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Diskon (Rp)
              <input
                autoFocus
                inputMode="numeric"
                value={withDots(discountText)}
                onChange={(event) =>
                  setDiscountText(onlyDigits(event.target.value))
                }
                placeholder="0"
                className="h-12 w-36 rounded-xl border-[1.5px] border-line bg-white px-4 text-right text-base focus:border-brand"
              />
            </label>
          )}
          {isCash && (
            <>
              <label className="flex items-center gap-3 text-sm font-medium md:grid md:gap-1.5 md:short:flex">
                Uang diterima
                {/* inputMode none: keyboard layar tidak muncul, tombol angka sudah ada. */}
                <input
                  inputMode="none"
                  value={withDots(cash)}
                  onChange={(event) => setCash(onlyDigits(event.target.value))}
                  placeholder="0"
                  className="h-13 w-full min-w-0 flex-1 rounded-2xl border-[1.5px] border-brand bg-white px-4 text-right text-2xl font-semibold tabular-nums"
                />
              </label>
              <p
                className={`flex justify-between rounded-2xl px-4 py-2 text-lg font-semibold md:py-3 ${
                  missing ? "bg-line/60" : "bg-rose text-brand-deep"
                }`}
              >
                <span>{missing ? "Kurang" : "Kembalian"}</span>
                <span className="tabular-nums">
                  {formatRupiah(missing || paid - total)}
                </span>
              </p>
            </>
          )}
        </div>

        {isCash ? (
          <div className="grid content-start gap-2">
            <div className="grid grid-cols-4 gap-2">
              {[total, ...quickCash].map((amount, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCash(String(amount))}
                  className="h-12 rounded-2xl border-[1.5px] border-brand text-sm font-semibold text-brand transition select-none active:scale-95 active:bg-brand active:text-white"
                >
                  {index === 0 ? "Pas" : `${amount / 1000}K`}
                </button>
              ))}
            </div>
            <Numpad
              extraKey="000"
              onDigits={(digits) =>
                setCash((current) => onlyDigits(current + digits))
              }
              onDelete={() => setCash((current) => current.slice(0, -1))}
            />
          </div>
        ) : (
          <div className="grid content-center justify-items-center gap-3">
            {method === "QRIS" && (
              <Image
                src="/qris.png"
                alt="Kode QRIS Warkop Swasana"
                width={1053}
                height={1494}
                className="max-h-[44dvh] w-auto rounded-2xl border-[1.5px] border-line"
              />
            )}
            <p className="max-w-64 text-center text-muted">
              Cek dulu uangnya sudah masuk, baru tekan tombol di bawah.
            </p>
          </div>
        )}
      </div>

      {/* HP miring: tombol pindah ke bawah kolom kiri agar semua angka terlihat. */}
      <div
        className={`sticky bottom-0 -mx-4 -mb-4 bg-card px-4 py-3 md:-mx-6 md:-mb-6 md:px-6 md:pt-4 md:pb-6 short:mx-0 short:mb-0 short:px-0 short:py-2 ${
          discountOpen ? "" : "md:short:-mt-15 md:short:w-[calc(50%-10px)] md:short:pb-0"
        }`}
      >
        <Button
          disabled={busy || missing > 0}
          onClick={pay}
          className="min-h-14 w-full text-lg short:min-h-12"
        >
          {busy
            ? "Menyimpan…"
            : isCash
              ? "Terima pembayaran"
              : "Uang sudah masuk"}
        </Button>
      </div>
    </Dialog>
  );
}
