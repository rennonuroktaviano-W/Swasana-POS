"use client";

import { useRouter } from "next/navigation";
import { motion, useAnimationControls } from "motion/react";
import { useState } from "react";
import { Numpad } from "@/components/pos/numpad";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Steam } from "@/components/shared/steam";
import { Button } from "@/components/shared/button";
import { orderService } from "@/services/order-service";

export function LoginForm() {
  const router = useRouter();
  const shake = useAnimationControls();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await orderService.login(pin);
      router.refresh();
    } catch (cause) {
      setError((cause as Error).message);
      setPin("");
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
          <label className="grid gap-2 text-center text-sm font-medium">
            Masukkan PIN kasir
            <input
              type="password"
              inputMode="none"
              autoComplete="current-password"
              autoFocus
              required
              value={pin}
              onChange={(event) => {
                setPin(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby="pin-error"
              className="rounded-2xl border-[1.5px] border-line bg-white py-3 text-center text-2xl tracking-[0.4em] focus:border-brand"
            />
          </label>
          <p
            id="pin-error"
            role="alert"
            className="text-center text-sm font-medium text-brand empty:hidden"
          >
            {error}
          </p>
          <Numpad
            onDigits={(digit) => {
              setPin((current) => current + digit);
              setError("");
            }}
            onDelete={() => setPin((current) => current.slice(0, -1))}
          />
          <Button type="submit" disabled={busy || !pin} className="min-h-14 text-lg">
            {busy ? "Memeriksa…" : "Masuk"}
          </Button>
        </form>
      </motion.div>
    </main>
  );
}
