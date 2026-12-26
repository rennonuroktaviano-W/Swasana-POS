"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { ExportFinance } from "@/components/admin/export-finance";
import { MenuCostForm } from "@/components/admin/menu-cost-form";
import { PeriodPicker, usePeriod } from "@/components/admin/period-picker";
import { DataState, Field, inputClass, PageTitle, RupiahInput } from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { Segmented } from "@/components/shared/segmented";
import { useResource } from "@/hooks/use-resource";
import { expenseCategories, type Expense, type FinanceReport } from "@/types/finance";
import { formatDay, formatPeriod } from "@/utils/date";
import { formatPercent, missingNotes, statementLines } from "@/utils/finance";
import { formatRupiah } from "@/utils/format-currency";

const tabs = ["Laba rugi", "Biaya", "HPP menu"] as const;
const cardClass = "rounded-3xl border-2 border-line bg-card p-5 md:p-7";
const lineClass = {
  plain: "",
  detail: "text-muted",
  total: "font-semibold",
  result: "bg-paper font-semibold text-brand",
};

function Statement({ report }: { report: FinanceReport }) {
  const { current, previous } = report;
  const notes = missingNotes(report);
  return (
    <div className="grid gap-5">
      {notes.length > 0 && (
        <section className="rounded-3xl border-2 border-brand bg-card px-6 py-5 text-sm">
          <h2 className="font-semibold text-brand">Laba di bawah ini belum lengkap</h2>
          <ul className="mt-1 list-disc pl-5">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5 rounded-[2rem] bg-brand px-6 py-7 text-white md:px-9">
        <p>
          <span className="block text-sm text-rose">
            {current.netProfit < 0 ? "Rugi bersih" : "Laba bersih"} sebelum pajak
          </span>
          <span className="block font-display text-4xl md:text-6xl">
            {formatRupiah(Math.abs(current.netProfit))}
          </span>
        </p>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {[
            ["Margin kotor", formatPercent(current.grossProfit, current.revenue)],
            ["Margin bersih", formatPercent(current.netProfit, current.revenue)],
            ["Titik impas", report.breakEven === null ? "–" : formatRupiah(report.breakEven)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-rose">{label}</dt>
              <dd className="font-display text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={cardClass}>
        <h2 className="font-semibold">Laba rugi {formatPeriod(current.from, current.to)}</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-xs text-muted">
            <tr className="border-b border-line">
              <th scope="col" className="py-2 text-left font-medium">Rincian</th>
              <th scope="col" className="py-2 text-right font-medium">Jumlah</th>
              <th scope="col" className="hidden py-2 pl-4 text-right font-medium sm:table-cell">
                {formatPeriod(previous.from, previous.to)}
              </th>
            </tr>
          </thead>
          <tbody>
            {statementLines(report).map((line) => (
              <tr key={line.label} className={`border-b border-line ${lineClass[line.kind ?? "plain"]}`}>
                <th
                  scope="row"
                  className={`py-2.5 pr-2 text-left [font-weight:inherit] ${line.kind === "detail" ? "pl-5" : "pl-2"}`}
                >
                  {line.label}
                </th>
                <td className="py-2.5 pr-2 text-right whitespace-nowrap tabular-nums">
                  {formatRupiah(line.now)}
                </td>
                <td className="hidden py-2.5 pr-2 pl-4 text-right whitespace-nowrap tabular-nums sm:table-cell">
                  {formatRupiah(line.before)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function ExpenseForm({ today, onSaved }: { today: string; onSaved: () => void }) {
  const { send, busy } = useAdmin();
  const [amount, setAmount] = useState(0);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = { ...Object.fromEntries(new FormData(form)), amount };
    if (await send("/api/admin/biaya", "POST", values, "Biaya tercatat.")) {
      form.reset();
      setAmount(0);
      onSaved();
    }
  }

  return (
    <form onSubmit={submit} className={`${cardClass} grid content-start gap-4`}>
      <div>
        <h2 className="text-lg font-semibold">Catat biaya</h2>
        <p className="text-sm text-muted">
          Jangan catat gaji dan belanja bahan menu di sini. Gaji diambil dari menu Gaji, bahan
          dari HPP, supaya tidak terhitung dua kali.
        </p>
      </div>
      <Field label="Jenis biaya">
        <select name="category" className={inputClass}>
          {expenseCategories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tanggal">
          <input type="date" name="day" required defaultValue={today} max={today} className={inputClass} />
        </Field>
        <Field label="Jumlah (Rp)">
          <RupiahInput value={amount} onChange={setAmount} />
        </Field>
      </div>
      <Field label="Catatan">
        <input name="note" maxLength={120} className={inputClass} />
      </Field>
      <Button type="submit" disabled={busy || amount < 1}>Simpan biaya</Button>
    </form>
  );
}

function ExpenseList({ expenses, onChanged }: { expenses: Expense[]; onChanged: () => void }) {
  const { send, busy } = useAdmin();
  const total = expenses.reduce((sum, row) => sum + row.amount, 0);
  if (!expenses.length) return <DataState empty="Belum ada biaya pada tanggal ini." />;
  return (
    <section className={cardClass}>
      <h2 className="flex flex-wrap justify-between gap-2 font-semibold">
        Biaya tercatat <span>{formatRupiah(total)}</span>
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {expenses.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="min-w-0">
              <b className="block font-medium">{row.category}</b>
              <span className="block break-words text-muted">
                {formatDay(row.day)}
                {row.note && ` · ${row.note}`}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-3 tabular-nums">
              {formatRupiah(row.amount)}
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (!window.confirm(`Hapus biaya ${row.category} ${formatRupiah(row.amount)}?`)) return;
                  await send(`/api/admin/biaya/${row.id}`, "DELETE", undefined, "Biaya dihapus.");
                  onChanged();
                }}
                className="min-h-11 font-semibold text-brand"
              >
                Hapus
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FinanceBoard() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Laba rugi");
  const { from, to, today, isValid, picker } = usePeriod("Bulan ini");
  const { data, error, refresh } = useResource<FinanceReport>(
    `/api/admin/keuangan?from=${from}&to=${to}`,
  );
  const reload = () => void refresh();

  return (
    <>
      <PageTitle title="Keuangan">
        <ExportFinance from={from} to={to} disabled={!isValid} />
      </PageTitle>
      <div className="mb-5 max-w-md">
        <Segmented label="Bagian keuangan" options={tabs} value={tab} onChange={setTab} />
      </div>
      {tab === "HPP menu" ? (
        <MenuCostForm onSaved={reload} />
      ) : (
        <>
          <PeriodPicker {...picker} />
          <div className={tab === "Biaya" ? "grid items-start gap-5 lg:grid-cols-2" : undefined}>
            {tab === "Biaya" && <ExpenseForm today={today} onSaved={reload} />}
            {!isValid ? (
              <DataState empty="Pilih rentang 1 sampai 366 hari." />
            ) : !data ? (
              <DataState error={error} />
            ) : tab === "Biaya" ? (
              <ExpenseList expenses={data.expenses} onChanged={reload} />
            ) : (
              <Statement report={data} />
            )}
          </div>
        </>
      )}
    </>
  );
}
