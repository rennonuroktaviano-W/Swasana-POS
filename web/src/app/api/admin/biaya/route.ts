import { requireAdmin } from "@/server/accounts";
import { createExpense } from "@/server/finance";
import { readJson, respond } from "@/server/http";

export function POST(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return createExpense(await readJson(request));
  });
}
