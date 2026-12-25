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

/** Tanggal WIB dengan bentuk YYYY-MM-DD. */
export const toDay = (date: Date) => dayFormatter.format(date);
export const formatTime = (iso: string) => timeFormatter.format(new Date(iso));
export const formatDateTime = (iso: string) =>
  dateTimeFormatter.format(new Date(iso));
