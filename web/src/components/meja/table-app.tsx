"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { CartSheet } from "@/components/meja/cart-sheet";
import { ItemSheet } from "@/components/meja/item-sheet";
import { OrderTracker } from "@/components/meja/order-tracker";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { BrandLogo } from "@/components/shared/brand-logo";
import { CategoryTabs } from "@/components/shared/category-tabs";
import { Steam } from "@/components/shared/steam";
import { useCart } from "@/hooks/use-cart";
import { useStoredIds } from "@/hooks/use-stored-ids";
import { lowestPrice, searchMenu } from "@/lib/menu";
import { ApiError } from "@/services/api-client";
import { orderService } from "@/services/order-service";
import type { MenuCategory, MenuItem } from "@/types/menu";
import type { TablePayment } from "@/types/order";
import { celebrate, flyTo } from "@/utils/effects";
import { formatRupiah } from "@/utils/format-currency";
import { createId } from "@/utils/uuid";

export function TableApp({
  table,
  tableKey,
}: {
  table: number;
  tableKey: string;
}) {
  const cart = useCart();
  const { ids, prepend, remove } = useStoredIds(`swasana-meja-${table}`);
  const cartButton = useRef<HTMLButtonElement>(null);
  const orderId = useRef<string | null>(null);
  const [view, setView] = useState<"menu" | "pesanan">("menu");
  const [category, setCategory] = useState<MenuCategory | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [customer, setCustomer] = useState("");
  const [payWith, setPayWith] = useState<TablePayment>("Kasir");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = searchMenu(query, category);
  const showOrders = view === "pesanan" && ids.length > 0;

  async function submit() {
    setBusy(true);
    setError("");
    // Kode yang sama dipakai saat mencoba lagi supaya pesanan tidak dobel.
    orderId.current ??= createId();
    try {
      const order = await orderService.createFromTable({
        id: orderId.current,
        table,
        key: tableKey,
        customer,
        payWith,
        items: cart.toInput(),
      });
      orderId.current = null;
      prepend(order.id);
      cart.clear();
      setCartOpen(false);
      setView("pesanan");
      window.scrollTo({ top: 0 });
      if (payWith === "Kasir") window.setTimeout(celebrate, 350);
    } catch (cause) {
      if (cause instanceof ApiError) orderId.current = null;
      setError(
        cause instanceof ApiError
          ? cause.message
          : "Pesanan belum terkirim. Cek internetmu lalu coba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto min-h-dvh max-w-lg pb-32">
      <motion.div
        aria-hidden
        initial={{ clipPath: "circle(150% at 50% 0%)" }}
        animate={{
          clipPath: "circle(0% at 50% 0%)",
          transitionEnd: { display: "none" },
        }}
        transition={{ duration: 0.8, delay: 0.9, ease: [0.7, 0, 0.2, 1] }}
        className="pointer-events-none fixed inset-0 z-50 grid place-content-center justify-items-center bg-brand text-white"
      >
        <Steam className="h-24 text-rose" />
        <motion.p
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 13 }}
          className="font-display text-6xl"
        >
          Meja {table}
        </motion.p>
        <p className="mt-2 font-script text-2xl text-rose">Selamat datang!</p>
      </motion.div>

      <header className="flex items-end justify-between px-5 pt-6">
        <BrandLogo className="text-4xl" />
        <p className="rounded-full bg-brand px-4 py-1.5 font-display text-white shadow-pop">
          Meja {table}
        </p>
      </header>

      {ids.length > 0 && (
        <div className="px-5 pt-5">
          <div className="flex rounded-full border-[1.5px] border-brand p-0.5">
            {(["menu", "pesanan"] as const).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={view === name}
                onClick={() => setView(name)}
                className={`relative flex-1 rounded-full py-2 text-sm font-semibold ${
                  view === name ? "text-white" : "text-brand"
                }`}
              >
                {view === name && (
                  <motion.span
                    layoutId="table-view"
                    className="absolute inset-0 rounded-full bg-brand"
                  />
                )}
                <span className="relative">
                  {name === "menu" ? "Menu" : `Pesananku (${ids.length})`}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tetap terpasang saat menu dibuka supaya pesanan selesai ikut dibersihkan. */}
      <section
        aria-label="Pesananku"
        hidden={!showOrders}
        className="grid gap-5 px-5 pt-6 [&[hidden]]:hidden"
      >
        {ids.map((id) => (
          <OrderTracker key={id} id={id} onDone={remove} />
        ))}
      </section>
      {!showOrders && (
        <main>
          <h1 className="title-shadow px-5 pt-7 font-display text-4xl leading-tight text-brand">
            Mau pesan
            <br />
            apa hari ini?
          </h1>
          <div className="sticky top-0 z-20 mt-4 grid gap-2.5 bg-paper/92 px-4 py-3 backdrop-blur-md">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari menu"
              aria-label="Cari menu"
              className="mx-1 rounded-full border-[1.5px] border-brand bg-card px-5 py-2.5 text-base"
            />
            <CategoryTabs value={category} onChange={setCategory} />
          </div>
          <div className="grid grid-cols-2 gap-4 px-5 pt-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map((item, index) => (
                <motion.button
                  key={item.id}
                  type="button"
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 340, damping: 30 }}
                  onClick={() => setSelected(item)}
                  className="flex flex-col rounded-t-[6rem] rounded-b-3xl border-[1.5px] border-brand bg-card p-2 text-left"
                >
                  <span className="relative block aspect-square w-full overflow-hidden rounded-t-[5.5rem] rounded-b-2xl">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      priority={index < 4}
                      sizes="(min-width: 512px) 220px, 45vw"
                      className="object-cover"
                    />
                  </span>
                  <span className="flex flex-1 flex-col px-2 pt-3 pb-2">
                    <span className="text-sm leading-snug font-semibold">
                      {item.name}
                    </span>
                    <span className="mt-auto pt-1.5 font-display text-brand">
                      {item.variants.length > 1 && (
                        <span className="font-sans text-xs font-medium">
                          Mulai{" "}
                        </span>
                      )}
                      {formatRupiah(lowestPrice(item))}
                    </span>
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
          {!items.length && (
            <p className="px-5 py-10 text-center text-muted">
              Menu tidak ditemukan. Coba kata kunci lain.
            </p>
          )}
        </main>
      )}

      <AnimatePresence>
        {cart.count > 0 && (
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-lg p-4"
          >
            <button
              ref={cartButton}
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex w-full items-center justify-between rounded-full bg-brand px-6 py-4 font-semibold text-white shadow-xl shadow-brand/35"
            >
              <span>Lihat {cart.count} pesanan</span>
              <AnimatedRupiah value={cart.subtotal} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && (
          <ItemSheet
            key={selected.id}
            item={selected}
            onClose={() => setSelected(null)}
            onAdd={(variant, qty, note, photo) => {
              flyTo(photo, cartButton.current);
              cart.add(selected, variant, qty, note);
              setSelected(null);
            }}
          />
        )}
        {cartOpen && (
          <CartSheet
            key="keranjang"
            table={table}
            cart={cart}
            customer={customer}
            onCustomer={setCustomer}
            payWith={payWith}
            onPayWith={setPayWith}
            busy={busy}
            error={error}
            onSubmit={submit}
            onClose={() => setCartOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
