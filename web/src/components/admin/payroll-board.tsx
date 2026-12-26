"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import {
  Badge,
  DataState,
  Field,
  inputClass,
  PageTitle,
  RupiahInput,
} from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { useResource } from "@/hooks/use-resource";
import type { PayrollRow } from "@/types/hris";
import { formatMonth, toDay } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

function AdjustDialog({
  row,
  onDone,
  onClose,
}: {
  row: PayrollRow;
  onDone: () => void;
  onClose: () => void;
}) {
  const { send, busy } = useAdmin();
  const [bonus, setBonus] = useState(row.bonus);
  const [deduction, setDeduction] = useState(row.deduction);
  const [note, setNote] = useState(row.note);
  const total = Math.max(0, row.base + bonus - row.lateDeduction - deduction);

  return (
    <Dialog label={`Gaji ${row.name}`} onClose={onClose}>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (await send(`/api/admin/gaji/${row.id}`, "PATCH", { bonus, deduction, note }, "Gaji tersimpan.")) onDone();
        }}
        className="grid gap-4"
      >
        <h2 className="font-display text-2xl text-brand">{row.name}</h2>
        <Field label="Bonus atau lembur (Rp)">
          <RupiahInput value={bonus} onChange={setBonus} />
        </Field>
        <Field
          label="Potongan lain (Rp)"
          hint={row.absentDays ? `Tidak masuk tanpa izin ${row.absentDays} hari.` : undefined}
        >
          <RupiahInput value={deduction} onChange={setDeduction} />
        </Field>
        <Field label="Catatan di slip gaji">
          <input
            maxLength={200}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className={inputClass}
          />
        </Field>
        <p className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-3">
          Total <b className="font-display text-2xl text-brand">{formatRupiah(total)}</b>
        </p>
        <Button type="submit" disabled={busy}>
          Simpan
        </Button>
      </form>
    </Dialog>
  );
}

export function PayrollBoard() {
  const { send, busy } = useAdmin();
  const [thisMonth] = useState(() => toDay(new Date()).slice(0, 7));
  const [month, setMonth] = useState(thisMonth);
  const [editing, setEditing] = useState<PayrollRow | null>(null);
  const { data, error, refresh } = useResource<PayrollRow[]>(`/api/admin/gaji?month=${month}`);
  const total = data?.reduce((sum, row) => sum + row.total, 0) ?? 0;
  const unpaid = data?.filter((row) => !row.paidAt) ?? [];

  async function setPaid(row: PayrollRow, paid: boolean) {
    const question = paid
      ? `Tandai gaji ${row.name} sebesar ${formatRupiah(row.total)} sudah dibayar? Slipnya langsung terlihat oleh karyawan.`
      : `Batalkan status dibayar untuk ${row.name}? Slipnya hilang dari aplikasi karyawan.`;
    if (!window.confirm(question)) return;
    await send(`/api/admin/gaji/${row.id}`, "PATCH", { paid });
    void refresh();
  }

  return (
    <>
      <PageTitle title="Gaji">
        <Field label="Bulan">
          <input
            type="month"
            value={month}
            max={thisMonth}
            onChange={(event) =>
              /^20\d{2}-\d{2}$/.test(event.target.value) && setMonth(event.target.value)
            }
            className={inputClass}
          />
        </Field>
        <Button
          disabled={busy}
          onClick={async () => {
            if (await send("/api/admin/gaji", "POST", { month }, "Gaji dihitung dari absensi.")) void refresh();
          }}
        >
          {data?.length ? "Hitung ulang" : "Hitung gaji"}
        </Button>
      </PageTitle>

      {!data?.length ? (
        <DataState
          error={error}
          empty={data && `Gaji ${formatMonth(month)} belum dihitung. Tekan Hitung gaji untuk mengambil data absensi.`}
        />
      ) : (
        <>
          <section className="mb-5 flex flex-wrap gap-x-14 gap-y-4 rounded-[2rem] bg-brand px-6 py-6 text-white md:px-9">
            <p>
              <span className="block text-sm text-rose">Total gaji {formatMonth(month)}</span>
              <span className="font-display text-3xl md:text-5xl">{formatRupiah(total)}</span>
            </p>
            <p>
              <span className="block text-sm text-rose">Belum dibayar</span>
              <span className="font-display text-3xl md:text-5xl">
                {formatRupiah(unpaid.reduce((sum, row) => sum + row.total, 0))}
              </span>
            </p>
          </section>
          {month === thisMonth && (
            <p className="mb-4 text-sm text-muted">
              Bulan ini masih berjalan. Hitung ulang di akhir bulan sebelum membayar.
            </p>
          )}
          <ul className="grid gap-3 md:grid-cols-2">
            {data.map((row) => (
              <li key={row.id} className="grid content-start gap-3 rounded-3xl border-2 border-line bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{row.name}</h2>
                    <p className="text-sm text-muted">
                      {row.position} · hadir {row.daysPresent} hari
                    </p>
                  </div>
                  <Badge tone={row.paidAt ? "calm" : "rose"}>
                    {row.paidAt ? "Dibayar" : "Belum dibayar"}
                  </Badge>
                </div>
                <dl className="grid gap-1 text-sm">
                  {[
                    [
                      row.payType === "harian"
                        ? `${row.daysPresent} hari × ${formatRupiah(row.payAmount)}`
                        : "Gaji pokok",
                      row.base,
                    ],
                    ["Bonus atau lembur", row.bonus],
                    [`Telat ${row.lateMinutes} menit`, -row.lateDeduction],
                    ["Potongan lain", -row.deduction],
                  ].map(
                    ([label, amount], index) =>
                      (index === 0 || amount !== 0) && (
                        <div key={label} className="flex justify-between">
                          <dt className="text-muted">{label}</dt>
                          <dd className="tabular-nums">{formatRupiah(Number(amount))}</dd>
                        </div>
                      ),
                  )}
                  <div className="mt-1 flex items-baseline justify-between border-t border-dashed border-line pt-2">
                    <dt className="font-semibold">Total</dt>
                    <dd className="font-display text-xl text-brand">{formatRupiah(row.total)}</dd>
                  </div>
                </dl>
                {row.absentDays > 0 && !row.paidAt && (
                  <p className="text-sm font-medium text-brand">
                    Tidak masuk tanpa izin {row.absentDays} hari.
                  </p>
                )}
                {row.paidAt ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setPaid(row, false)}
                    className="min-h-11 text-sm font-semibold text-brand"
                  >
                    Batalkan status dibayar
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setEditing(row)} className="flex-1">
                      Bonus & potongan
                    </Button>
                    <Button disabled={busy} onClick={() => setPaid(row, true)} className="flex-1">
                      Sudah dibayar
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {editing && (
        <AdjustDialog
          row={editing}
          onDone={() => {
            setEditing(null);
            void refresh();
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
