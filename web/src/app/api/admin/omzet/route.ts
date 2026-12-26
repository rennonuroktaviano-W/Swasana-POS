import { requireAdmin } from "@/server/accounts";
import { respond } from "@/server/http";
import { getRevenue } from "@/server/revenue";

export function GET(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return getRevenue(
      new URL(request.url).searchParams.get("from"),
      new URL(request.url).searchParams.get("to"),
    );
  });
}
