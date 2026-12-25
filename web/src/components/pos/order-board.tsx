"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { orderPlace } from "@/components/pos/receipt";
import { Button } from "@/components/shared/button";
import type { Order, OrderStatus } from "@/types/order";
import { formatTime } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

const columns: {
  status: OrderStatus;
  title: string;
  empty: string;
  next: OrderStatus;
  action: string;
}[] = [
  {
    status: "baru",
    title: "Baru masuk",
    empty: "Pesanan dari meja muncul di sini.",
    next: "diproses",
    action: "Terima",
  },
  {
    status: "diproses",
    title: "Diproses",
    empty: "Dapur sedang kosong.",
    next: "siap",
    action: "Tandai siap",
  },
  {
    status: "siap",
    title: "Siap diantar",
    empty: "Belum ada yang siap.",
    next: "selesai",
    action: "Selesai",
  },
];

type OrderBoardProps = {
  orders: Order[];
  busyId: string | null;
  onStatus: (order: Order, status: OrderStatus) => void;
  onPay: (order: Order) => void;
  onReceipt: (order: Order) => void;
};

export function OrderBoard({
  orders,
  busyId,
  onStatus,
  onPay,
  onReceipt,
}: OrderBoardProps) {
  return (
    <LayoutGroup>
      <div className="grid items-start gap-5 md:grid-cols-3">
        {columns.map((column) => {
          const entries = orders.filter(
            (order) => order.status === column.status,
          );
          return (
            <section key={column.status} aria-label={column.title}>
              <h2 className="mb-3 flex items-center justify-between border-b-2 border-dashed border-rose pb-2 text-lg font-semibold text-brand">
                {column.title}
                <motion.span
                  key={entries.length}
                  initial={{ scale: 1.6 }}
                  animate={{ scale: 1 }}
                  className="grid size-7 place-items-center rounded-full bg-brand text-sm text-white"
                >
                  {entries.length}
                </motion.span>
              </h2>
              <div className="grid gap-4">
                <AnimatePresence mode="popLayout">
                  {entries.map((order) => (
                    <motion.article
                      key={order.id}
                      layoutId={order.id}
                      initial={{ opacity: 0, y: -40, rotate: -3 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 28,
                      }}
                      className={`rounded-3xl border-[1.5px] border-brand bg-card p-4 ${
                        order.status === "baru" ? "shadow-press" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-lg leading-tight text-brand">
                            {orderPlace(order)}
                          </p>
                          <p className="text-xs text-muted">
                            {order.number} · {formatTime(order.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            order.payment
                              ? "bg-line text-ink"
                              : "bg-rose text-brand-deep"
                          }`}
                        >
                          {order.payment ? "Lunas" : "Belum bayar"}
                        </span>
                      </div>
                      <ul className="my-3 grid gap-1.5">
                        {order.items.map((line, index) => (
                          <li key={index}>
                            <b>{line.qty}x</b> {line.name}
                            {line.note && (
                              <span className="block pl-6 text-sm text-brand">
                                {line.note}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
                        <b>{formatRupiah(order.total)}</b>
                        <button
                          type="button"
                          onClick={() => onReceipt(order)}
                          className="-my-2 min-h-11 px-3 font-medium text-brand underline underline-offset-4"
                        >
                          Struk
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {!order.payment && order.status !== "siap" && (
                          <Button
                            variant="outline"
                            disabled={busyId === order.id}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Batalkan pesanan ${orderPlace(order)}?`,
                                )
                              ) {
                                onStatus(order, "batal");
                              }
                            }}
                            className="px-4"
                          >
                            {order.status === "baru" ? "Tolak" : "Batalkan"}
                          </Button>
                        )}
                        {!order.payment && order.status !== "baru" && (
                          <Button
                            variant={
                              order.status === "siap" ? "solid" : "outline"
                            }
                            onClick={() => onPay(order)}
                            className="flex-1 px-4"
                          >
                            Bayar
                          </Button>
                        )}
                        {(order.payment || order.status !== "siap") && (
                          <Button
                            disabled={busyId === order.id}
                            onClick={() => onStatus(order, column.next)}
                            className="flex-1 px-4"
                          >
                            {column.action}
                          </Button>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
                {!entries.length && (
                  <p className="py-6 text-center text-sm text-muted">
                    {column.empty}
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
