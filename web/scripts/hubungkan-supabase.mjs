// Sekali pakai saat memasang: menanyakan password database, mengetes koneksi,
// lalu menyimpan rahasia ke .env.local dan Vercel. Nilainya tidak pernah dicetak.
// Jalankan dari folder web: node scripts/hubungkan-supabase.mjs <ref-proyek>
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import postgres from "postgres";

const ref = process.argv[2];
if (!/^[a-z]{20}$/.test(ref ?? "")) {
  console.error("Tulis ref proyek Supabase setelah nama skrip.");
  process.exit(1);
}
const hosts = ["aws-0", "aws-1"].map(
  (name) => `${name}-ap-southeast-1.pooler.supabase.com`,
);

/** Membaca password huruf demi huruf dan menampilkannya sebagai bintang. */
function askHidden(question) {
  const { stdin, stdout } = process;
  return new Promise((resolve) => {
    let answer = "";
    stdout.write(question);
    stdin.setRawMode?.(true);
    stdin.setEncoding("utf8");
    stdin.on("data", function read(chunk) {
      // Penanda tempel dari terminal bukan bagian dari password.
      for (const char of chunk.replace(/\x1b\[20[01]~/g, "")) {
        if (char === "\u0003") process.exit(1);
        if (char === "\r" || char === "\n") {
          stdin.off("data", read);
          stdin.setRawMode?.(false);
          stdin.pause();
          stdout.write("\n");
          resolve(answer.trim());
          return;
        }
        if (char === "\b" || char === "\x7f") {
          if (answer) stdout.write("\b \b");
          answer = answer.slice(0, -1);
        } else if (char >= " ") {
          answer += char;
          stdout.write("*");
        }
      }
    });
  });
}

async function findUrl(password) {
  let reason = "";
  for (const host of hosts) {
    const url = `postgresql://postgres.${ref}:${encodeURIComponent(password)}@${host}:6543/postgres`;
    const sql = postgres(url, { ssl: "require", prepare: false, max: 1, connect_timeout: 10 });
    try {
      await sql`select count(*) from orders`;
      return url;
    } catch (error) {
      if (/password/i.test(error.message)) reason = "Password database salah.";
      else reason ||= `Tidak bisa tersambung (${error.code ?? "tanpa kode"}).`;
    } finally {
      await sql.end({ timeout: 2 });
    }
  }
  console.error(reason);
  process.exit(1);
}

const password = await askHidden("Ketik password database Supabase, lalu Enter: ");
if (!password) {
  console.error("Password kosong.");
  process.exit(1);
}
const url = await findUrl(password);
console.log("Koneksi database berhasil.");

const file = ".env.local";
const lines = (existsSync(file) ? readFileSync(file, "utf8") : "")
  .split(/\r?\n/)
  .filter((line) => line && !line.startsWith("DATABASE_URL="));
lines.push(`DATABASE_URL=${url}`);
writeFileSync(file, `${lines.join("\n")}\n`);
console.log("Tersimpan di .env.local.");

const values = Object.fromEntries(
  lines.map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
);
for (const name of ["DATABASE_URL", "POS_PIN", "SESSION_SECRET"]) {
  const result = spawnSync(
    `vercel env add ${name} production --sensitive --force --yes`,
    { input: values[name] ?? "", shell: true, encoding: "utf8" },
  );
  if (!values[name] || result.status !== 0) {
    console.error(`${name} gagal disimpan ke Vercel.`);
    process.exit(1);
  }
  console.log(`${name} tersimpan di Vercel.`);
}
console.log("SELESAI. Kembali ke chat dan kabari Claude.");
