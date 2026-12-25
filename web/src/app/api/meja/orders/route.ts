import { isTableValid } from "@/server/auth";
import { readJson, RequestError, respond } from "@/server/http";
import { createTableOrder } from "@/server/orders";

export function POST(request: Request) {
  return respond(async () => {
    const body = (await readJson(request)) as {
      table?: unknown;
      key?: unknown;
    } | null;
    const table = Number(body?.table);
    if (!isTableValid(table, String(body?.key ?? ""))) {
      throw new RequestError("QR meja tidak berlaku. Scan ulang QR di meja.", 403);
    }
    return createTableOrder(table, body);
  });
}
