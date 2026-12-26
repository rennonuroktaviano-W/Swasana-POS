// Membuat akun admin atau mengganti password-nya. Password tidak pernah dicetak.
// Jalankan dari folder web: node scripts/buat-admin.mjs <nama>
import { randomBytes, scryptSync } from "node:crypto";
import postgres from "postgres";
import { askHidden } from "./tanya-rahasia.mjs";

const username = (process.argv[2] ?? "").toLowerCase();
if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
  console.error("Tulis nama admin setelah nama skrip, misalnya: owner");
  process.exit(1);
}
if (!process.env.DATABASE_URL) process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL;

const password = await askHidden(`Password baru untuk ${username} (minimal 10 karakter): `);
if (password.length < 10) {
  console.error("Password terlalu pendek.");
  process.exit(1);
}
if (password !== (await askHidden("Ulangi password: "))) {
  console.error("Password tidak sama.");
  process.exit(1);
}

// Format yang sama dibaca src/server/password.ts.
const salt = randomBytes(16);
const hash = `${salt.toString("hex")}:${scryptSync(password, salt, 32).toString("hex")}`;
const isLocal = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
const sql = postgres(url, { ssl: isLocal ? false : "require", prepare: false, max: 1 });
try {
  await sql`
    insert into admins (username, password_hash) values (${username}, ${hash})
    on conflict (username) do update set password_hash = excluded.password_hash,
      session_version = admins.session_version + 1`;
  console.log(`SELESAI. Masuk di /admin dengan nama ${username}.`);
} catch (error) {
  console.error(`Gagal menyimpan (${error.code ?? "tanpa kode"}).`);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 2 });
}
