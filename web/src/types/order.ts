export type OrderStatus = "baru" | "diproses" | "siap" | "selesai" | "batal";
export type OrderType = "Makan di sini" | "Bawa pulang";
export type PaymentMethod = "Tunai" | "QRIS" | "Transfer";

/** Baris yang dikirim klien. Harga sengaja tidak ikut, server yang menentukan. */
export type OrderLineInput = {
  menuId: string;
  variantId: string;
  qty: number;
  note: string;
};

export type OrderLine = OrderLineInput & { name: string; price: number };

export type PaymentInput = { method: PaymentMethod; paid: number };

export type Payment = PaymentInput & { change: number; paidAt: string };

/** Cara bayar yang dipilih pelanggan di meja. */
export type TablePayment = "Kasir" | "QRIS";

export const qrisRejectReasons = [
  "Uang belum masuk",
  "Nominal tidak sesuai",
  "Bukti tidak jelas",
] as const;

export type Qris = {
  state: "kosong" | "menunggu" | "ditolak" | "disetujui";
  reason: string;
  /** Gambar yang sama pernah dipakai di pesanan lain. */
  duplicate: boolean;
};

export type Order = {
  id: string;
  number: string;
  source: "pos" | "meja";
  type: OrderType;
  table: number | null;
  customer: string;
  items: OrderLine[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  payment: Payment | null;
  qris: Qris | null;
  createdAt: string;
};
