"use client";

import { useEffect } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { ApiError } from "@/services/api-client";

export const inputClass =
  "h-12 w-full min-w-0 rounded-xl border-[1.5px] border-line bg-white px-3.5 text-base text-ink focus:border-brand disabled:opacity-50";

export function PageTitle({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="font-display text-3xl text-brand md:text-4xl">{title}</h1>
      {children && <div className="flex flex-wrap items-end gap-2">{children}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid content-start gap-1.5 text-sm font-medium">
      {label}
      {children}
      {hint && <span className="font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function RupiahInput({
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <input
      {...props}
      inputMode="numeric"
      value={value.toLocaleString("id-ID")}
      onChange={(event) =>
        onChange(Number(event.target.value.replace(/\D/g, "").slice(0, 9)))
      }
      className={inputClass}
    />
  );
}

const tones = {
  brand: "bg-brand text-white",
  rose: "bg-rose text-brand-deep",
  calm: "bg-line text-ink",
};

export function Badge({
  tone,
  children,
}: {
  tone: keyof typeof tones;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Teks saat data masih dimuat, gagal, atau kosong. */
export function DataState({
  error,
  empty,
}: {
  error?: Error;
  empty?: string;
}) {
  const { expired } = useAdmin();
  const isExpired = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    if (isExpired) expired();
  }, [isExpired, expired]);

  return (
    <p
      role={error ? "alert" : undefined}
      className={`rounded-3xl border-2 border-dashed border-line px-6 py-10 text-center ${error ? "text-brand" : "text-muted"}`}
    >
      {error ? error.message : (empty ?? "Memuat data…")}
    </p>
  );
}
