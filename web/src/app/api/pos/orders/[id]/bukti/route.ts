import { requireCashier } from "@/server/auth";
import { jpegResponse, respond } from "@/server/http";
import { getProof } from "@/server/qris";

export function GET(
  _request: Request,
  { params }: RouteContext<"/api/pos/orders/[id]/bukti">,
) {
  return respond(async () => {
    await requireCashier();
    return jpegResponse(await getProof((await params).id));
  });
}
