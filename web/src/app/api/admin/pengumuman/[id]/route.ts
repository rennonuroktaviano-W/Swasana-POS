import { requireAdmin } from "@/server/accounts";
import { deleteAnnouncement } from "@/server/hris-settings";
import { respond } from "@/server/http";

export function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/admin/pengumuman/[id]">,
) {
  return respond(async () => {
    await requireAdmin();
    return deleteAnnouncement((await params).id);
  });
}
