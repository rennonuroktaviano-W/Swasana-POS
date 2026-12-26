import { changePin, requireEmployee } from "@/server/accounts";
import { readJson, respond } from "@/server/http";

export function POST(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return changePin(id, await readJson(request));
  });
}
