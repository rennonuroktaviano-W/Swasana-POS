"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { menu } from "@/lib/menu";

/** Pita menu yang melaju lebih cepat dan miring mengikuti kecepatan scroll. */
export function Marquee() {
  const reduced = useReducedMotion();
  const offset = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    stiffness: 300,
    damping: 50,
  });
  const skewX = useTransform(velocity, [-2500, 2500], [14, -14]);
  const x = useTransform(offset, (value) => `${value}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const boost = 1 + Math.min(Math.abs(velocity.get()) / 350, 7);
    const moved = offset.get() - (Math.min(delta, 50) / 1000) * 1.1 * boost;
    offset.set(moved <= -50 ? moved + 50 : moved);
  });

  return (
    <div className="relative z-10 -mx-4 -rotate-1 overflow-hidden bg-brand py-5 text-white">
      <motion.div style={{ x, skewX }} className="flex w-max" aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {menu.map((entry, index) => (
              <span
                key={entry.id}
                className={`flex items-center px-5 text-3xl whitespace-nowrap ${
                  index % 2 ? "font-script" : "font-display"
                }`}
              >
                {entry.name}
                <span className="ml-10 size-2.5 rounded-full bg-rose" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
