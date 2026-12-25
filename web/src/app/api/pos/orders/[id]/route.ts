import { isCashier } from "@/server/auth";
import { readJson, RequestError, respond } from "@/server/http";
import { updateOrder } from "@/server/orders";

export function PATCH(
  request: Request,
  { params }: RouteContext<"/api/pos/orders/[id]">,
) {
  return respond(async () => {
    if (!(await isCashier())) {
      throw new RequestError("Sesi kasir berakhir. Masuk lagi.", 401);
    }
    return updateOrder((await params).id, await readJson(request));
  });
}
