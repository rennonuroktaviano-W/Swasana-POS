"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { featuredMenu, lowestPrice } from "@/lib/menu";
import { formatRupiah } from "@/utils/format-currency";

/** Scroll ke bawah menggeser deretan menu ke samping. */
export function MenuGallery() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setDistance(
        Math.max(
          element.scrollWidth - document.documentElement.clientWidth,
          0,
        ),
      ),
    );
    observer.observe(element);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="menu"
      ref={section}
      style={{ height: `calc(100dvh + ${distance}px)` }}
      className="relative bg-brand text-white motion-reduce:h-auto!"
    >
      <div className="sticky top-0 flex h-dvh flex-col justify-center gap-8 overflow-hidden pt-18 motion-reduce:h-auto motion-reduce:overflow-x-auto motion-reduce:py-20">
        <div className="px-5 sm:px-10">
          <h2 className="font-display text-[clamp(2.4rem,6vw,5rem)] leading-none">
            Menu{" "}
            <span className="font-script font-normal text-rose">Unggulan</span>
          </h2>
        </div>
        <motion.div
          ref={track}
          style={{ x }}
          className="flex w-max gap-6 px-5 motion-reduce:transform-none! sm:px-10"
        >
          {featuredMenu.map((entry, index) => (
            <motion.article
              key={entry.id}
              whileHover={{ y: -14, rotate: index % 2 ? 1.5 : -1.5 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="group w-[min(72vw,19rem)] overflow-hidden rounded-t-[10rem] rounded-b-3xl bg-card p-3 text-ink"
            >
              <div className="relative aspect-[4/5] max-h-[42dvh] w-full overflow-hidden rounded-t-[9.3rem] rounded-b-2xl">
                <Image
                  src={entry.image}
                  alt={entry.name}
                  fill
                  loading="eager"
                  sizes="304px"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="px-3 pt-4 pb-3">
                <h3 className="text-lg leading-snug font-semibold">
                  {entry.name}
                </h3>
                <p className="mt-1 font-display text-xl text-brand">
                  {entry.variants.length > 1 && (
                    <span className="font-sans text-sm font-medium">Mulai </span>
                  )}
                  {formatRupiah(lowestPrice(entry))}
                </p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
