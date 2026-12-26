import { requireAdmin } from "@/server/accounts";
import { readJson, respond } from "@/server/http";
import { requireMonth } from "@/server/input";
import { calculatePayroll, listPayroll } from "@/server/payroll";

export function GET(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return listPayroll(
      requireMonth(new URL(request.url).searchParams.get("month")),
    );
  });
}

export function POST(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return calculatePayroll(await readJson(request));
  });
}
