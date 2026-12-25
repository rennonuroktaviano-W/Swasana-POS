"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { Segmented } from "@/components/shared/segmented";
import { Receipt } from "@/components/pos/receipt";
import type { Order } from "@/types/order";

const options = ["Pelanggan", "Dapur"] as const;

export function ReceiptDialog({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<(typeof options)[number]>("Pelanggan");
  const receipt = (
    <Receipt order={order} kind={kind === "Dapur" ? "dapur" : "pelanggan"} />
  );

  return (
    <Dialog label={`Struk ${order.number}`} onClose={onClose}>
      <Segmented
        label="Jenis struk"
        options={options}
        value={kind}
        onChange={setKind}
      />
      <div className="my-5 border-y-2 border-dashed border-line py-2">
        {receipt}
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onClose} className="flex-1">
          Tutup
        </Button>
        <Button onClick={() => window.print()} className="flex-1">
          Cetak struk
        </Button>
      </div>
      {createPortal(<div className="print-area">{receipt}</div>, document.body)}
    </Dialog>
  );
}
