import { requireAdmin } from "@/server/accounts";
import { getPhoto } from "@/server/attendance";
import { jpegResponse, respond } from "@/server/http";

export function GET(
  request: Request,
  { params }: RouteContext<"/api/admin/absensi/[id]/foto">,
) {
  return respond(async () => {
    await requireAdmin();
    const kind = new URL(request.url).searchParams.get("jenis");
    return jpegResponse(await getPhoto((await params).id, kind));
  });
}
