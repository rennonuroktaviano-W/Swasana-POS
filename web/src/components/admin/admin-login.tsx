"use client";

import { useRouter } from "next/navigation";
import { motion, useAnimationControls } from "motion/react";
import { useState } from "react";
import { Field, inputClass } from "@/components/admin/ui";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/shared/button";
import { Steam } from "@/components/shared/steam";
import { ApiError, apiRequest } from "@/services/api-client";

export function AdminLogin() {
  const router = useRouter();
  const shake = useAnimationControls();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/admin/login", {
        method: "POST",
        body: {
          username: form.get("username"),
          password: form.get("password"),
        },
      });
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : "Tidak tersambung. Cek internet lalu coba lagi.",
      );
      setBusy(false);
      void shake.start({ x: [0, -14, 12, -8, 6, 0] }, { duration: 0.45 });
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-6">
      <motion.div animate={shake} className="w-full max-w-sm">
        <Steam className="mx-auto h-16 text-brand/50" />
        <form
          onSubmit={submit}
          className="mt-2 grid gap-5 rounded-[2rem] border-2 border-brand bg-card p-6 shadow-press"
        >
          <BrandLogo className="justify-items-center text-5xl" />
          <h1 className="text-center text-sm font-medium">Masuk sebagai admin</h1>
          <Field label="Nama admin">
            <input
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              required
              maxLength={40}
              className={inputClass}
            />
          </Field>
          <Field label="Password">
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              aria-invalid={Boolean(error)}
              aria-describedby="admin-error"
              className={inputClass}
            />
          </Field>
          <p
            id="admin-error"
            role="alert"
            className="text-center text-sm font-medium text-brand empty:hidden"
          >
            {error}
          </p>
          <Button type="submit" disabled={busy} className="min-h-14 text-lg">
            {busy ? "Memeriksa…" : "Masuk"}
          </Button>
        </form>
      </motion.div>
    </main>
  );
}
