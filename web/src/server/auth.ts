import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { siteConfig } from "@/lib/site-config";
import { RequestError } from "@/server/http";

export const SESSION_COOKIE = "swasana_pos";
export const SESSION_SECONDS = 12 * 60 * 60;

function requiredEnv(name: "POS_PIN" | "SESSION_SECRET", minLength: number) {
  const value = process.env[name] ?? "";
  if (value.length < minLength) {
    throw new Error(`${name} belum diatur atau terlalu pendek.`);
  }
  return value;
}

export const sign = (text: string) =>
  createHmac("sha256", requiredEnv("SESSION_SECRET", 32))
    .update(text)
    .digest("hex");

export function safeEqual(a: string, b: string) {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export const isPinValid = (pin: string) =>
  safeEqual(pin, requiredEnv("POS_PIN", 6));

/** PIN ikut ditandatangani supaya mengganti PIN mengakhiri semua sesi lama. */
const sessionSignature = (expires: string) =>
  sign(`sesi:${expires}:${requiredEnv("POS_PIN", 6)}`);

export function createSession() {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sessionSignature(expires)}`;
}

export async function isCashier() {
  await connection();
  const [expires = "", signature = ""] = (
    (await cookies()).get(SESSION_COOKIE)?.value ?? ""
  ).split(".");
  return (
    Number(expires) > Date.now() &&
    safeEqual(signature, sessionSignature(expires))
  );
}

export async function requireCashier() {
  if (!(await isCashier())) {
    throw new RequestError("Sesi kasir berakhir. Masuk lagi.", 401);
  }
}

/** Kunci di QR meja, supaya nomor meja tidak bisa ditebak dari alamat. */
export const tableKey = (table: number) => sign(`meja:${table}`).slice(0, 20);

export const isTableValid = (table: number, key: string) =>
  Number.isInteger(table) &&
  table >= 1 &&
  table <= siteConfig.tableCount &&
  safeEqual(key, tableKey(table));
