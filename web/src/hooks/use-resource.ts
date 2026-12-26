"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/services/api-client";

type State<T> = { path: string; data?: T; error?: Error };

/** Memuat data dari API dan memuat ulang saat alamatnya berubah. */
export function useResource<T>(path: string) {
  const [state, setState] = useState<State<T>>({ path });
  const sequence = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    const next = await apiRequest<T>(path).then(
      (data) => ({ path, data }),
      (error: Error) => ({ path, error }),
    );
    // Jawaban lama yang datang terlambat tidak boleh menimpa data baru.
    if (current === sequence.current) setState(next);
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
    data: isCurrent ? state.data : undefined,
    error: isCurrent ? state.error : undefined,
    refresh,
  };
}
