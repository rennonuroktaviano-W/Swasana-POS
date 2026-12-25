"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Steam } from "@/components/shared/steam";

const steps = [
  {
    title: "Scan QR di mejamu",
    text: "Buka kamera HP dan arahkan ke QR. Tidak perlu pasang aplikasi.",
  },
  {
    title: "Pilih menu dan kirim",
    text: "Atur varian, jumlah, dan catatan. Pesanan langsung masuk ke kasir.",
  },
  {
    title: "Pantau sampai datang",
    text: "Lihat status pesananmu dari HP, lalu bayar di kasir atau lewat QRIS.",
  },
];

function ScanScreen() {
  return (
    <div className="grid h-full place-items-center bg-ink">
      <div className="relative size-40 overflow-hidden rounded-2xl border-4 border-white">
        <div className="absolute inset-4 grid grid-cols-6 gap-1">
          {Array.from({ length: 36 }, (_, index) => (
            <span
              key={index}
              className={(index * 7 + (index % 5)) % 3 ? "bg-white" : ""}
            />
          ))}
        </div>
        <motion.span
          animate={{ y: [0, 145, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 top-0 h-1.5 bg-brand shadow-[0_0_18px_4px_var(--color-brand)]"
        />
      </div>
    </div>
  );
}

function PickScreen() {
  return (
    <div className="flex h-full flex-col gap-3 bg-paper p-4 pt-12">
      <BrandLogo className="text-2xl" />
      {["nasi-magelangan", "dimsum", "americano"].map((image, index) => (
        <motion.div
          key={image}
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.15 + index * 0.14 }}
          className="flex items-center gap-3 rounded-2xl border-[1.5px] border-brand bg-card p-2"
        >
          <Image
            src={`/menu/${image}.jpg`}
            alt=""
            width={52}
            height={52}
            className="size-13 rounded-xl object-cover"
          />
          <span className="h-2.5 flex-1 rounded-full bg-line" />
          <span className="grid size-7 place-items-center rounded-full bg-brand text-white">
            +
          </span>
        </motion.div>
      ))}
      <motion.div
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.75, type: "spring" }}
        className="mt-auto rounded-full bg-brand py-3 text-center text-sm font-semibold text-white"
      >
        Kirim pesanan
      </motion.div>
    </div>
  );
}

function TrackScreen() {
  return (
    <div className="grid h-full content-center justify-items-center gap-5 bg-brand text-white">
      <Steam className="h-24 text-rose" />
      <motion.p
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 14 }}
        className="font-script text-3xl"
      >
        Siap diantar!
      </motion.p>
      <div className="h-2 w-40 overflow-hidden rounded-full bg-white/25">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.6 }}
          className="h-full origin-left bg-white"
        />
      </div>
    </div>
  );
}

const screens = [ScanScreen, PickScreen, TrackScreen];

export function HowToOrder() {
  const [active, setActive] = useState(0);
  const Screen = screens[active];

  useEffect(() => {
    const timer = window.setTimeout(
      () => setActive((active + 1) % steps.length),
      4500,
    );
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <section
      id="cara-pesan"
      className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-28 sm:px-10 lg:grid-cols-[1fr_20rem]"
    >
      <div>
        <h2 className="title-shadow font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-tight text-brand">
          Pesan tanpa
          <br />
          angkat badan
        </h2>
        <ol className="mt-10">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="border-t-2 border-dashed border-rose last:border-b-2"
            >
              <button
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
                className={`flex w-full gap-6 py-6 text-left transition-all duration-500 ${
                  active === index ? "pl-3" : "opacity-75 hover:opacity-100"
                }`}
              >
                <span className="font-display text-4xl text-brand">
                  {index + 1}
                </span>
                <span>
                  <span className="block text-xl font-semibold">
                    {step.title}
                  </span>
                  <span className="mt-1 block max-w-md text-muted">
                    {step.text}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div
        aria-hidden
        className="relative mx-auto h-[34rem] w-[17rem] rotate-3 overflow-hidden rounded-[2.8rem] border-[10px] border-ink bg-ink shadow-[14px_14px_0_var(--color-rose)] transition-transform duration-500 hover:rotate-0"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={active}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-30%", opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.7, 0, 0.2, 1] }}
            className="absolute inset-0"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
        <span className="absolute top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
      </div>
    </section>
  );
}
