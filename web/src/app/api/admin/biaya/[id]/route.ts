import { requireAdmin } from "@/server/accounts";
import { deleteExpense } from "@/server/finance";
import { respond } from "@/server/http";

export function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/admin/biaya/[id]">,
) {
  return respond(async () => {
    await requireAdmin();
    return deleteExpense((await params).id);
  });
}
