"use client";

import Image from "next/image";
import { useState } from "react";
import { orderPlace } from "@/components/pos/receipt";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { qrisRejectReasons, type Order } from "@/types/order";
import { formatRupiah } from "@/utils/format-currency";

type ProofDialogProps = {
  order: Order;
  busy: boolean;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onClose: () => void;
};

export function ProofDialog({
  order,
  busy,
  onApprove,
  onReject,
  onClose,
}: ProofDialogProps) {
  const [rejecting, setRejecting] = useState(false);
  const [failed, setFailed] = useState(false);
  const source = `/api/pos/orders/${order.id}/bukti`;

  return (
    <Dialog label={`Bukti bayar ${orderPlace(order)}`} onClose={onClose} wide>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium text-muted">
            {orderPlace(order)} · {order.number}
          </h2>
          <p className="font-display text-2xl whitespace-nowrap text-brand md:text-4xl">
            {formatRupiah(order.total)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 px-2 font-semibold text-brand"
        >
          Tutup
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
        {failed ? (
          <p className="rounded-2xl bg-rose p-4 text-sm text-brand-deep">
            Gambar bukti gagal dimuat. Tutup lalu buka lagi.
          </p>
        ) : (
          <a
            href={source}
            target="_blank"
            rel="noreferrer"
            aria-label="Buka gambar ukuran penuh"
          >
            <Image
              src={source}
              alt="Bukti bayar dari pelanggan"
              width={600}
              height={1000}
              unoptimized
              onError={() => setFailed(true)}
              className="h-[42dvh] w-full rounded-2xl border border-line bg-white object-contain md:h-[56dvh]"
            />
          </a>
        )}
        <div className="flex flex-col gap-3">
          {order.qris?.duplicate && (
            <p
              role="alert"
              className="rounded-2xl bg-rose px-4 py-3 text-sm font-semibold text-brand-deep"
            >
              Hati-hati, gambar yang sama pernah dipakai di pesanan lain.
            </p>
          )}
          <p className="text-sm text-muted">
            Cocokkan dengan notifikasi uang masuk di HP toko. Screenshot bisa
            diedit, jadi jangan hanya melihat gambarnya.
          </p>
          <div className="mt-auto grid gap-2">
            {rejecting ? (
              <>
                <p className="font-semibold">Kenapa ditolak?</p>
                {qrisRejectReasons.map((reason) => (
                  <Button
                    key={reason}
                    variant="outline"
                    disabled={busy}
                    onClick={() => onReject(reason)}
                  >
                    {reason}
                  </Button>
                ))}
                <button
                  type="button"
                  onClick={() => setRejecting(false)}
                  className="min-h-11 text-sm font-semibold text-brand"
                >
                  Kembali
                </button>
              </>
            ) : (
              <>
                <Button
                  disabled={busy}
                  onClick={onApprove}
                  className="min-h-14 text-base"
                >
                  {busy ? "Menyimpan…" : "Uang masuk, setujui"}
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => setRejecting(true)}
                >
                  Tolak bukti
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
