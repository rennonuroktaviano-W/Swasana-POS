import { requireAdmin } from "@/server/accounts";
import { readJson, respond } from "@/server/http";
import { updatePayroll } from "@/server/payroll";

export function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/gaji/[id]">,
) {
  return respond(async () => {
    await requireAdmin();
    return updatePayroll((await params).id, await readJson(request));
  });
}
