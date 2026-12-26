import { siteConfig } from "@/lib/site-config";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: siteConfig.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: siteConfig.timeZone,
  hour: "2-digit",
  minute: "2-digit",
});
const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: siteConfig.timeZone,
  dateStyle: "medium",
  timeStyle: "short",
});

const longDayFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
});
const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

/** Tanggal WIB dengan bentuk YYYY-MM-DD. */
export const toDay = (date: Date) => dayFormatter.format(date);
export const formatTime = (iso: string) => timeFormatter.format(new Date(iso));
export const formatDateTime = (iso: string) =>
  dateTimeFormatter.format(new Date(iso));

const utc = (day: string) => new Date(`${day}T00:00:00Z`);

/** Menggeser YYYY-MM-DD tanpa terpengaruh zona waktu perangkat. */
export function addDays(day: string, amount: number) {
  const date = utc(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}
export const daysBetween = (from: string, to: string) =>
  Math.round((+utc(to) - +utc(from)) / 86_400_000) + 1;
/** Senin pada pekan yang sama. */
export const mondayOf = (day: string) =>
  addDays(day, -((utc(day).getUTCDay() + 6) % 7));
export const formatDay = (day: string) => longDayFormatter.format(utc(day));
export const formatMonth = (month: string) =>
  monthFormatter.format(utc(`${month}-01`));
export const lastDayOf = (month: string) => {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10);
};
export const previousMonth = (month: string) =>
  addDays(`${month}-01`, -1).slice(0, 7);
/** Periode pembanding: bulan sebelumnya untuk bulan penuh, selain itu sama panjang. */
export function previousPeriod(from: string, to: string) {
  const month = from.slice(0, 7);
  if (from === `${month}-01` && to === lastDayOf(month)) {
    const before = previousMonth(month);
    return { from: `${before}-01`, to: lastDayOf(before) };
  }
  return { from: addDays(from, -daysBetween(from, to)), to: addDays(from, -1) };
}
/** Contoh: 1 Desember 2026. */
export const formatLongDay = (day: string) =>
  `${Number(day.slice(8))} ${formatMonth(day.slice(0, 7))}`;
export const formatPeriod = (from: string, to: string) =>
  from === to
    ? formatLongDay(from)
    : from.endsWith("-01") && to === lastDayOf(from.slice(0, 7))
      ? formatMonth(from.slice(0, 7))
      : `${formatLongDay(from)} – ${formatLongDay(to)}`;
/** Jam WIB HH:MM untuk isian formulir. */
export const toClock = (iso: string) => formatTime(iso).replace(".", ":");
