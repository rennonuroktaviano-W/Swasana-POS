import { requireCashier } from "@/server/auth";
import { readJson, respond } from "@/server/http";
import { updateOrder } from "@/server/orders";
import { approveProof, rejectProof } from "@/server/qris";

export function PATCH(
  request: Request,
  { params }: RouteContext<"/api/pos/orders/[id]">,
) {
  return respond(async () => {
    await requireCashier();
    const { id } = await params;
    const body = (await readJson(request)) as {
      qris?: unknown;
      reason?: unknown;
    } | null;
    if (body?.qris === "setujui") return approveProof(id);
    if (body?.qris === "tolak") return rejectProof(id, body.reason);
    return updateOrder(id, body);
  });
}
