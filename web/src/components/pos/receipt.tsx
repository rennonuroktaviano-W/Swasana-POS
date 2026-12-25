import { siteConfig } from "@/lib/site-config";
import type { Order } from "@/types/order";
import { formatDateTime } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

export type ReceiptKind = "pelanggan" | "dapur";

const Divider = () => <hr className="my-2 border-t border-dashed border-black" />;

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-3 ${strong ? "text-sm font-bold" : ""}`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

export const orderPlace = (order: Order) =>
  [order.table ? `Meja ${order.table}` : order.type, order.customer]
    .filter(Boolean)
    .join(" · ");

export function Receipt({ order, kind }: { order: Order; kind: ReceiptKind }) {
  const isKitchen = kind === "dapur";
  return (
    <div className="mx-auto w-[72mm] max-w-full bg-white p-3 font-mono text-xs leading-relaxed text-black">
      <p className="text-center text-sm font-bold">{siteConfig.name}</p>
      {isKitchen && <p className="text-center font-bold">STRUK DAPUR</p>}
      <Divider />
      <p>{order.number}</p>
      <p>{formatDateTime(order.createdAt)}</p>
      <p className={isKitchen ? "text-base font-bold" : ""}>
        {orderPlace(order)}
      </p>
      <Divider />
      {order.items.map((line, index) => (
        <div key={index} className="mb-1.5">
          {isKitchen ? (
            <p className="text-sm font-bold">
              {line.qty}x {line.name}
            </p>
          ) : (
            <>
              <p>{line.name}</p>
              <Row
                label={`${line.qty} x ${formatRupiah(line.price)}`}
                value={formatRupiah(line.price * line.qty)}
              />
            </>
          )}
          {line.note && <p className="pl-2">Catatan: {line.note}</p>}
        </div>
      ))}
      <Divider />
      {isKitchen ? (
        <p className="text-center font-bold">MOHON SEGERA DIPROSES</p>
      ) : (
        <>
          <Row label="Subtotal" value={formatRupiah(order.subtotal)} />
          {order.discount > 0 && (
            <Row label="Diskon" value={`-${formatRupiah(order.discount)}`} />
          )}
          <Row label="TOTAL" value={formatRupiah(order.total)} strong />
          {order.payment ? (
            <>
              <Row
                label={`Bayar (${order.payment.method})`}
                value={formatRupiah(order.payment.paid)}
              />
              <Row label="Kembali" value={formatRupiah(order.payment.change)} />
            </>
          ) : (
            <p className="text-center font-bold">BELUM DIBAYAR</p>
          )}
          <Divider />
          <div className="text-center">
            <p>Terima kasih telah berkunjung!</p>
            <p>Instagram {siteConfig.instagram.handle}</p>
            <p>Buka {siteConfig.hours.label}</p>
          </div>
        </>
      )}
    </div>
  );
}
