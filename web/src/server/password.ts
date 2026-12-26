import "server-only";
import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify<string, Buffer, number, Buffer>(scrypt);

/** Format yang sama dipakai scripts/buat-admin.mjs. */
export async function hashSecret(secret: string) {
  const salt = randomBytes(16);
  const key = await derive(secret, salt, 32);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

/** Tanpa hash tetap menghitung, supaya akun yang tidak ada tidak ketahuan. */
export async function verifySecret(secret: string, hash: string | undefined) {
  const [salt = "", key = ""] = (hash ?? "").split(":");
  const actual = await derive(secret, Buffer.from(salt, "hex"), 32);
  const expected = Buffer.from(key, "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

export const randomPin = () => String(randomInt(1_000_000)).padStart(6, "0");
