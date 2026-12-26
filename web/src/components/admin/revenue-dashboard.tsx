"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BarChart, type Bar } from "@/components/admin/bar-chart";
import { DataState, Field, inputClass, PageTitle } from "@/components/admin/ui";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { Segmented } from "@/components/shared/segmented";
import { useResource } from "@/hooks/use-resource";
import type { RevenueReport } from "@/types/hris";
import { addDays, daysBetween, formatDay, formatMonth, toDay } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

const ranges = ["Hari ini", "7 hari", "30 hari", "Bulan ini", "Pilih"] as const;
type Range = (typeof ranges)[number];

const compact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function rangeDays(range: Range, today: string, custom: { from: string; to: string }) {
  if (range === "Hari ini") return { from: today, to: today };
  if (range === "7 hari") return { from: addDays(today, -6), to: today };
  if (range === "30 hari") return { from: addDays(today, -29), to: today };
  if (range === "Bulan ini") return { from: `${today.slice(0, 7)}-01`, to: today };
  return custom;
}

/** Lebih dari dua bulan digabung per bulan supaya batang tetap terbaca. */
function toBars(days: RevenueReport["days"]): Bar[] {
  const isLong = days.length > 62;
  const groups = new Map<string, { revenue: number; transactions: number }>();
  for (const { day, revenue, transactions } of days) {
    const key = isLong ? day.slice(0, 7) : day;
    const group = groups.get(key) ?? { revenue: 0, transactions: 0 };
    groups.set(key, {
      revenue: group.revenue + revenue,
      transactions: group.transactions + transactions,
    });
  }
  return [...groups].map(([key, { revenue, transactions }]) => ({
    key,
    label: isLong ? formatMonth(key) : formatDay(key).replace(/^\S+ /, ""),
    value: revenue,
    detail: `${formatRupiah(revenue)}, ${transactions} transaksi`,
  }));
}

function Change({ now, before }: { now: number; before: number }) {
  if (!before) return <>Belum ada omzet pada periode sebelumnya</>;
  const percent = Math.round(((now - before) / before) * 100);
  if (!percent) return <>Sama dengan periode sebelumnya</>;
  return (
    <>
      {percent > 0 ? "Naik" : "Turun"} {Math.abs(percent)}% dari periode sebelumnya (
      {formatRupiah(before)})
    </>
  );
}

function Report({ report }: { report: RevenueReport }) {
  const { revenue, transactions, team } = report;
  const topQty = report.items[0]?.qty ?? 1;
  const bars = toBars(report.days);
  const hours = useMemo<Bar[]>(() => {
    const byHour = new Map(report.hours.map((row) => [row.hour, row.transactions]));
    const first = Math.min(9, ...byHour.keys());
    return Array.from({ length: 24 - first }, (_, index) => {
      const hour = first + index;
      const value = byHour.get(hour) ?? 0;
      return {
        key: String(hour),
        label: `${String(hour).padStart(2, "0")}.00`,
        value,
        detail: `${value} transaksi`,
      };
    });
  }, [report.hours]);

  return (
    <div className="grid gap-5">
      <section className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5 rounded-[2rem] bg-brand px-6 py-7 text-white md:px-9">
        <p>
          <span className="block text-sm text-rose">Omzet lunas</span>
          <span className="block font-display text-4xl md:text-6xl">
            <AnimatedRupiah value={revenue} />
          </span>
          <span className="mt-2 block text-sm text-rose">
            <Change now={revenue} before={report.previousRevenue} />
          </span>
        </p>
        <dl className="flex gap-8">
          <div>
            <dt className="text-sm text-rose">Transaksi</dt>
            <dd className="font-display text-2xl">{transactions}</dd>
          </div>
          <div>
            <dt className="text-sm text-rose">Rata-rata</dt>
            <dd className="font-display text-2xl">
              {formatRupiah(transactions ? Math.round(revenue / transactions) : 0)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-3xl border-2 border-brand bg-card px-6 py-3 text-sm">
        <h2 className="font-semibold">Tim hari ini</h2>
        <Link href="/admin/absensi" className="flex min-h-11 items-center gap-1.5 hover:text-brand">
          <b className="font-display text-xl text-brand">{team.present}</b> hadir dari{" "}
          {team.scheduled} yang dijadwalkan
        </Link>
        <Link href="/admin/cuti" className="flex min-h-11 items-center gap-1.5 hover:text-brand">
          <b className="font-display text-xl text-brand">{team.pendingLeave}</b> pengajuan
          menunggu
        </Link>
        <Link href="/admin/karyawan" className="flex min-h-11 items-center gap-1.5 hover:text-brand">
          <b className="font-display text-xl text-brand">{team.employees}</b> karyawan aktif
        </Link>
      </section>

      {transactions === 0 ? (
        <DataState empty="Belum ada pesanan lunas pada tanggal ini." />
      ) : (
        <>
          {bars.length > 1 && (
            <section className="rounded-3xl border-2 border-line bg-card p-5 md:p-7">
              <BarChart
                label={report.days.length > 62 ? "Omzet per bulan" : "Omzet per hari"}
                bars={bars}
                format={(value) => compact.format(value)}
              />
              <details className="mt-3 text-sm">
                <summary className="min-h-11 cursor-pointer content-center font-semibold text-brand">
                  Lihat sebagai tabel
                </summary>
                <table className="w-full">
                  <tbody>
                    {bars.map((bar) => (
                      <tr key={bar.key} className="border-b border-line">
                        <th scope="row" className="py-2 text-left font-medium">
                          {bar.label}
                        </th>
                        <td className="py-2 text-right tabular-nums">{bar.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </section>
          )}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-3xl border-2 border-line bg-card p-5 md:p-7">
              <h2 className="font-semibold">Menu terlaris</h2>
              <ol className="mt-3 grid gap-3">
                {report.items.map((item) => (
                  <li key={item.name} className="text-sm">
                    <span className="flex justify-between gap-3">
                      <span className="font-medium">{item.name}</span>
                      <span className="shrink-0 tabular-nums">
                        {item.qty} terjual · {formatRupiah(item.revenue)}
                      </span>
                    </span>
                    <span
                      style={{ width: `${(item.qty / topQty) * 100}%` }}
                      className="mt-1.5 block h-2 rounded-r bg-brand"
                    />
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs text-muted">Nilai menu belum dikurangi diskon.</p>
            </section>
            <div className="grid content-start gap-5">
              <section className="rounded-3xl border-2 border-line bg-card p-5 md:p-7">
                <BarChart
                  label="Jam ramai"
                  bars={hours}
                  format={(value) => String(Math.round(value))}
                />
              </section>
              <section className="rounded-3xl border-2 border-line bg-card p-5 md:p-7">
                <h2 className="font-semibold">Cara bayar</h2>
                <dl className="mt-2">
                  {report.methods.map((row) => (
                    <div
                      key={row.method}
                      className="flex justify-between gap-3 border-b border-line py-2.5 text-sm last:border-0"
                    >
                      <dt className="font-medium">{row.method}</dt>
                      <dd className="tabular-nums">
                        {row.transactions} transaksi · {formatRupiah(row.revenue)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function RevenueDashboard() {
  const [today] = useState(() => toDay(new Date()));
  const [range, setRange] = useState<Range>("7 hari");
  const [custom, setCustom] = useState({ from: addDays(today, -29), to: today });
  const { from, to } = rangeDays(range, today, custom);
  const isValid = daysBetween(from, to) >= 1 && daysBetween(from, to) <= 366;
  const { data, error } = useResource<RevenueReport>(
    `/api/admin/omzet?from=${from}&to=${to}`,
  );

  return (
    <>
      <PageTitle title="Omzet">
        <div className="no-scrollbar w-full overflow-x-auto sm:w-auto">
          <div className="min-w-[27rem]">
            <Segmented
              label="Rentang waktu"
              options={ranges}
              value={range}
              onChange={setRange}
            />
          </div>
        </div>
      </PageTitle>
      {range === "Pilih" && (
        <div className="mb-5 grid max-w-md grid-cols-2 gap-3">
          {(["from", "to"] as const).map((key) => (
            <Field key={key} label={key === "from" ? "Dari" : "Sampai"}>
              <input
                type="date"
                value={custom[key]}
                max={today}
                onChange={(event) =>
                  event.target.value &&
                  setCustom({ ...custom, [key]: event.target.value })
                }
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      )}
      {!isValid ? (
        <DataState empty="Pilih rentang 1 sampai 366 hari." />
      ) : data ? (
        <Report report={data} />
      ) : (
        <DataState error={error} />
      )}
    </>
  );
}
