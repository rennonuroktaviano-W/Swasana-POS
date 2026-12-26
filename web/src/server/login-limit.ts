import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";

const MAX_FAILURES = 10;

/**
 * Dicatat di database karena Vercel menjalankan beberapa server sekaligus.
 * Karyawan ditahan lebih lama karena PIN-nya hanya 6 angka.
 */
export async function checkLoginLimit(scope = "kasir", minutes = 1) {
  const [{ total }] = await database()`
    select count(*)::int as total from login_failures
    where scope = ${scope}
      and failed_at > now() - make_interval(mins => ${minutes})`;
  if (total >= MAX_FAILURES) {
    throw new RequestError(
      `Terlalu banyak percobaan. Tunggu ${minutes === 1 ? "satu" : minutes} menit.`,
      429,
    );
  }
}

export async function recordLoginFailure(scope = "kasir") {
  const sql = database();
  await sql`insert into login_failures (scope) values (${scope})`;
  await sql`delete from login_failures where failed_at < now() - interval '1 day'`;
}
