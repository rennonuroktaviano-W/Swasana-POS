import { requireAdmin } from "@/server/accounts";
import { createEmployee, listEmployees } from "@/server/employees";
import { readJson, respond } from "@/server/http";

export function GET() {
  return respond(async () => {
    await requireAdmin();
    return listEmployees();
  });
}

export function POST(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return createEmployee(await readJson(request));
  });
}
