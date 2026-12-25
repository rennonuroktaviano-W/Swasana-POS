"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Memuat ulang data berkala, berhenti sementara saat tab tidak terlihat. */
export function usePolling<T>(
  load: () => Promise<T>,
  onData: (data: T) => void,
  intervalMs: number,
) {
  const [error, setError] = useState<Error | null>(null);
  const latest = useRef({ load, onData });
  const sequence = useRef(0);

  useEffect(() => {
    latest.current = { load, onData };
  });

  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    try {
      const data = await latest.current.load();
      // Jawaban lama yang datang terlambat tidak boleh menimpa data baru.
      if (current !== sequence.current) return;
      setError(null);
      latest.current.onData(data);
    } catch (cause) {
      if (current !== sequence.current) return;
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    }
  }, []);

  useEffect(() => {
    const tick = () => {
      if (!document.hidden) void refresh();
    };
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh, intervalMs]);

  return { refresh, error };
}
