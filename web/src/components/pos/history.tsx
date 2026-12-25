"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { orderPlace } from "@/components/pos/receipt";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { usePolling } from "@/hooks/use-polling";
import { orderService } from "@/services/order-service";
import type { Order } from "@/types/order";
import { formatTime, toDay } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

const statusLabel: Record<Order["status"], string> = {
  baru: "Baru",
  diproses: "Diproses",
  siap: "Siap",
  selesai: "Selesai",
  batal: "Batal",
};

type HistoryProps = { onReceipt: (order: Order) => void };

function DayHistory({ day, onReceipt }: HistoryProps & { day: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const { error } = usePolling(
    () => orderService.list(day),
    (data) =>
      setOrders(
        data
          .filter((order) => toDay(new Date(order.createdAt)) === day)
          .reverse(),
      ),
    10_000,
  );

  if (error) return <p className="py-8 text-brand">{error.message}</p>;
  if (!orders) return <p className="py-8 text-muted">Memuat riwayat…</p>;

  const paid = orders.filter((order) => order.payment);
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);

  return (
    <>
      <div className="my-6 flex flex-wrap gap-x-14 gap-y-4 rounded-3xl bg-brand px-7 py-6 text-white">
        <p>
          <span className="block text-sm text-rose">Omzet lunas</span>
          <span className="font-display text-4xl">
            <AnimatedRupiah value={revenue} />
          </span>
        </p>
        <p>
          <span className="block text-sm text-rose">Transaksi lunas</span>
          <span className="font-display text-4xl">{paid.length}</span>
        </p>
      </div>
      {!orders.length && (
        <p className="py-8 text-muted">Belum ada transaksi di tanggal ini.</p>
      )}
      <ul>
        {orders.map((order, index) => (
          <motion.li
            key={order.id}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(index * 0.03, 0.4) }}
          >
            <button
              type="button"
              onClick={() => onReceipt(order)}
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-5 border-b border-line px-2 min-h-16 py-3 text-left transition-colors hover:bg-card"
            >
              <span className="tabular-nums">
                {formatTime(order.createdAt)}
              </span>
              <span>
                <b>{orderPlace(order)}</b>
                <span className="block text-xs text-muted">
                  {order.number} · {statusLabel[order.status]} ·{" "}
                  {order.payment?.method ?? "Belum bayar"}
                </span>
              </span>
              <b className={order.status === "batal" ? "line-through" : ""}>
                {formatRupiah(order.total)}
              </b>
            </button>
          </motion.li>
        ))}
      </ul>
    </>
  );
}

export function History({ onReceipt }: HistoryProps) {
  const [day, setDay] = useState(() => toDay(new Date()));
  return (
    <div className="max-w-3xl">
      <label className="flex items-center gap-3 text-sm font-medium">
        Tanggal
        <input
          type="date"
          value={day}
          required
          onChange={(event) => {
            if (event.target.value) setDay(event.target.value);
          }}
          className="rounded-xl border-[1.5px] border-brand bg-card h-12 px-4 text-base"
        />
      </label>
      <DayHistory key={day} day={day} onReceipt={onReceipt} />
    </div>
  );
}
