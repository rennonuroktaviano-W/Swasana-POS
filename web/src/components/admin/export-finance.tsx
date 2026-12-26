"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { Button } from "@/components/shared/button";
import { ApiError, apiRequest } from "@/services/api-client";
import type { FinanceReport } from "@/types/finance";

type Props = { from: string; to: string; disabled?: boolean };

/** Membuat PDF di perangkat ini. Pembuat PDF baru diunduh saat tombol ditekan. */
export function ExportFinance({ from, to, disabled }: Props) {
  const { notify, expired } = useAdmin();
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const [report, { createFinancePdf }] = await Promise.all([
        apiRequest<FinanceReport>(`/api/admin/keuangan?from=${from}&to=${to}`),
        import("@/components/admin/finance-pdf"),
      ]);
      const url = URL.createObjectURL(await createFinancePdf(report));
      const link = document.createElement("a");
      link.href = url;
      link.download = `laporan-keuangan-swasana-${from}-sampai-${to}.pdf`;
      link.click();
      // Safari masih membaca berkasnya sesaat setelah tautan ditekan.
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (cause) {
      notify(
        cause instanceof ApiError
          ? cause.message
          : "PDF gagal dibuat. Cek internet lalu coba lagi.",
      );
      if (cause instanceof ApiError && cause.status === 401) expired();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button disabled={disabled || busy} onClick={download}>
      {busy ? "Membuat PDF…" : "Export PDF"}
    </Button>
  );
}
