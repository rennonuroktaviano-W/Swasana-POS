"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useOpenStatus } from "@/hooks/use-open-status";
import { siteConfig } from "@/lib/site-config";

export function Visit() {
  const open = useOpenStatus();

  return (
    <footer id="kunjungi" className="overflow-hidden px-3 pb-3 sm:px-5 sm:pb-5">
      <motion.div
        initial={{ y: 120, rotate: 2 }}
        whileInView={{ y: 0, rotate: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.9, ease: [0.2, 0.9, 0.25, 1] }}
        className="rounded-[2.5rem] border-2 border-brand bg-card px-6 pt-16 pb-8 sm:px-14"
      >
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <h2 className="title-shadow font-display text-[clamp(2.4rem,6.5vw,5.6rem)] leading-[1.04] text-brand">
            Kursinya
            <br />
            sudah{" "}
            <span className="font-script font-normal [text-shadow:none]">
              hangat.
            </span>
          </h2>
          <dl className="grid content-end gap-7">
            <div>
              <dt className="text-sm text-muted">Jam buka</dt>
              <dd className="flex flex-wrap items-center gap-3 text-2xl font-semibold">
                {siteConfig.hours.label}
                {open !== null && (
                  <span
                    className={`rounded-full px-3 py-1 text-sm ${
                      open ? "bg-brand text-white" : "bg-line text-ink"
                    }`}
                  >
                    {open ? "Sedang buka" : "Sedang tutup"}
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Instagram</dt>
              <dd>
                <a
                  href={siteConfig.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-2xl font-semibold text-brand underline decoration-rose decoration-4 underline-offset-6 hover:decoration-brand"
                >
                  {siteConfig.instagram.handle}
                </a>
              </dd>
            </div>
          </dl>
        </div>
        <div className="mt-16 flex items-end justify-between gap-6 border-t-2 border-dashed border-rose pt-6">
          <BrandLogo className="text-3xl" />
          <Link
            href="/pos"
            className="text-sm font-medium text-muted hover:text-brand"
          >
            Masuk kasir
          </Link>
        </div>
      </motion.div>
    </footer>
  );
}
