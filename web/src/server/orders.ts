import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { findVariant } from "@/lib/menu";
import { RequestError } from "@/server/http";
import type {
  Order,
  OrderLine,
  OrderStatus,
  OrderType,
  Payment,
  PaymentMethod,
} from "@/types/order";
import { toDay } from "@/utils/date";

const MAX_WAITING_PER_TABLE = 5;

const globalStore = globalThis as { swasanaDb?: DatabaseSync };

function database() {
  if (globalStore.swasanaDb) return globalStore.swasanaDb;

  const file =
    process.env.DATABASE_PATH ||
    path.join(/* turbopackIgnore: true */ process.cwd(), "data", "swasana.db");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      day TEXT NOT NULL,
      seq INTEGER NOT NULL,
      source TEXT NOT NULL,
      type TEXT NOT NULL,
      table_no INTEGER,
      customer TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL,
      payment TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (day, seq)
    );
    CREATE INDEX IF NOT EXISTS orders_status ON orders (status);
  `);
  globalStore.swasanaDb = db;
  return db;
}

type Row = Record<string, string | number | null>;

function toOrder(row: Row): Order {
  return {
    id: String(row.id),
    number: `SW${String(row.day).replaceAll("-", "")}-${String(row.seq).padStart(3, "0")}`,
    source: row.source as Order["source"],
    type: row.type as OrderType,
    table: row.table_no as number | null,
    customer: String(row.customer),
    items: JSON.parse(String(row.items)),
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    total: Number(row.total),
    status: row.status as OrderStatus,
    payment: row.payment ? JSON.parse(String(row.payment)) : null,
    createdAt: String(row.created_at),
  };
}

/* ---------- Validasi masukan ---------- */

const asRecord = (value: unknown) =>
  (value && typeof value === "object" ? value : {}) as Record<string, unknown>;

const asText = (value: unknown, maxLength: number) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

function parseId(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value)
  ) {
    throw new RequestError("Kode pesanan tidak valid.");
  }
  return value;
}

function parseLines(value: unknown): OrderLine[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 40) {
    throw new RequestError("Pilih menu terlebih dahulu.");
  }
  return value.map((raw) => {
    const line = asRecord(raw);
    const menuId = asText(line.menuId, 60);
    const variantId = asText(line.variantId, 60);
    const qty = Number(line.qty);
    const found = findVariant(menuId, variantId);
    if (!found) throw new RequestError("Ada menu yang sudah tidak tersedia.");
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new RequestError("Jumlah pesanan harus antara 1 dan 50.");
    }
    return { menuId, variantId, qty, note: asText(line.note, 180), ...found };
  });
}

function parsePayment(value: unknown, total: number): Payment {
  const { method, paid } = asRecord(value);
  if (!["Tunai", "QRIS", "Transfer"].includes(String(method))) {
    throw new RequestError("Metode pembayaran tidak valid.");
  }
  const amount = method === "Tunai" ? Number(paid) : total;
  if (!Number.isSafeInteger(amount) || amount < total) {
    throw new RequestError("Uang yang diterima masih kurang.");
  }
  return {
    method: method as PaymentMethod,
    paid: amount,
    change: amount - total,
    paidAt: new Date().toISOString(),
  };
}

/* ---------- Operasi pesanan ---------- */

const findOrder = (id: string) => {
  const row = database().prepare("SELECT * FROM orders WHERE id = ?").get(id);
  return row ? toOrder(row as Row) : null;
};

export function getOrder(id: string) {
  const order = findOrder(parseId(id));
  if (!order) throw new RequestError("Pesanan tidak ditemukan.", 404);
  return order;
}

type NewOrder = Pick<
  Order,
  | "id"
  | "source"
  | "type"
  | "table"
  | "customer"
  | "items"
  | "subtotal"
  | "discount"
  | "status"
  | "payment"
>;

function insertOrder(order: NewOrder) {
  const now = new Date();
  const day = toDay(now);
  // Nomor dihitung di dalam INSERT supaya dua pesanan tidak mendapat nomor sama.
  database()
    .prepare(
      `INSERT INTO orders (id, day, seq, source, type, table_no, customer, items,
         subtotal, discount, total, status, payment, created_at)
       SELECT ?, ?, COALESCE(MAX(seq), 0) + 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
       FROM orders WHERE day = ?`,
    )
    .run(
      order.id,
      day,
      order.source,
      order.type,
      order.table,
      order.customer,
      JSON.stringify(order.items),
      order.subtotal,
      order.discount,
      order.subtotal - order.discount,
      order.status,
      order.payment && JSON.stringify(order.payment),
      now.toISOString(),
      day,
    );
  return getOrder(order.id);
}

const sumLines = (items: OrderLine[]) =>
  items.reduce((sum, line) => sum + line.price * line.qty, 0);

export function createTableOrder(table: number, input: unknown) {
  const body = asRecord(input);
  const id = parseId(body.id);
  // Kiriman ulang karena sinyal putus tidak membuat pesanan ganda.
  const existing = findOrder(id);
  if (existing) return existing;

  const items = parseLines(body.items);
  const customer = asText(body.customer, 30);
  if (!customer) throw new RequestError("Isi nama pemesan terlebih dahulu.");

  const waiting = database()
    .prepare(
      "SELECT COUNT(*) AS total FROM orders WHERE table_no = ? AND status = 'baru'",
    )
    .get(table) as { total: number };
  if (waiting.total >= MAX_WAITING_PER_TABLE) {
    throw new RequestError(
      "Masih ada pesanan yang menunggu diterima kasir. Tunggu sebentar, ya.",
      429,
    );
  }

  return insertOrder({
    id,
    source: "meja",
    type: "Makan di sini",
    table,
    customer,
    items,
    subtotal: sumLines(items),
    discount: 0,
    status: "baru",
    payment: null,
  });
}

export function createPosOrder(input: unknown) {
  const body = asRecord(input);
  const id = parseId(body.id);
  const existing = findOrder(id);
  if (existing) return existing;

  const items = parseLines(body.items);
  const subtotal = sumLines(items);
  const discount = Number(body.discount ?? 0);
  if (!Number.isSafeInteger(discount) || discount < 0 || discount > subtotal) {
    throw new RequestError("Diskon tidak boleh melebihi subtotal.");
  }

  return insertOrder({
    id,
    source: "pos",
    type: body.type === "Bawa pulang" ? "Bawa pulang" : "Makan di sini",
    table: null,
    customer: asText(body.customer, 30),
    items,
    subtotal,
    discount,
    status: "diproses",
    payment: parsePayment(body.payment, subtotal - discount),
  });
}

/** Pesanan pada tanggal tertentu, ditambah semua yang belum selesai. */
export function listOrders(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    throw new RequestError("Tanggal tidak valid.");
  }
  return database()
    .prepare(
      `SELECT * FROM orders
       WHERE day = ? OR status IN ('baru', 'diproses', 'siap')
       ORDER BY created_at`,
    )
    .all(day)
    .map((row) => toOrder(row as Row));
}

const transitions: Record<OrderStatus, OrderStatus[]> = {
  baru: ["diproses", "batal"],
  diproses: ["siap", "batal"],
  siap: ["selesai"],
  selesai: [],
  batal: [],
};

export function updateOrder(id: string, input: unknown) {
  const body = asRecord(input);
  const order = getOrder(id);

  if (body.payment) {
    if (order.payment) throw new RequestError("Pesanan ini sudah dibayar.", 409);
    if (order.status === "batal") {
      throw new RequestError("Pesanan ini sudah dibatalkan.", 409);
    }
    const payment = parsePayment(body.payment, order.total);
    database()
      .prepare("UPDATE orders SET payment = ? WHERE id = ?")
      .run(JSON.stringify(payment), order.id);
    return getOrder(order.id);
  }

  const next = body.status as OrderStatus;
  if (!transitions[order.status].includes(next)) {
    throw new RequestError("Status pesanan sudah berubah.", 409);
  }
  if (next === "batal" && order.payment) {
    throw new RequestError("Pesanan yang sudah dibayar tidak bisa dibatalkan.");
  }
  if (next === "selesai" && !order.payment) {
    throw new RequestError("Terima pembayaran sebelum menyelesaikan pesanan.");
  }
  database()
    .prepare("UPDATE orders SET status = ? WHERE id = ?")
    .run(next, order.id);
  return getOrder(order.id);
}
