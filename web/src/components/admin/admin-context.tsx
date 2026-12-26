"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Toast, type ToastMessage } from "@/components/pos/toast";
import { clearResources } from "@/hooks/use-resource";
import { ApiError, apiRequest } from "@/services/api-client";

type Send = <T = unknown>(
  path: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  body?: unknown,
  /** Pesan singkat setelah berhasil. */
  success?: string,
) => Promise<T | null>;

type AdminContextValue = {
  send: Send;
  busy: boolean;
  expired: () => void;
  notify: (text: string) => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error("useAdmin harus dipakai di dalam AdminProvider.");
  return value;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pending, setPending] = useState(0);
  const timer = useRef(0);

  const notify = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    setToast({ text, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), 3500);
  }, []);
  // Halaman dirender ulang di server, yang lalu menampilkan form masuk.
  const expired = useCallback(() => {
    clearResources();
    router.refresh();
  }, [router]);

  const send = useCallback<Send>(
    async (path, method, body, success) => {
      setPending((count) => count + 1);
      try {
        const data = await apiRequest(path, { method, body });
        // Perubahan bisa memengaruhi halaman lain, misalnya jadwal dan gaji.
        clearResources();
        if (success) notify(success);
        return data as never;
      } catch (cause) {
        notify(
          cause instanceof ApiError
            ? cause.message
            : "Tidak tersambung. Cek internet lalu coba lagi.",
        );
        if (cause instanceof ApiError && cause.status === 401) expired();
        return null;
      } finally {
        setPending((count) => count - 1);
      }
    },
    [notify, expired],
  );

  const value = useMemo(
    () => ({ send, busy: pending > 0, expired, notify }),
    [send, pending, expired, notify],
  );
  return (
    <AdminContext value={value}>
      {children}
      <Toast message={toast} />
    </AdminContext>
  );
}
