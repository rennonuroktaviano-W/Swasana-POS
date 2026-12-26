import { requireEmployee } from "@/server/accounts";
import { readJson, respond } from "@/server/http";
import { employeeLeaves, requestLeave } from "@/server/leave";

export function GET(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return employeeLeaves(id);
  });
}

export function POST(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return requestLeave(id, await readJson(request));
  });
}
