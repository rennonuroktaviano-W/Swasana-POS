"use client";

import { useState } from "react";

export type Bar = { key: string; label: string; value: number; detail: string };

type BarChartProps = {
  label: string;
  bars: Bar[];
  format: (value: number) => string;
};

/** Batas sumbu yang bulat, misalnya 740.000 menjadi 1.000.000. */
function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 6, 8, 10].map((n) => n * step).find((n) => n >= value) ?? value;
}

export function BarChart({ label, bars, format }: BarChartProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const max = niceMax(Math.max(...bars.map((bar) => bar.value), 0));
  const active = bars.find((bar) => bar.key === activeKey);
  const every = Math.ceil(bars.length / 7);

  return (
    <figure aria-label={label}>
      <figcaption className="flex min-h-12 flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-semibold">{label}</span>
        <span className="text-sm text-muted" aria-live="polite">
          {active ? `${active.label}: ${active.detail}` : "Sentuh batang untuk rincian"}
        </span>
      </figcaption>
      <div className="grid grid-cols-[auto_1fr] gap-x-2">
        <div
          aria-hidden
          className="flex h-48 flex-col justify-between text-right text-xs leading-0 text-muted tabular-nums"
        >
          {[max, max / 2, 0].map((tick) => (
            <span key={tick}>{format(tick)}</span>
          ))}
        </div>
        <div
          onPointerLeave={() => setActiveKey(null)}
          className="relative flex h-48 items-stretch border-b-[1.5px] border-ink/40 bg-[linear-gradient(var(--color-line)_1px,transparent_1px)] bg-[length:100%_50%]"
        >
          {bars.map((bar) => (
            <button
              key={bar.key}
              type="button"
              aria-label={`${bar.label}, ${bar.detail}`}
              onPointerEnter={() => setActiveKey(bar.key)}
              onFocus={() => setActiveKey(bar.key)}
              onClick={() => setActiveKey(bar.key)}
              className="flex min-w-0 flex-1 items-end justify-center px-px"
            >
              <span
                style={{ height: `${(bar.value / max) * 100}%` }}
                className={`w-full max-w-9 origin-bottom rounded-t transition duration-500 starting:scale-y-0 ${
                  activeKey && activeKey !== bar.key ? "bg-brand/45" : "bg-brand"
                }`}
              />
            </button>
          ))}
        </div>
        <span />
        <div aria-hidden className="flex pt-1.5 text-xs text-muted">
          {bars.map((bar, index) => (
            <span key={bar.key} className="relative h-4 min-w-0 flex-1">
              {index % every === 0 && (
                <span
                  className={`absolute whitespace-nowrap ${
                    index === 0 && bars.length > 7 ? "left-0" : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  {bar.label}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
