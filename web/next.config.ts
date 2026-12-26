import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // HP di jaringan lokal boleh membuka server pengembangan.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // Tombol bawaan Next.js menutupi menu di pojok kiri bawah.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Aplikasi karyawan versi web, hasil `npm run build:tim`.
  rewrites: async () => [{ source: "/tim", destination: "/tim/index.html" }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
