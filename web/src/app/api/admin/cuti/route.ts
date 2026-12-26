import { requireAdmin } from "@/server/accounts";
import { respond } from "@/server/http";
import { listLeaves } from "@/server/leave";

export function GET() {
  return respond(async () => {
    await requireAdmin();
    return listLeaves();
  });
}
