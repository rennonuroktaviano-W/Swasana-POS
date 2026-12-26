import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { safeEqual, sign } from "@/server/auth";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import { asRecord, asText } from "@/server/input";
import { checkLoginLimit, recordLoginFailure } from "@/server/login-limit";
import { hashSecret, randomPin, verifySecret } from "@/server/password";

export const ADMIN_COOKIE = "swasana_admin";
export const ADMIN_SECONDS = 12 * 60 * 60;
const EMPLOYEE_SECONDS = 30 * 24 * 60 * 60;

type Account = { id: string; version: number };
type Kind = "admin" | "karyawan";

const tokenSignature = (kind: Kind, id: string, expires: string, version: number) =>
  sign(`${kind}:${id}:${expires}:${version}`);

function createToken(kind: Kind, { id, version }: Account, seconds: number) {
  const expires = String(Date.now() + seconds * 1000);
  return `${id}.${expires}.${tokenSignature(kind, id, expires, version)}`;
}

/** Akun diperiksa ke database setiap kali, jadi pencabutan akses langsung berlaku. */
async function readToken(kind: Kind, token: string) {
  const [id = "", expires = "", signature = ""] = token.split(".");
  if (!/^[0-9a-f-]{36}$/.test(id) || !(Number(expires) > Date.now())) return null;
  const sql = database();
  const [account] =
    kind === "admin"
      ? await sql<Account[]>`
          select id, session_version as version from admins where id = ${id}`
      : await sql<Account[]>`
          select id, session_version as version from employees
          where id = ${id} and active`;
  if (!account) return null;
  return safeEqual(signature, tokenSignature(kind, id, expires, account.version))
    ? account.id
    : null;
}

/* ---------- Admin ---------- */

export async function loginAdmin(input: unknown) {
  const body = asRecord(input);
  await checkLoginLimit("admin");
  const [admin] = await database()`
    select id, session_version as version, password_hash from admins
    where username = ${asText(body.username, 40).toLowerCase()}`;
  const password = typeof body.password === "string" ? body.password : "";
  if (!(await verifySecret(password.slice(0, 200), admin?.password_hash))) {
    await recordLoginFailure("admin");
    throw new RequestError("Nama atau password salah.", 401);
  }
  return createToken("admin", admin as unknown as Account, ADMIN_SECONDS);
}

export async function getAdminId() {
  await connection();
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return token ? readToken("admin", token) : null;
}

export async function requireAdmin() {
  const id = await getAdminId();
  if (!id) throw new RequestError("Sesi admin berakhir. Masuk lagi.", 401);
  return id;
}

/* ---------- Karyawan ---------- */

export async function loginEmployee(input: unknown) {
  const body = asRecord(input);
  const code = asText(body.code, 12).toUpperCase();
  const scope = `karyawan:${code}`;
  await checkLoginLimit(scope, 15);
  const [employee] = await database()`
    select id, session_version as version, pin_hash from employees
    where code = ${code} and active`;
  if (!(await verifySecret(asText(body.pin, 6), employee?.pin_hash))) {
    await recordLoginFailure(scope);
    throw new RequestError("Kode karyawan atau PIN salah.", 401);
  }
  return createToken("karyawan", employee as unknown as Account, EMPLOYEE_SECONDS);
}

export async function requireEmployee(request: Request) {
  const token = /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "");
  const id = token && (await readToken("karyawan", token[1]));
  if (!id) throw new RequestError("Sesi berakhir. Masuk lagi.", 401);
  return id;
}

/** Karyawan mengganti PIN. Perangkat lain keluar, perangkat ini mendapat token baru. */
export async function changePin(id: string, input: unknown) {
  const body = asRecord(input);
  const next = asText(body.newPin, 7);
  if (!/^\d{6}$/.test(next)) throw new RequestError("PIN baru harus 6 angka.");
  if (/^(\d)\1{5}$/.test(next) || "01234567890 09876543210".includes(next)) {
    throw new RequestError("PIN terlalu mudah ditebak.");
  }
  const scope = `ganti-pin:${id}`;
  await checkLoginLimit(scope, 15);
  const sql = database();
  const [current] = await sql`select pin_hash from employees where id = ${id}`;
  if (!(await verifySecret(asText(body.pin, 6), current?.pin_hash))) {
    await recordLoginFailure(scope);
    throw new RequestError("PIN lama salah.");
  }
  const [account] = await sql<Account[]>`
    update employees
    set pin_hash = ${await hashSecret(next)}, session_version = session_version + 1
    where id = ${id}
    returning id, session_version as version`;
  return { token: createToken("karyawan", account, EMPLOYEE_SECONDS) };
}

/** PIN baru dari admin. Hanya terlihat sekali karena yang disimpan hash-nya. */
export async function resetPin(id: string) {
  const pin = randomPin();
  const [row] = await database()`
    update employees
    set pin_hash = ${await hashSecret(pin)}, session_version = session_version + 1
    where id = ${id}
    returning code`;
  if (!row) throw new RequestError("Karyawan tidak ditemukan.", 404);
  return { code: row.code as string, pin };
}
