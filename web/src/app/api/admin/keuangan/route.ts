import { requireAdmin } from "@/server/accounts";
import { getFinance } from "@/server/finance";
import { respond } from "@/server/http";

export function GET(request: Request) {
  return respond(async () => {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    return getFinance(searchParams.get("from"), searchParams.get("to"));
  });
}
