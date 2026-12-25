import type { Metadata } from "next";
import { Suspense } from "react";
import { CashierGate } from "@/components/pos/cashier-gate";
import { TableCodes } from "@/components/pos/table-codes";
import { siteConfig } from "@/lib/site-config";
import { tableKey } from "@/server/auth";

export const metadata: Metadata = {
  title: "QR meja",
  robots: { index: false },
};

export default function TableCodesPage() {
  return (
    <Suspense>
      <CashierGate
        render={() => (
          <TableCodes
            tables={Array.from({ length: siteConfig.tableCount }, (_, index) => ({
              number: index + 1,
              key: tableKey(index + 1),
            }))}
          />
        )}
      />
    </Suspense>
  );
}
