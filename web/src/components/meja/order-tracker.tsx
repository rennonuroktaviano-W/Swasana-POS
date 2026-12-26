"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { QrisPayment } from "@/components/meja/qris-payment";
import { Steam } from "@/components/shared/steam";
import { usePolling } from "@/hooks/use-polling";
import { ApiError } from "@/services/api-client";
import { orderService } from "@/services/order-service";
import type { Order, OrderStatus } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

const stages: OrderStatus[] = ["baru", "diproses", "siap", "selesai"];

const copy: Record<OrderStatus, { title: string; text: string }> = {
  baru: {
    title: "Pesanan terkirim",
    text: "Menunggu diterima kasir.",
  },
  diproses: {
    title: "Sedang dibuat",
    text: "Dapur sedang menyiapkan pesananmu.",
  },
  siap: { title: "Siap diantar!", text: "Pesananmu segera sampai di meja." },
  selesai: {
    title: "Selamat menikmati!",
    text: "Terima kasih sudah mampir. Pesanan ini hilang otomatis setelah 10 menit.",
  },
  batal: {
    title: "Pesanan dibatalkan",
    text: "Tanyakan ke kasir atau buat pesanan baru.",
  },
};

/** Selama belum diterima, yang penting bagi pelanggan adalah pembayarannya. */
function currentCopy({ status, qris, payment }: Order) {
  if (status !== "baru" || !qris || payment) return copy[status];
  if (qris.state === "menunggu") {
    return {
      title: "Pembayaran dicek",
      text: "Kasir sedang mencocokkan uang masuk.",
    };
  }
  if (qris.state === "ditolak") {
    return { title: "Bukti ditolak", text: "Kirim ulang bukti bayarmu." };
  }
  return {
    title: "Bayar dengan QRIS",
    text: "Pesanan dibuat setelah pembayaran disetujui.",
  };
}

type OrderTrackerProps = {
  id: string;
  /** Dipanggil saat pesanan tidak perlu ditampilkan lagi di HP ini. */
  onDone: (id: string) => void;
};

export function OrderTracker({ id, onDone }: OrderTrackerProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const { refresh, error } = usePolling(
    () => orderService.track(id),
    setOrder,
    4000,
  );

  function update(latest: Order) {
    setOrder(latest);
    // Membuang jawaban lama yang mungkin masih di jalan.
    void refresh();
  }

  // Server berhenti menampilkan pesanan 10 menit setelah selesai.
  const isGone = error instanceof ApiError && error.status === 404;
  useEffect(() => {
    if (isGone) onDone(id);
  }, [id, isGone, onDone]);

  if (!order) {
    return (
      <div className="rounded-[2rem] border-2 border-brand bg-card p-6 text-sm text-muted">
        {error ? error.message : "Memuat pesanan…"}
      </div>
    );
  }

  const stage = stages.indexOf(order.status);
  const isCancelled = order.status === "batal";
  const needsProof =
    order.qris?.state === "kosong" || order.qris?.state === "ditolak";
  const heading = currentCopy(order);

  return (
    <article className="overflow-hidden rounded-[2rem] border-2 border-brand bg-card">
      <div className="relative overflow-hidden bg-brand px-6 pt-6 pb-7 text-white">
        {(order.status === "diproses" || order.status === "siap") && (
          <Steam className="absolute right-3 bottom-0 h-28 text-rose/60" />
        )}
        <p className="text-sm text-rose">{order.number}</p>
        <div aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={heading.title}
              initial={{ y: 26, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -26, opacity: 0 }}
            >
              <h2 className="font-script text-4xl">
                {heading.title}
              </h2>
              <p className="mt-1 text-sm">{heading.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        {!isCancelled && (
          <div className="mt-5 flex gap-2" aria-hidden>
            {stages.map((name, index) => (
              <span
                key={name}
                className="h-2 flex-1 overflow-hidden rounded-full bg-white/25"
              >
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: index <= stage ? 1 : 0 }}
                  transition={{ duration: 0.7, delay: index * 0.12 }}
                  className="block h-full origin-left bg-white"
                />
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="p-6">
        <ul className="grid gap-2 text-sm">
          {order.items.map((line, index) => (
            <li key={index} className="flex justify-between gap-4">
              <span>
                <b>{line.qty}x</b> {line.name}
                {line.note && (
                  <span className="block text-xs text-muted">{line.note}</span>
                )}
              </span>
              <span className="tabular-nums">
                {formatRupiah(line.price * line.qty)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between border-t-2 border-dashed border-line pt-4 font-display text-xl text-brand">
          <span>Total</span>
          <span>{formatRupiah(order.total)}</span>
        </p>
        {order.payment ? (
          <p className="mt-3 text-sm font-semibold">
            Lunas dengan {order.payment.method}. Terima kasih!
          </p>
        ) : isCancelled ? null : needsProof ? (
          <QrisPayment order={order} onChange={update} />
        ) : order.qris ? (
          <p className="mt-3 text-sm text-muted">
            Bukti sudah terkirim. Halaman ini berubah sendiri setelah kasir
            selesai mengecek.
          </p>
        ) : (
          <div className="mt-3 text-sm">
            <p className="text-muted">Bayar langsung di kasir.</p>
            <button
              type="button"
              onClick={() =>
                orderService.choosePayment(id, "QRIS").then(update, refresh)
              }
              className="mt-1 min-h-11 font-semibold text-brand underline underline-offset-4"
            >
              Bayar pakai QRIS
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
