import { respond } from "@/server/http";
import { saveProof } from "@/server/qris";

export function PUT(
  request: Request,
  { params }: RouteContext<"/api/meja/orders/[id]/bukti">,
) {
  return respond(async () =>
    saveProof((await params).id, Buffer.from(await request.arrayBuffer())),
  );
}
