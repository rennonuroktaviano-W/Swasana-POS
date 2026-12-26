"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { DataState, inputClass } from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { useResource } from "@/hooks/use-resource";
import { categories } from "@/lib/menu";
import type { MenuCost } from "@/types/finance";
import { formatPercent } from "@/utils/finance";
import { formatRupiah } from "@/utils/format-currency";

const keyOf = (row: MenuCost) => `${row.menuId}/${row.variantId}`;

export function MenuCostForm({ onSaved }: { onSaved: () => void }) {
  const { data, error, refresh } = useResource<MenuCost[]>("/api/admin/hpp", false);
  const { send, busy } = useAdmin();
  // Hanya isian yang diubah. Null berarti dikosongkan.
  const [edits, setEdits] = useState<Record<string, number | null>>({});
  const [rewrite, setRewrite] = useState(false);
  if (!data) return <DataState error={error} />;

  const costOf = (row: MenuCost) => (keyOf(row) in edits ? edits[keyOf(row)] : row.cost);
  const changed = data.filter((row) => costOf(row) !== row.cost);
  const filled = data.filter((row) => costOf(row) !== null).length;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const costs = changed.map((row) => ({
      menuId: row.menuId,
      variantId: row.variantId,
      cost: costOf(row),
    }));
    if (await send("/api/admin/hpp", "PUT", { costs, rewrite }, "HPP tersimpan.")) {
      await refresh();
      setEdits({});
      setRewrite(false);
      onSaved();
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <p className="max-w-2xl text-sm">
        HPP adalah modal bahan untuk satu porsi: bahan, bumbu, es, sampai kemasan. Contoh, kopi
        susu dengan kopi Rp 2.000, susu Rp 1.500, dan gelas Rp 500 berarti HPP-nya Rp 4.000.
      </p>
      {categories.map((category) => (
        <section key={category} className="rounded-3xl border-2 border-line bg-card p-5 md:p-7">
          <h2 className="font-semibold">{category}</h2>
          <ul className="mt-2 grid gap-x-10 lg:grid-cols-2">
            {data
              .filter((row) => row.category === category)
              .map((row) => {
                const cost = costOf(row);
                return (
                  <li key={keyOf(row)} className="border-b border-line py-3">
                    <label className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0">
                        <b className="block font-medium">{row.name}</b>
                        <span className={cost !== null && cost >= row.price ? "font-semibold text-brand" : "text-muted"}>
                          Jual {formatRupiah(row.price)}
                          {cost !== null &&
                            (cost >= row.price
                              ? ", tidak ada untung"
                              : `, untung ${formatPercent(row.price - cost, row.price)}`)}
                        </span>
                      </span>
                      <span className="w-32 shrink-0">
                        <input
                          inputMode="numeric"
                          aria-label={`HPP ${row.name}`}
                          placeholder="Belum diisi"
                          value={cost?.toLocaleString("id-ID") ?? ""}
                          onChange={(event) =>
                            setEdits({
                              ...edits,
                              [keyOf(row)]:
                                Number(event.target.value.replace(/\D/g, "").slice(0, 7)) || null,
                            })
                          }
                          className={`${inputClass} text-right`}
                        />
                      </span>
                    </label>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-2 border-line bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:mx-0 md:px-0">
        <label className="flex min-h-11 max-w-md items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={rewrite}
            onChange={(event) => setRewrite(event.target.checked)}
            className="size-5 shrink-0 accent-brand"
          />
          Ubah juga laporan yang lalu. Centang hanya jika angka lama salah.
        </label>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted">
            {filled} dari {data.length} terisi
          </span>
          <Button type="submit" disabled={busy || !changed.length}>Simpan HPP</Button>
        </div>
      </div>
    </form>
  );
}
