"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EVENT = "swasana-storage";
const MAX_IDS = 10;

function read(name: string) {
  try {
    return localStorage.getItem(name) ?? "[]";
  } catch {
    return "[]";
  }
}

/** Daftar kode pesanan yang diingat HP pelanggan setelah halaman dimuat ulang. */
export function useStoredIds(name: string) {
  const subscribe = useCallback((notify: () => void) => {
    window.addEventListener("storage", notify);
    window.addEventListener(EVENT, notify);
    return () => {
      window.removeEventListener("storage", notify);
      window.removeEventListener(EVENT, notify);
    };
  }, []);
  const raw = useSyncExternalStore(
    subscribe,
    () => read(name),
    () => "[]",
  );
  const ids = useMemo<string[]>(() => {
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }, [raw]);

  const save = (next: string[]) => {
    try {
      localStorage.setItem(name, JSON.stringify(next.slice(0, MAX_IDS)));
      window.dispatchEvent(new Event(EVENT));
    } catch {
      // Mode privat bisa menolak penyimpanan, pesanan tetap terkirim ke kasir.
    }
  };

  return { ids, prepend: (id: string) => save([id, ...ids]) };
}
