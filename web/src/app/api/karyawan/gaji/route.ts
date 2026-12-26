import { requireEmployee } from "@/server/accounts";
import { respond } from "@/server/http";
import { employeePayslips } from "@/server/payroll";

export function GET(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return employeePayslips(id);
  });
}
