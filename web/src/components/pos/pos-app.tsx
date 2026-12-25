"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { CartPanel, type Checkout } from "@/components/pos/cart-panel";
import { History } from "@/components/pos/history";
import { MenuGrid } from "@/components/pos/menu-grid";
import { OrderBoard } from "@/components/pos/order-board";
import { PaymentForm } from "@/components/pos/payment-form";
import { orderPlace } from "@/components/pos/receipt";
import { ReceiptDialog } from "@/components/pos/receipt-dialog";
import { Toast, type ToastMessage } from "@/components/pos/toast";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { BrandLogo } from "@/components/shared/brand-logo";
import { CategoryTabs } from "@/components/shared/category-tabs";
import { Dialog } from "@/components/shared/dialog";
import { useCart } from "@/hooks/use-cart";
import { usePolling } from "@/hooks/use-polling";
import { searchMenu } from "@/lib/menu";
import { ApiError } from "@/services/api-client";
import { orderService } from "@/services/order-service";
import type { MenuCategory } from "@/types/menu";
import type { Order, OrderStatus, PaymentInput } from "@/types/order";
import { celebrate, flyTo, playNewOrder, playPaid } from "@/utils/effects";
import { createId } from "@/utils/uuid";

const views = ["Kasir", "Pesanan", "Riwayat"] as const;
type View = (typeof views)[number];

export function PosApp() {
  const cart = useCart();
  const cartTarget = useRef<HTMLElement>(null);
  const mobileCartTarget = useRef<HTMLButtonElement>(null);
  const knownOrders = useRef<Set<string> | null>(null);
  const checkoutId = useRef<string | null>(null);

  const [view, setView] = useState<View>("Kasir");
  const [category, setCategory] = useState<MenuCategory | null>(null);
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartVersion, setCartVersion] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [paying, setPaying] = useState<Order | null>(null);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [message, setMessage] = useState<ToastMessage | null>(null);

  const waiting = orders.filter((order) => order.status === "baru").length;

  function notify(text: string) {
    const id = Date.now();
    setMessage({ text, id });
    window.setTimeout(
      () => setMessage((current) => (current?.id === id ? null : current)),
      5000,
    );
  }

  function handleError(cause: unknown) {
    if (cause instanceof ApiError && cause.status === 401) {
      window.location.reload();
      return;
    }
    notify(
      cause instanceof ApiError
        ? cause.message
        : "Tidak bisa terhubung ke server. Coba lagi.",
    );
  }

  const { refresh, error } = usePolling(
    orderService.list,
    (latest) => {
      const incoming = latest.filter((order) => order.status === "baru");
      const known = knownOrders.current;
      const fresh = known
        ? incoming.filter((order) => !known.has(order.id))
        : [];
      knownOrders.current = new Set(latest.map((order) => order.id));
      if (fresh.length) {
        playNewOrder();
        notify(
          fresh.length === 1
            ? `Pesanan baru: ${orderPlace(fresh[0])}`
            : `${fresh.length} pesanan baru masuk`,
        );
      }
      setOrders(latest);
    },
    3000,
  );
  const isExpired = error instanceof ApiError && error.status === 401;

  async function checkout({ type, customer, discount, payment }: Checkout) {
    // Kode yang sama dipakai saat mencoba lagi supaya transaksi tidak dobel.
    checkoutId.current ??= createId();
    try {
      const order = await orderService.createFromPos({
        id: checkoutId.current,
        type,
        customer,
        discount,
        payment,
        items: cart.toInput(),
      });
      checkoutId.current = null;
      cart.clear();
      setCartVersion((version) => version + 1);
      setCartOpen(false);
      finishPayment(order);
    } catch (cause) {
      if (cause instanceof ApiError) checkoutId.current = null;
      handleError(cause);
    }
  }

  function finishPayment(order: Order) {
    setReceipt(order);
    playPaid();
    window.setTimeout(celebrate, 60);
    void refresh();
  }

  async function payOrder(order: Order, payment: PaymentInput) {
    try {
      const updated = await orderService.pay(order.id, payment);
      setPaying(null);
      finishPayment(updated);
    } catch (cause) {
      handleError(cause);
      void refresh();
    }
  }

  async function changeStatus(order: Order, status: OrderStatus) {
    setBusyId(order.id);
    try {
      const updated = await orderService.setStatus(order.id, status);
      setOrders((current) =>
        current.map((entry) => (entry.id === updated.id ? updated : entry)),
      );
    } catch (cause) {
      handleError(cause);
    } finally {
      setBusyId(null);
      void refresh();
    }
  }

  return (
    <div className="lg:grid lg:h-dvh lg:grid-cols-[1fr_auto]">
      <main className="min-w-0 px-4 pb-28 sm:px-6 lg:overflow-y-auto lg:pb-8">
        <header className="sticky top-0 z-20 -mx-4 mb-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-brand/15 bg-paper/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
          <BrandLogo className="text-3xl" />
          <nav aria-label="Bagian POS" className="flex gap-1">
            {views.map((name) => (
              <button
                key={name}
                type="button"
                aria-current={view === name ? "page" : undefined}
                onClick={() => setView(name)}
                className={`relative px-3 py-2 text-sm font-semibold ${
                  view === name ? "text-brand" : "text-muted hover:text-brand"
                }`}
              >
                {name}
                {name === "Pesanan" && waiting > 0 && (
                  <motion.span
                    key={waiting}
                    initial={{ scale: 2 }}
                    animate={{ scale: 1 }}
                    className="ml-1.5 inline-grid size-5 place-items-center rounded-full bg-brand text-xs text-white"
                  >
                    {waiting}
                  </motion.span>
                )}
                {view === name && (
                  <motion.span
                    layoutId="pos-view"
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded bg-brand"
                  />
                )}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex gap-5 text-sm font-medium text-brand">
            <Link href="/pos/meja">QR meja</Link>
            <button
              type="button"
              onClick={() =>
                orderService
                  .logout()
                  .then(() => window.location.reload(), handleError)
              }
            >
              Keluar
            </button>
          </div>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-4 flex flex-wrap justify-between gap-3 rounded-2xl bg-rose px-4 py-3 text-sm font-medium text-brand-deep"
          >
            {isExpired
              ? "Sesi kasir berakhir."
              : "Koneksi ke server terputus. Pesanan baru belum bisa masuk."}
            {isExpired && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="underline"
              >
                Masuk lagi
              </button>
            )}
          </p>
        )}

        <motion.div
          key={view}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {view === "Kasir" && (
            <>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <CategoryTabs value={category} onChange={setCategory} />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari menu"
                  aria-label="Cari menu"
                  className="min-w-40 flex-1 rounded-full border-[1.5px] border-brand bg-card px-4 py-1.5 text-sm"
                />
              </div>
              <MenuGrid
                items={searchMenu(query, category)}
                lines={cart.lines}
                onAdd={(item, variant, photo) => {
                  cart.add(item, variant);
                  flyTo(
                    photo,
                    mobileCartTarget.current?.getClientRects().length
                      ? mobileCartTarget.current
                      : cartTarget.current,
                  );
                }}
              />
            </>
          )}
          {view === "Pesanan" && (
            <OrderBoard
              orders={orders}
              busyId={busyId}
              onStatus={changeStatus}
              onPay={setPaying}
              onReceipt={setReceipt}
            />
          )}
          {view === "Riwayat" && <History onReceipt={setReceipt} />}
        </motion.div>
      </main>

      <aside
        ref={cartTarget}
        aria-label="Keranjang"
        className={`fixed inset-0 z-30 bg-card transition-[translate,visibility] duration-300 lg:visible lg:static lg:w-[370px] lg:translate-y-0 lg:border-l-2 lg:border-brand ${
          view === "Kasir" ? "" : "lg:hidden"
        } ${cartOpen ? "translate-y-0" : "invisible translate-y-full"}`}
      >
        <CartPanel
          key={cartVersion}
          cart={cart}
          onCheckout={checkout}
          onClose={() => setCartOpen(false)}
        />
      </aside>

      {view === "Kasir" && (
        <button
          ref={mobileCartTarget}
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed inset-x-4 bottom-4 z-20 flex justify-between rounded-full bg-brand px-6 py-4 font-semibold text-white shadow-xl shadow-brand/30 lg:hidden"
        >
          <span>{cart.count} item</span>
          <AnimatedRupiah value={cart.subtotal} />
        </button>
      )}

      {paying && (
        <Dialog
          label={`Pembayaran ${paying.number}`}
          onClose={() => setPaying(null)}
        >
          <h2 className="font-script text-3xl text-brand">
            {orderPlace(paying)}
          </h2>
          <p className="mt-2 mb-5 text-sm text-muted">{paying.number}</p>
          <PaymentForm
            total={paying.total}
            onPay={(payment) => payOrder(paying, payment)}
          />
        </Dialog>
      )}
      {receipt && (
        <ReceiptDialog
          key={receipt.id}
          order={receipt}
          onClose={() => setReceipt(null)}
        />
      )}

      <Toast message={message} />
    </div>
  );
}
