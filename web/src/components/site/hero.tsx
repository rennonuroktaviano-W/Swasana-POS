"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Steam } from "@/components/shared/steam";
import { featuredMenu, lowestPrice } from "@/lib/menu";
import { formatRupiah } from "@/utils/format-currency";

const ease = [0.2, 0.9, 0.25, 1] as const;

function Letters({
  text,
  delay,
  className = "",
}: {
  text: string;
  delay: number;
  className?: string;
}) {
  return (
    <span className={`inline-block whitespace-nowrap ${className}`} aria-hidden>
      {Array.from(text).map((letter, index) => (
        <motion.span
          key={index}
          className="inline-block"
          initial={{ y: "0.9em", rotate: 14, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: delay + index * 0.035, ease }}
        >
          {letter}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero() {
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spring = { stiffness: 90, damping: 16 };
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-13, 13]), spring);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [10, -10]), spring);
  const floatX = useSpring(useTransform(pointerX, [-1, 1], [26, -26]), spring);
  const floatY = useSpring(useTransform(pointerY, [-1, 1], [18, -18]), spring);

  useEffect(() => {
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % featuredMenu.length),
      4200,
    );
    return () => window.clearInterval(timer);
  }, []);

  const current = featuredMenu[active];
  const next = featuredMenu[(active + 1) % featuredMenu.length];

  return (
    <section
      ref={section}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        pointerX.set(((event.clientX - box.left) / box.width) * 2 - 1);
        pointerY.set(((event.clientY - box.top) / box.height) * 2 - 1);
      }}
      className="relative overflow-hidden"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pt-12 pb-32 sm:px-10 lg:min-h-[calc(100dvh-4.6rem)] lg:grid-cols-[1.1fr_1fr] lg:pt-10 lg:pb-32">
        <div className="relative z-10">
          <h1
            aria-label="Temukan Suasana di Setiap Sajian."
            className="title-shadow font-display text-[clamp(3rem,7.4vw,6.6rem)] leading-[1.02] tracking-tight text-brand"
          >
            <Letters text="Temukan" delay={0.05} />
            <br />
            <Letters
              text="Suasana"
              delay={0.3}
              className="font-script font-normal tracking-normal [text-shadow:none]"
            />{" "}
            <Letters text="di" delay={0.55} />
            <br />
            <Letters text="Setiap" delay={0.6} />
            <br />
            <Letters text="Sajian." delay={0.8} />
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.95, ease }}
          >
            <p className="mt-7 max-w-md text-base leading-relaxed text-muted sm:text-lg">
              Nikmati makanan dan minuman favorit dengan suasana hangat ala
              Warkop Swasana. Duduk, scan QR di meja, pesananmu langsung masuk.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <a
                href="#menu"
                className="rounded-full bg-brand px-8 py-4 font-semibold text-white shadow-pop transition hover:-translate-y-1 hover:bg-brand-deep hover:shadow-[7px_7px_0_var(--color-rose)] active:translate-y-0"
              >
                Lihat menu
              </a>
              <a
                href="#cara-pesan"
                className="border-b-2 border-rose pb-1 font-semibold text-brand transition-colors hover:border-brand"
              >
                Cara pesan dari meja
              </a>
            </div>
          </motion.div>
        </div>

        <motion.div
          style={{ y: drift }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.35, ease }}
          className="relative mx-auto w-full max-w-[25rem] perspective-[1100px]"
        >
          <Steam className="absolute -top-24 left-1/2 z-10 h-36 -translate-x-1/2 text-brand/45" />
          <motion.div
            style={{ rotateX, rotateY }}
            className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2.5rem] border-[10px] border-card bg-card shadow-2xl shadow-brand/25"
          >
            <AnimatePresence>
              <motion.div
                key={current.id}
                initial={{ clipPath: "circle(0% at 50% 100%)" }}
                animate={{ clipPath: "circle(140% at 50% 100%)" }}
                exit={{ opacity: 0.99 }}
                transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
                className="absolute inset-0 bg-card"
              >
                <Image
                  src={current.image}
                  alt={current.name}
                  fill
                  priority={active === 0}
                  sizes="(min-width: 1024px) 400px, 90vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <motion.div
            style={{ x: floatX, y: floatY }}
            className="absolute -bottom-10 -left-4 z-10 w-36 rotate-[-7deg] overflow-hidden rounded-3xl border-8 border-card bg-card shadow-xl sm:-left-20 sm:w-44"
          >
            <div className="relative aspect-square">
              <Image
                src={next.image}
                alt=""
                fill
                sizes="176px"
                className="object-cover"
              />
            </div>
          </motion.div>

          <div className="absolute -top-3 right-0 z-10 grid size-28 place-items-center rounded-full bg-brand text-white ring-6 ring-paper sm:-right-8">
            <svg viewBox="0 0 100 100" className="spin-slow size-full" aria-hidden>
              <defs>
                <path
                  id="stamp"
                  d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"
                />
              </defs>
              <text className="fill-current font-display text-[11.5px]">
                <textPath href="#stamp" textLength="222">
                  HANGAT BERSAMA • HANGAT BERSAMA •
                </textPath>
              </text>
            </svg>
            <span className="absolute font-script text-3xl">S</span>
          </div>

          <div
            aria-live="off"
            className="absolute -bottom-14 right-0 z-10 rounded-2xl border-[1.5px] border-brand bg-card px-5 py-3 text-right"
          >
            <motion.div
              key={current.id}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <p className="font-script text-xl text-brand">{current.name}</p>
              <p className="text-sm font-semibold">
                {current.variants.length > 1 && "Mulai "}
                {formatRupiah(lowestPrice(current))}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
