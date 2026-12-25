import type { Metadata } from "next";
import { Suspense } from "react";
import { CashierGate } from "@/components/pos/cashier-gate";
import { PosApp } from "@/components/pos/pos-app";

export const metadata: Metadata = { title: "Kasir", robots: { index: false } };

export default function PosPage() {
  return (
    <Suspense>
      <CashierGate render={() => <PosApp />} />
    </Suspense>
  );
}
