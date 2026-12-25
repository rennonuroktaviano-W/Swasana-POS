"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/lib/site-config";

const hourFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: siteConfig.timeZone,
  hour: "2-digit",
  hourCycle: "h23",
});

const subscribe = (notify: () => void) => {
  const timer = window.setInterval(notify, 30_000);
  return () => window.clearInterval(timer);
};

const isOpenNow = () => {
  const hour = Number(hourFormatter.format(new Date()));
  return hour >= siteConfig.hours.open && hour < siteConfig.hours.close;
};

/** null saat halaman masih dirender di server. */
export const useOpenStatus = (): boolean | null =>
  useSyncExternalStore(subscribe, isOpenNow, () => null);
