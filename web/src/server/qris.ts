import "server-only";
import { createHash } from "node:crypto";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import { getOrder, toOrder } from "@/server/orders";
import { qrisRejectReasons } from "@/types/order";

const MAX_PROOF_BYTES = 1_500_000;

const changed = () =>
  new RequestError("Pesanan ini baru saja berubah. Muat ulang halaman.", 409);

/** Pelanggan memilih membayar dengan QRIS atau di kasir. */
export async function choosePayment(id: string, withQris: boolean) {
  const order = await getOrder(id);
  const [row] = await database()`
    update orders
    set qris_state = ${withQris ? "kosong" : null}, qris_reason = ''
    where id = ${order.id} and payment is null
      and status not in ('selesai', 'batal')
      and (qris_state is null or qris_state in ('kosong', 'ditolak'))
    returning *`;
  if (!row) throw changed();
  return toOrder(row);
}

export async function saveProof(id: string, image: Buffer) {
  const isJpeg = image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  if (!isJpeg) throw new RequestError("Bukti harus berupa gambar.");
  if (image.length > MAX_PROOF_BYTES) {
    throw new RequestError("Ukuran gambar terlalu besar.", 413);
  }
  const order = await getOrder(id);
  const hash = createHash("sha256").update(image).digest("hex");

  return database().begin(async (sql) => {
    // Bukti yang sedang dicek kasir tidak boleh diganti diam-diam.
    const [row] = await sql`
      update orders
      set qris_state = 'menunggu', qris_reason = '',
        qris_duplicate = exists (
          select 1 from payment_proofs
          where hash = ${hash} and order_id <> ${order.id})
      where id = ${order.id} and payment is null and status <> 'batal'
        and qris_state in ('kosong', 'ditolak')
      returning *`;
    if (!row) throw changed();
    await sql`
      insert into payment_proofs (order_id, image, hash)
      values (${order.id}, ${image}, ${hash})
      on conflict (order_id) do update
      set image = excluded.image, hash = excluded.hash, created_at = now()`;
    await sql`
      delete from payment_proofs where created_at < now() - interval '30 days'`;
    return toOrder(row);
  });
}

export async function getProof(id: string): Promise<Buffer> {
  const order = await getOrder(id);
  const [row] = await database()`
    select image from payment_proofs where order_id = ${order.id}`;
  if (!row) throw new RequestError("Bukti bayar tidak ditemukan.", 404);
  return row.image;
}

/** Bukti disetujui: pesanan lunas dan langsung masuk dapur. */
export async function approveProof(id: string) {
  const order = await getOrder(id);
  const payment = {
    method: "QRIS",
    paid: order.total,
    change: 0,
    paidAt: new Date().toISOString(),
  };
  const sql = database();
  const [row] = await sql`
    update orders
    set qris_state = 'disetujui', payment = ${sql.json(payment)},
      status = case when status = 'baru' then 'diproses' else status end
    where id = ${order.id} and qris_state = 'menunggu' and payment is null
      and status <> 'batal'
    returning *`;
  if (!row) throw changed();
  return toOrder(row);
}

export async function rejectProof(id: string, reason: unknown) {
  const text = qrisRejectReasons.find((option) => option === reason);
  if (!text) throw new RequestError("Pilih alasan penolakan.");
  const order = await getOrder(id);
  const [row] = await database()`
    update orders set qris_state = 'ditolak', qris_reason = ${text}
    where id = ${order.id} and qris_state = 'menunggu' and payment is null
    returning *`;
  if (!row) throw changed();
  return toOrder(row);
}
