import { requireCashier } from "@/server/auth";
import { respond } from "@/server/http";
import { getProof } from "@/server/qris";

export function GET(
  _request: Request,
  { params }: RouteContext<"/api/pos/orders/[id]/bukti">,
) {
  return respond(async () => {
    await requireCashier();
    const image = await getProof((await params).id);
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
