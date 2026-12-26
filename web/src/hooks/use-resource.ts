"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiRequest } from "@/services/api-client";

// Data terakhir tiap alamat, supaya halaman yang dibuka lagi langsung tampil.
const cache = new Map<string, unknown>();

export const clearResources = () => cache.clear();

type State<T> = { path: string; data?: T; error?: Error };

/**
 * Memuat data dari API dan memuat ulang saat alamatnya berubah.
 * Matikan `cached` untuk isian form yang harus memakai data terbaru.
 */
export function useResource<T>(path: string, cached = true) {
  const [state, setState] = useState<State<T>>({ path });
  const sequence = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    const next = await apiRequest<T>(path).then(
      (data) => ({ path, data }),
      (cause: Error) => ({
        path,
        error:
          cause instanceof ApiError
            ? cause
            : new Error("Tidak tersambung. Cek internet lalu coba lagi."),
      }),
    );
    // Jawaban lama yang datang terlambat tidak boleh menimpa data baru.
    if (current !== sequence.current) return;
    if ("data" in next) cache.set(path, next.data);
    setState(next);
  }, [path]);

  useEffect(() => {
    const reload = () => {
      if (!document.hidden) void refresh();
    };
    const first = window.setTimeout(reload, 0);
    document.addEventListener("visibilitychange", reload);
    return () => {
      window.clearTimeout(first);
      document.removeEventListener("visibilitychange", reload);
    };
  }, [refresh]);

  const isCurrent = state.path === path;
  return {
    data:
      isCurrent && (state.data || state.error)
        ? state.data
        : cached
          ? (cache.get(path) as T | undefined)
          : undefined,
    error: isCurrent ? state.error : undefined,
    refresh,
  };
}
