// Vercel mengisi alamat produksinya sendiri tanpa https://.
const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;

export const env = {
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
};
