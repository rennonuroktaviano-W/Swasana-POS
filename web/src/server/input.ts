import "server-only";
import { RequestError } from "@/server/http";
import { daysBetween } from "@/utils/date";

export const asRecord = (value: unknown) =>
  (value && typeof value === "object" ? value : {}) as Record<string, unknown>;

export const asText = (value: unknown, maxLength: number) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

export function requireText(value: unknown, maxLength: number, label: string) {
  const text = asText(value, maxLength);
  if (!text) throw new RequestError(`${label} wajib diisi.`);
  return text;
}

export function requireInt(
  value: unknown,
  min: number,
  max: number,
  label: string,
) {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new RequestError(`${label} harus berupa angka bulat.`);
  }
  if (value < min || value > max) {
    throw new RequestError(`${label} harus antara ${min} dan ${max}.`);
  }
  return value;
}

export function requireId(value: unknown, message = "Kode tidak valid.") {
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value)
  ) {
    throw new RequestError(message);
  }
  return value;
}

export function requireDay(value: unknown, label = "Tanggal") {
  if (typeof value === "string" && /^20\d{2}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00Z`);
    // Menolak tanggal seperti 31 Februari.
    if (!Number.isNaN(+date) && date.toISOString().startsWith(value)) {
      return value;
    }
  }
  throw new RequestError(`${label} tidak valid.`);
}

/** Rentang tanggal laporan, paling lama satu tahun. */
export function requireRange(fromInput: unknown, toInput: unknown) {
  const from = requireDay(fromInput);
  const to = requireDay(toInput);
  const length = daysBetween(from, to);
  if (length < 1 || length > 366) {
    throw new RequestError("Rentang tanggal tidak valid.");
  }
  return { from, to, length };
}

export function requireMonth(value: unknown) {
  if (typeof value !== "string" || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new RequestError("Bulan tidak valid.");
  }
  return value;
}

export function requireClock(value: unknown, label: string) {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new RequestError(`${label} tidak valid.`);
  }
  return value;
}

export function requireOneOf<T extends string>(
  value: unknown,
  options: readonly T[],
  label: string,
) {
  const found = options.find((option) => option === value);
  if (!found) throw new RequestError(`${label} tidak valid.`);
  return found;
}
