import { requireAdmin } from "@/server/accounts";
import { updateEmployee } from "@/server/employees";
import { readJson, respond } from "@/server/http";
import { requireId } from "@/server/input";

export function PATCH(
  request: Request,
  { params }: RouteContext<"/api/admin/karyawan/[id]">,
) {
  return respond(async () => {
    await requireAdmin();
    return updateEmployee(requireId((await params).id), await readJson(request));
  });
}
