import { loginEmployee } from "@/server/accounts";
import { readJson, respond } from "@/server/http";

export function POST(request: Request) {
  return respond(async () => ({
    token: await loginEmployee(await readJson(request)),
  }));
}
