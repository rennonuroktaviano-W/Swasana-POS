import { respond } from "@/server/http";
import { getOrder } from "@/server/orders";

/** Kode pesanan acak berfungsi sebagai kunci, hanya pemesan yang memilikinya. */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/meja/orders/[id]">,
) {
  const { id } = await params;
  void request.headers;
  return respond(() => getOrder(id));
}
