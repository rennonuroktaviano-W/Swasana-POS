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

function paymentLabel({ payment, qris }: Order) {
  if (payment) return "Lunas";
  if (qris?.state === "menunggu") return "Cek bukti QRIS";
  if (qris?.state === "ditolak") return "Bukti ditolak";
  if (qris) return "Menunggu QRIS";
  return "Belum bayar";
}

type OrderBoardProps = {
  orders: Order[];
  busyId: string | null;
  onStatus: (order: Order, status: OrderStatus) => void;
  onPay: (order: Order) => void;
  onProof: (order: Order) => void;
  onReceipt: (order: Order) => void;
};

type OrderActionsProps = Pick<
  OrderBoardProps,
  "onStatus" | "onPay" | "onProof"
> & { order: Order; busy: boolean; next: OrderStatus; action: string };

function OrderActions({
  order,
  busy,
  next,
  action,
  onStatus,
  onPay,
  onProof,
}: OrderActionsProps) {
  const isNew = order.status === "baru";
  const isReady = order.status === "siap";
  const isPaid = Boolean(order.payment);
  const hasProof = !isPaid && order.qris?.state === "menunggu";
  // Pesanan QRIS baru masuk dapur setelah pembayarannya beres.
  const canAdvance = isPaid || (!isReady && !(isNew && order.qris));

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {!isPaid && !isReady && !hasProof && (
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => {
            if (window.confirm(`Batalkan pesanan ${orderPlace(order)}?`)) {
              onStatus(order, "batal");
            }
          }}
          className="px-4"
        >
          {isNew ? "Tolak" : "Batalkan"}
        </Button>
      )}
      {hasProof && (
        <Button onClick={() => onProof(order)} className="flex-1 px-4">
          Lihat bukti
        </Button>
      )}
      {!isPaid && !hasProof && (!isNew || order.qris) && (
        <Button
          variant={isReady ? "solid" : "outline"}
          onClick={() => onPay(order)}
          className="flex-1 px-4"
        >
          {isNew ? "Bayar di kasir" : "Bayar"}
        </Button>
      )}
      {canAdvance && (
        <Button
          variant={hasProof ? "outline" : "solid"}
          disabled={busy}
          onClick={() => onStatus(order, next)}
          className="flex-1 px-4"
        >
          {action}
        </Button>
      )}
    </div>
  );
}

export function OrderBoard({
  orders,
  busyId,
  onStatus,
  onPay,
  onProof,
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
                          {paymentLabel(order)}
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
                      <OrderActions
                        order={order}
                        busy={busyId === order.id}
                        next={column.next}
                        action={column.action}
                        onStatus={onStatus}
                        onPay={onPay}
                        onProof={onProof}
                      />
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
