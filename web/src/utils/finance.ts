import type { FinanceReport, IncomeStatement } from "@/types/finance";
import { formatMonth } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

export type StatementLine = {
  label: string;
  now: number;
  before: number;
  kind?: "detail" | "total" | "result";
};

export const formatPercent = (part: number, whole: number) =>
  whole
    ? `${((part / whole) * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`
    : "–";

function mergeAmounts(now: IncomeStatement["costs"], before: IncomeStatement["costs"]) {
  const labels = new Set([...now, ...before].map((row) => row.label));
  const find = (rows: IncomeStatement["costs"], label: string) =>
    rows.find((row) => row.label === label)?.amount ?? 0;
  return [...labels].map((label) => ({
    label,
    now: -find(now, label),
    before: -find(before, label),
    kind: "detail" as const,
  }));
}

/** Susunan laba rugi. Pengurang ditulis negatif. */
export function statementLines({ current, previous }: FinanceReport): StatementLine[] {
  const line = (
    label: string,
    pick: (statement: IncomeStatement) => number,
    kind?: StatementLine["kind"],
  ): StatementLine => ({ label, now: pick(current), before: pick(previous), kind });
  return [
    line("Penjualan kotor", (s) => s.grossSales),
    line("Diskon", (s) => -s.discount),
    line("Penjualan bersih", (s) => s.revenue, "total"),
    ...mergeAmounts(current.costs, previous.costs).map((row) => ({
      ...row,
      label: `HPP ${row.label}`,
    })),
    line("Total HPP", (s) => -s.totalCost, "total"),
    line("Laba kotor", (s) => s.grossProfit, "result"),
    line("Gaji karyawan", (s) => -s.payroll, "detail"),
    ...mergeAmounts(current.expenses, previous.expenses),
    line("Total biaya operasional", (s) => -s.totalExpenses, "total"),
    line("Laba bersih sebelum pajak", (s) => s.netProfit, "result"),
  ];
}

/** Penjelasan data kosong yang membuat laba terlihat lebih besar dari sebenarnya. */
export function missingNotes({ missing, current }: FinanceReport) {
  const notes: string[] = [];
  if (missing.costItems.length) {
    notes.push(
      `${missing.costItems.length} menu belum diisi HPP-nya, dengan penjualan ${formatRupiah(missing.costSales)}.`,
    );
  }
  if (missing.payrollMonths.length) {
    notes.push(`Gaji ${missing.payrollMonths.map(formatMonth).join(", ")} belum dihitung.`);
  }
  if (!missing.hasExpenses && current.transactions > 0) {
    notes.push("Belum ada biaya operasional yang dicatat.");
  }
  return notes;
}
