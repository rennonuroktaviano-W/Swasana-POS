"use client";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";

const story =
  "Warkop Swasana hadir sebagai tempat santai untuk mengisi perut, mengerjakan tugas, berkumpul bersama teman, atau sekadar menikmati waktu sendiri. Suasananya hangat, menunya beragam, harganya bersahabat.";
const words = story.split(" ");

function Word({
  text,
  index,
  progress,
}: {
  text: string;
  index: number;
  progress: MotionValue<number>;
}) {
  const start = index / words.length;
  const opacity = useTransform(
    progress,
    [start, start + 2 / words.length],
    [0.16, 1],
  );
  return (
    <motion.span style={{ opacity }} className="motion-reduce:opacity-100!">
      {text}{" "}
    </motion.span>
  );
}

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const progress = useTransform(scrollYProgress, [0.05, 0.85], [0, 1]);

  return (
    <section
      id="cerita"
      ref={ref}
      className="relative h-[220vh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 grid min-h-dvh content-center px-5 py-24 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-script text-4xl text-brand sm:text-5xl">
            Lebih dari sekadar tempat makan dan minum
          </h2>
          <p className="mt-8 text-[clamp(1.6rem,3.9vw,3.4rem)] leading-[1.28] font-semibold tracking-tight">
            {words.map((word, index) => (
              <Word key={index} text={word} index={index} progress={progress} />
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
