import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // HP di jaringan lokal boleh membuka server pengembangan.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // Tombol bawaan Next.js menutupi menu di pojok kiri bawah.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
