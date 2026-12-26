import { requireEmployee } from "@/server/accounts";
import { respond } from "@/server/http";
import { cancelLeave } from "@/server/leave";

export function DELETE(
  request: Request,
  { params }: RouteContext<"/api/karyawan/cuti/[id]">,
) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return cancelLeave(id, (await params).id);
  });
}
