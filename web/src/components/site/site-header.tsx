"use client";

import Link from "next/link";
import { motion, useScroll, useSpring } from "motion/react";
import { BrandLogo } from "@/components/shared/brand-logo";

const links = [
  { href: "#cerita", label: "Cerita" },
  { href: "#menu", label: "Menu" },
  { href: "#cara-pesan", label: "Cara pesan" },
  { href: "#kunjungi", label: "Kunjungi" },
];

export function SiteHeader() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  return (
    <header className="sticky top-0 z-40 border-b border-brand/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-10">
        <Link href="/" aria-label="Warkop Swasana, ke halaman awal">
          <BrandLogo className="text-3xl" />
        </Link>
        <nav aria-label="Navigasi utama" className="flex gap-7">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative hidden py-2 text-sm font-medium hover:text-brand sm:block"
            >
              {link.label}
              <span className="absolute inset-x-0 bottom-1 h-0.5 origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
          <a
            href="#menu"
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white shadow-pop sm:hidden"
          >
            Menu
          </a>
        </nav>
      </div>
      <motion.div
        style={{ scaleX: progress }}
        className="h-0.5 origin-left bg-brand"
      />
    </header>
  );
}
