import type { Metadata } from "next";
import { Suspense } from "react";
import { TableApp } from "@/components/meja/table-app";
import { BrandLogo } from "@/components/shared/brand-logo";
import { isTableValid } from "@/server/auth";

export const metadata: Metadata = {
  title: "Pesan dari meja",
  robots: { index: false },
};

type Props = PageProps<"/meja/[nomor]">;

async function TableEntry({ params, searchParams }: Props) {
  const table = Number((await params).nomor);
  const key = String((await searchParams).k ?? "");

  if (!isTableValid(table, key)) {
    return (
      <main className="grid min-h-dvh place-content-center justify-items-center gap-5 px-8 text-center">
        <BrandLogo className="text-5xl" />
        <h1 className="font-display text-2xl text-brand">
          QR ini tidak berlaku
        </h1>
        <p className="max-w-xs text-muted">
          Scan ulang QR yang ada di mejamu, atau pesan langsung ke kasir.
        </p>
      </main>
    );
  }
  return <TableApp table={table} tableKey={key} />;
}

export default function TablePage(props: Props) {
  return (
    <Suspense>
      <TableEntry {...props} />
    </Suspense>
  );
}
