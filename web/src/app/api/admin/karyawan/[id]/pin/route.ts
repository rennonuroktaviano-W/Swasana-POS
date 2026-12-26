import { requireAdmin, resetPin } from "@/server/accounts";
import { respond } from "@/server/http";
import { requireId } from "@/server/input";

export function POST(
  _request: Request,
  { params }: RouteContext<"/api/admin/karyawan/[id]/pin">,
) {
  return respond(async () => {
    await requireAdmin();
    return resetPin(requireId((await params).id));
  });
}
