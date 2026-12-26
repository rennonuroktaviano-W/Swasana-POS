import { readJson, respond } from "@/server/http";
import { getOrder } from "@/server/orders";
import { choosePayment } from "@/server/qris";

/** Kode pesanan acak berfungsi sebagai kunci, hanya pemesan yang memilikinya. */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/meja/orders/[id]">,
) {
  const { id } = await params;
  void request.headers;
  return respond(() => getOrder(id));
}

/** Pelanggan mengganti cara bayar. */
export function PATCH(
  request: Request,
  { params }: RouteContext<"/api/meja/orders/[id]">,
) {
  return respond(async () => {
    const body = (await readJson(request)) as { payWith?: unknown } | null;
    return choosePayment((await params).id, body?.payWith === "QRIS");
  });
}
