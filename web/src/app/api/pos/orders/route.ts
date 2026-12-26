import { requireCashier } from "@/server/auth";
import { readJson, respond } from "@/server/http";
import { createPosOrder, listOrders } from "@/server/orders";
import { toDay } from "@/utils/date";

export async function GET(request: Request) {
  const day = new URL(request.url).searchParams.get("day");
  return respond(async () => {
    await requireCashier();
    return listOrders(day || toDay(new Date()));
  });
}

export function POST(request: Request) {
  return respond(async () => {
    await requireCashier();
    return createPosOrder(await readJson(request));
  });
}
