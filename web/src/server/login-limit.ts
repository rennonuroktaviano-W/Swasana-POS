import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";

const MAX_FAILURES = 10;

/** Dicatat di database karena Vercel menjalankan beberapa server sekaligus. */
export async function checkLoginLimit() {
  const [{ total }] = await database()`
    select count(*)::int as total from login_failures
    where failed_at > now() - interval '1 minute'`;
  if (total >= MAX_FAILURES) {
    throw new RequestError("Terlalu banyak percobaan. Tunggu satu menit.", 429);
  }
}

export async function recordLoginFailure() {
  const sql = database();
  await sql`insert into login_failures default values`;
  await sql`delete from login_failures where failed_at < now() - interval '1 day'`;
}
