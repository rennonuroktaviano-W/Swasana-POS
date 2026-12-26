import "server-only";
import postgres from "postgres";

const globalStore = globalThis as { swasanaSql?: postgres.Sql };

export function database() {
  if (globalStore.swasanaSql) return globalStore.swasanaSql;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diatur.");
  const isLocal = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);

  globalStore.swasanaSql = postgres(url, {
    ssl: isLocal ? false : "require",
    // Transaction pooler Supabase tidak mendukung prepared statement.
    prepare: false,
    max: 5,
    // Pooler macet jika beberapa query ditumpuk di satu koneksi.
    max_pipeline: 1,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return globalStore.swasanaSql;
}
