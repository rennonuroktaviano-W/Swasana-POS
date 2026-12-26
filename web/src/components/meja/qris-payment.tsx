"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/shared/button";
import { ApiError } from "@/services/api-client";
import { orderService } from "@/services/order-service";
import type { Order } from "@/types/order";
import { celebrate } from "@/utils/effects";
import { formatRupiah } from "@/utils/format-currency";
import { toSmallJpeg } from "@/utils/image";

type QrisPaymentProps = {
  order: Order;
  onChange: (order: Order) => void;
};

const stepClass =
  "grid size-7 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white";

export function QrisPayment({ order, onChange }: QrisPaymentProps) {
  const [proof, setProof] = useState<{ blob: Blob; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (proof) URL.revokeObjectURL(proof.url);
  }, [proof]);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      const blob = await toSmallJpeg(file);
      setProof({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setError("Gambar tidak bisa dibaca. Pilih screenshot lain.");
    }
  }

  async function run(action: () => Promise<Order>, onDone?: () => void) {
    setBusy(true);
    setError("");
    try {
      onChange(await action());
      onDone?.();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : "Belum terkirim. Cek internetmu lalu coba lagi.",
      );
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 grid gap-5">
      {order.qris?.state === "ditolak" && (
        <p
          role="alert"
          className="rounded-2xl bg-rose px-4 py-3 text-sm font-medium text-brand-deep"
        >
          Bukti ditolak: {order.qris.reason}. Kirim bukti yang benar atau tanya
          kasir.
        </p>
      )}

      <section className="flex gap-3">
        <span className={stepClass}>1</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Simpan QRIS</h3>
          <Image
            src="/qris.png"
            alt="Kode QRIS Warkop Swasana"
            width={1053}
            height={1494}
            className="mt-2 rounded-2xl border border-line"
          />
          <a
            href="/qris.png"
            download="QRIS-Warkop-Swasana.png"
            className="mt-3 flex min-h-12 items-center justify-center rounded-full border-[1.5px] border-brand text-sm font-semibold text-brand"
          >
            Simpan gambar QRIS
          </a>
        </div>
      </section>

      <section className="flex gap-3">
        <span className={stepClass}>2</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Bayar sesuai total</h3>
          <p className="text-sm text-muted">
            Buka aplikasi bank atau e-wallet, pilih scan QRIS, lalu ambil
            gambarnya dari galeri.
          </p>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-white py-1 pr-1 pl-4">
            <b className="font-display text-xl text-brand">
              {formatRupiah(order.total)}
            </b>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(String(order.total));
                  setCopied(true);
                } catch {
                  setError(`Salin manual, ya: ${order.total}`);
                }
              }}
              className="min-h-11 px-3 text-sm font-semibold text-brand"
            >
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
        </div>
      </section>

      <section className="flex gap-3">
        <span className={stepClass}>3</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Lampirkan bukti bayar</h3>
          <p className="text-sm text-muted">
            Wajib. Pastikan nominal dan waktunya terlihat.
          </p>
          {proof && (
            <Image
              src={proof.url}
              alt="Bukti bayar yang dipilih"
              width={600}
              height={900}
              unoptimized
              className="mt-2 max-h-72 w-full rounded-2xl border border-line bg-white object-contain"
            />
          )}
          <label
            className={`mt-3 flex min-h-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-brand text-sm font-semibold text-brand focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-brand ${
              busy ? "pointer-events-none opacity-40" : ""
            }`}
          >
            {proof ? "Ganti gambar" : "Pilih screenshot"}
            <input
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={(event) => {
                void pick(event.target.files?.[0]);
                event.target.value = "";
              }}
              className="sr-only"
            />
          </label>
        </div>
      </section>

      <p role="alert" className="text-sm font-medium text-brand empty:hidden">
        {error}
      </p>
      <Button
        disabled={!proof || busy}
        onClick={() =>
          proof &&
          run(
            () => orderService.sendProof(order.id, proof.blob),
            () => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              celebrate();
            },
          )
        }
        className="min-h-14 text-base"
      >
        {busy ? "Mengirim…" : "Kirim bukti bayar"}
      </Button>
      <button
        type="button"
        disabled={busy}
        onClick={() => run(() => orderService.choosePayment(order.id, "Kasir"))}
        className="min-h-11 text-sm font-semibold text-brand underline underline-offset-4"
      >
        Bayar di kasir saja
      </button>
    </div>
  );
}
