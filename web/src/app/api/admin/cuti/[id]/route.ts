import { requireAdmin } from "@/server/accounts";
import { readJson, respond } from "@/server/http";
import { decideLeave } from "@/server/leave";

export function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/cuti/[id]">,
) {
  return respond(async () => {
    await requireAdmin();
    return decideLeave((await params).id, await readJson(request));
  });
}
