import "server-only";
import type postgres from "postgres";
import { findVariant } from "@/lib/menu";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import type {
  Order,
  OrderLine,
  OrderStatus,
  Payment,
  PaymentMethod,
} from "@/types/order";
import { toDay } from "@/utils/date";

const MAX_WAITING_PER_TABLE = 5;

export function toOrder(row: postgres.Row): Order {
  return {
    id: row.id,
    number: `SW${row.day.replaceAll("-", "")}-${String(row.seq).padStart(3, "0")}`,
    source: row.source,
    type: row.type,
    table: row.table_no,
    customer: row.customer,
    items: row.items,
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    status: row.status,
    payment: row.payment,
    qris: row.qris_state && {
      state: row.qris_state,
      reason: row.qris_reason,
      duplicate: row.qris_duplicate,
    },
    createdAt: row.created_at.toISOString(),
  };
}

const asJson = (value: unknown) => database().json(value as postgres.JSONValue);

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

async function findOrder(id: string) {
  const [row] = await database()`select * from orders where id = ${id}`;
  return row ? toOrder(row) : null;
}

export async function getOrder(id: string) {
  const order = await findOrder(parseId(id));
  if (!order) throw new RequestError("Pesanan tidak ditemukan.", 404);
  return order;
}

/**
 * Pesanan untuk HP pelanggan. Hilang 10 menit setelah selesai, supaya pelanggan
 * berikutnya di meja yang sama tidak melihat pesanan lama.
 */
export async function trackOrder(id: string) {
  const [row] = await database()`
    select * from orders
    where id = ${parseId(id)}
      and created_at > now() - interval '12 hours'
      and (status not in ('selesai', 'batal')
        or coalesce(finished_at, created_at) > now() - interval '10 minutes')`;
  if (!row) throw new RequestError("Pesanan tidak ditemukan.", 404);
  return toOrder(row);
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
> & { payWithQris?: boolean };

async function assertTableHasRoom(sql: postgres.TransactionSql, table: number) {
  const [{ total }] = await sql`
    select count(*)::int as total from orders
    where table_no = ${table} and status = 'baru'`;
  if (total >= MAX_WAITING_PER_TABLE) {
    throw new RequestError(
      "Masih ada pesanan yang menunggu diterima kasir. Tunggu sebentar, ya.",
      429,
    );
  }
}

async function insertOrder(order: NewOrder) {
  const day = toDay(new Date());
  return database().begin(async (sql) => {
    // Pesanan baru diproses bergantian supaya nomornya tidak pernah sama.
    await sql`select pg_advisory_xact_lock(hashtext('swasana-orders'))`;
    // Kiriman ulang karena sinyal putus tidak membuat pesanan ganda.
    const [existing] = await sql`select * from orders where id = ${order.id}`;
    if (existing) return toOrder(existing);
    if (order.table) await assertTableHasRoom(sql, order.table);

    const [row] = await sql`
      insert into orders (id, day, seq, source, type, table_no, customer, items,
        subtotal, discount, total, status, payment, qris_state)
      select ${order.id}::uuid, ${day}, coalesce(max(seq), 0) + 1,
        ${order.source}, ${order.type}, ${order.table}::int, ${order.customer},
        ${asJson(order.items)}, ${order.subtotal}::int, ${order.discount}::int,
        ${order.subtotal - order.discount}::int, ${order.status},
        ${order.payment && asJson(order.payment)}::jsonb,
        ${order.payWithQris ? "kosong" : null}::text
      from orders where day = ${day}
      returning *`;
    return toOrder(row);
  });
}

const sumLines = (items: OrderLine[]) =>
  items.reduce((sum, line) => sum + line.price * line.qty, 0);

export function createTableOrder(table: number, input: unknown) {
  const body = asRecord(input);
  const id = parseId(body.id);
  const items = parseLines(body.items);
  const customer = asText(body.customer, 30);
  if (!customer) throw new RequestError("Isi nama pemesan terlebih dahulu.");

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
    payWithQris: body.payWith === "QRIS",
  });
}

export function createPosOrder(input: unknown) {
  const body = asRecord(input);
  const id = parseId(body.id);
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
export async function listOrders(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    throw new RequestError("Tanggal tidak valid.");
  }
  const rows = await database()`
    select * from orders
    where day = ${day} or status in ('baru', 'diproses', 'siap')
    order by created_at`;
  return rows.map(toOrder);
}

const transitions: Record<OrderStatus, OrderStatus[]> = {
  baru: ["diproses", "batal"],
  diproses: ["siap", "batal"],
  siap: ["selesai"],
  selesai: [],
  batal: [],
};

export async function updateOrder(id: string, input: unknown) {
  const body = asRecord(input);
  const order = await getOrder(id);

  if (body.payment) {
    if (order.payment) throw new RequestError("Pesanan ini sudah dibayar.", 409);
    if (order.status === "batal") {
      throw new RequestError("Pesanan ini sudah dibatalkan.", 409);
    }
    const payment = parsePayment(body.payment, order.total);
    // Syarat di UPDATE mencegah dua kasir mengubah pesanan yang sama bersamaan.
    const [row] = await database()`
      update orders set payment = ${asJson(payment)}
      where id = ${order.id} and payment is null and status <> 'batal'
      returning *`;
    if (!row) throw new RequestError("Pesanan ini baru saja berubah.", 409);
    return toOrder(row);
  }

  const next = body.status as OrderStatus;
  if (!transitions[order.status].includes(next)) {
    throw new RequestError("Status pesanan sudah berubah.", 409);
  }
  const isUnpaidQris = order.qris !== null && !order.payment;
  if (order.status === "baru" && next === "diproses" && isUnpaidQris) {
    throw new RequestError("Pembayaran QRIS belum disetujui.", 409);
  }
  if (next === "batal" && isUnpaidQris && order.qris?.state === "menunggu") {
    throw new RequestError("Cek bukti bayarnya dulu sebelum membatalkan.", 409);
  }
  if (next === "batal" && order.payment) {
    throw new RequestError("Pesanan yang sudah dibayar tidak bisa dibatalkan.");
  }
  if (next === "selesai" && !order.payment) {
    throw new RequestError("Terima pembayaran sebelum menyelesaikan pesanan.");
  }
  const [row] = await database()`
    update orders
    set status = ${next},
      finished_at = case
        when ${next} in ('selesai', 'batal') then now() else finished_at end
    where id = ${order.id} and status = ${order.status}
      and (${next} <> 'batal' or payment is null)
      and qris_state is not distinct from ${order.qris?.state ?? null}
    returning *`;
  if (!row) throw new RequestError("Status pesanan sudah berubah.", 409);
  return toOrder(row);
}
