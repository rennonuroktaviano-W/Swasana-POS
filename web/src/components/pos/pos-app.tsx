"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { CartPanel, type Checkout } from "@/components/pos/cart-panel";
import { History } from "@/components/pos/history";
import { MenuGrid } from "@/components/pos/menu-grid";
import { OrderBoard } from "@/components/pos/order-board";
import { PaymentDialog } from "@/components/pos/payment-dialog";
import { ProofDialog } from "@/components/pos/proof-dialog";
import { orderPlace } from "@/components/pos/receipt";
import { ReceiptDialog } from "@/components/pos/receipt-dialog";
import { Toast, type ToastMessage } from "@/components/pos/toast";
import { AnimatedRupiah } from "@/components/shared/animated-rupiah";
import { BrandLogo } from "@/components/shared/brand-logo";
import { CategoryTabs } from "@/components/shared/category-tabs";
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

/** Pesanan yang menunggu tindakan kasir. QRIS tanpa bukti belum perlu dilihat. */
const needsCashier = ({ status, qris, payment }: Order) =>
  qris && !payment
    ? qris.state === "menunggu"
    : status === "baru";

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
  const [proofId, setProofId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [message, setMessage] = useState<ToastMessage | null>(null);

  const waiting = orders.filter(needsCashier).length;

  const checking = orders.find(
    (order) => order.id === proofId && order.qris?.state === "menunggu",
  );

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
      const incoming = latest.filter(needsCashier);
      const known = knownOrders.current;
      const fresh = known
        ? incoming.filter((order) => !known.has(order.id))
        : [];
      knownOrders.current = new Set(incoming.map((order) => order.id));
      if (fresh.length) {
        playNewOrder();
        notify(
          fresh.length === 1
            ? `${fresh[0].qris ? "Bukti QRIS masuk" : "Pesanan baru"}: ${orderPlace(fresh[0])}`
            : `${fresh.length} pesanan perlu dicek`,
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

  async function answerProof(order: Order, reason?: string) {
    setBusyId(order.id);
    try {
      if (reason) {
        await orderService.rejectProof(order.id, reason);
        notify(`Bukti ${orderPlace(order)} ditolak. Pelanggan diberi tahu.`);
      } else {
        finishPayment(await orderService.approveProof(order.id));
      }
      setProofId(null);
    } catch (cause) {
      handleError(cause);
    } finally {
      setBusyId(null);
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
    <div className="md:grid md:h-dvh md:grid-cols-[1fr_auto]">
      <main className="min-w-0 px-4 pb-44 sm:px-6 md:overflow-y-auto md:pb-8">
        <header className="sticky top-0 z-20 -mx-4 mb-4 flex items-center gap-x-2 border-b border-brand/15 bg-paper px-4 pt-[env(safe-area-inset-top)] sm:-mx-6 sm:px-6">
          <BrandLogo className="py-2 text-2xl md:hidden lg:grid lg:text-3xl" />
          <nav
            aria-label="Bagian POS"
            className="fixed inset-x-0 bottom-0 z-20 flex border-t border-brand/20 bg-card pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:bg-transparent md:pb-0"
          >
            {views.map((name) => (
              <button
                key={name}
                type="button"
                aria-current={view === name ? "page" : undefined}
                onClick={() => setView(name)}
                className={`relative min-h-16 flex-1 px-3 font-semibold lg:px-5 ${
                  view === name ? "text-brand" : "text-muted"
                }`}
              >
                {name}
                {name === "Pesanan" && waiting > 0 && (
                  <motion.span
                    key={waiting}
                    initial={{ scale: 2 }}
                    animate={{ scale: 1 }}
                    className="ml-1.5 inline-grid size-6 place-items-center rounded-full bg-brand text-sm text-white"
                  >
                    {waiting}
                  </motion.span>
                )}
                {view === name && (
                  <motion.span
                    layoutId="pos-view"
                    className="absolute inset-x-3 top-0 h-1 rounded bg-brand md:top-auto md:bottom-0"
                  />
                )}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex text-sm font-medium text-brand">
            <Link
              href="/pos/meja"
              className="flex min-h-14 items-center px-2 whitespace-nowrap"
            >
              QR meja
            </Link>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm("Keluar dari kasir?")) return;
                orderService
                  .logout()
                  .then(() => window.location.reload(), handleError);
              }}
              className="-mr-2 min-h-14 px-2"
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
                  className="h-12 min-w-40 flex-1 rounded-full border-[1.5px] border-brand bg-card px-5 text-base"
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
              onProof={(order) => setProofId(order.id)}
              onReceipt={setReceipt}
            />
          )}
          {view === "Riwayat" && <History onReceipt={setReceipt} />}
        </motion.div>
      </main>

      <aside
        ref={cartTarget}
        aria-label="Keranjang"
        className={`fixed inset-0 z-30 bg-card transition-[translate,visibility] duration-300 md:visible md:static md:min-h-0 md:w-[300px] md:overflow-y-auto md:translate-y-0 md:border-l-2 md:border-brand lg:w-[370px] ${
          view === "Kasir" ? "" : "md:hidden"
        } ${cartOpen ? "translate-y-0" : "invisible translate-y-full"}`}
      >
        <CartPanel
          key={cartVersion}
          cart={cart}
          onCheckout={checkout}
          onClose={() => setCartOpen(false)}
        />
      </aside>

      {view === "Kasir" && cart.count > 0 && (
        <button
          ref={mobileCartTarget}
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed inset-x-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 flex min-h-14 items-center justify-between rounded-full bg-brand px-6 text-lg font-semibold text-white shadow-xl shadow-brand/30 md:hidden"
        >
          <span>Lihat {cart.count} item</span>
          <AnimatedRupiah value={cart.subtotal} />
        </button>
      )}

      {paying && (
        <PaymentDialog
          title={orderPlace(paying)}
          subtotal={paying.total}
          onClose={() => setPaying(null)}
          onPay={(payment) => payOrder(paying, payment)}
        />
      )}
      {checking && (
        <ProofDialog
          key={checking.id}
          order={checking}
          busy={busyId === checking.id}
          onApprove={() => answerProof(checking)}
          onReject={(reason) => answerProof(checking, reason)}
          onClose={() => setProofId(null)}
        />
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
