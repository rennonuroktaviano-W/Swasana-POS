"use client";

import Link from "next/link";
import { create } from "qrcode";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/shared/button";

type Table = { number: number; key: string };

function QrCode({ text }: { text: string }) {
  const { size, data } = create(text, { errorCorrectionLevel: "M" }).modules;
  let path = "";
  data.forEach((dark, index) => {
    if (dark) path += `M${index % size} ${Math.floor(index / size)}h1v1h-1z`;
  });
  return (
    <svg
      viewBox={`-4 -4 ${size + 8} ${size + 8}`}
      shapeRendering="crispEdges"
      className="w-full rounded-2xl bg-white"
      role="img"
      aria-label="Kode QR meja"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}

function TableCard({ table, origin }: { table: Table; origin: string }) {
  return (
    <article className="break-inside-avoid rounded-3xl border-2 border-brand bg-card p-5 text-center">
      <BrandLogo className="justify-items-center text-3xl" />
      <p className="my-3 font-display text-3xl text-brand">
        Meja {table.number}
      </p>
      <QrCode text={`${origin}/meja/${table.number}?k=${table.key}`} />
      <p className="mt-3 text-sm font-medium">Scan untuk pesan dari meja</p>
    </article>
  );
}

const noSubscription = () => () => {};

export function TableCodes({ tables }: { tables: Table[] }) {
  const currentOrigin = useSyncExternalStore(
    noSubscription,
    () => window.location.origin,
    () => "",
  );
  const [typed, setTyped] = useState<string | null>(null);
  const address = typed ?? currentOrigin;
  const isAddressValid = /^https?:\/\/[^\s/]+$/.test(address.replace(/\/+$/, ""));
  const origin = address.replace(/\/+$/, "");
  const isLocal = /\/\/(localhost|127\.0\.0\.1|\[::1\])/.test(origin);

  if (!currentOrigin) return null;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="title-shadow font-display text-4xl text-brand">
          QR meja
        </h1>
        <div className="flex gap-3">
          <Link
            href="/pos"
            className="rounded-full border-[1.5px] border-brand inline-flex min-h-12 items-center px-5 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
          >
            Kembali ke kasir
          </Link>
          <Button
            disabled={!isAddressValid || isLocal}
            onClick={() => window.print()}
          >
            Cetak semua
          </Button>
        </div>
      </div>
      <label className="mt-6 grid max-w-xl gap-1.5 text-sm font-medium">
        Alamat web yang dibuka pelanggan
        <input
          type="url"
          value={address}
          onChange={(event) => setTyped(event.target.value)}
          className="rounded-xl border-[1.5px] border-line bg-white h-12 px-4 text-base focus:border-brand"
        />
      </label>
      <p role="status" className="mt-2 max-w-xl text-sm text-brand">
        {!isAddressValid
          ? "Tulis alamat lengkap, contohnya https://warkopswasana.com"
          : isLocal &&
            "Alamat localhost hanya bisa dibuka di komputer ini. Ganti dengan alamat IP Wi-Fi atau domain sebelum mencetak."}
      </p>
      {isAddressValid && (
        <>
          <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-5">
            {tables.map((table) => (
              <TableCard key={table.number} table={table} origin={origin} />
            ))}
          </div>
          {createPortal(
            <div className="print-area">
              <div className="grid grid-cols-3 gap-4">
                {tables.map((table) => (
                  <TableCard key={table.number} table={table} origin={origin} />
                ))}
              </div>
            </div>,
            document.body,
          )}
        </>
      )}
    </main>
  );
}
