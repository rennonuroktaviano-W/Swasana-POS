"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { AdminProvider, useAdmin } from "@/components/admin/admin-context";

const pages = [
  { href: "/admin", label: "Omzet" },
  { href: "/admin/keuangan", label: "Keuangan" },
  { href: "/admin/absensi", label: "Absensi" },
  { href: "/admin/jadwal", label: "Jadwal" },
  { href: "/admin/cuti", label: "Cuti & izin" },
  { href: "/admin/gaji", label: "Gaji" },
  { href: "/admin/karyawan", label: "Karyawan" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
];

function Navigation() {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);

  // Di HP menunya digeser, jadi menu yang aktif dibawa ke tampilan.
  useEffect(() => {
    nav.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [path]);

  return (
    <nav
      ref={nav}
      aria-label="Menu admin"
      className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:grid lg:px-0"
    >
      {pages.map(({ href, label }) => {
        const isActive = path === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors lg:min-h-12 lg:text-base ${
              isActive ? "text-brand" : "text-white hover:bg-brand-deep"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="admin-nav"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute inset-0 rounded-full bg-paper"
              />
            )}
            <span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Logout() {
  const { send, busy, expired } = useAdmin();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (await send("/api/admin/login", "DELETE")) expired();
      }}
      className="min-h-11 px-4 text-left text-sm font-semibold text-rose hover:text-white"
    >
      Keluar
    </button>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
        <header className="sticky top-0 z-20 bg-brand px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 lg:flex lg:h-dvh lg:flex-col lg:gap-8 lg:px-4 lg:py-8">
          <div className="mb-2 flex items-center justify-between lg:mb-0 lg:px-4">
            <Link href="/admin" className="font-script text-3xl text-white lg:text-4xl">
              Swasana
            </Link>
            <span className="lg:hidden">
              <Logout />
            </span>
          </div>
          <Navigation />
          <div className="mt-auto hidden gap-1 lg:grid">
            <a
              href="/pos"
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center px-4 text-sm font-semibold text-rose hover:text-white"
            >
              Buka kasir
            </a>
            <Logout />
          </div>
        </header>
        <main className="min-w-0 px-4 py-6 pb-[max(2rem,env(safe-area-inset-bottom))] md:px-8 md:py-9">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </AdminProvider>
  );
}
