import { requireAdmin } from "@/server/accounts";
import { listMenuCosts, saveMenuCosts } from "@/server/finance";
import { readJson, respond } from "@/server/http";

export function GET() {
  return respond(async () => {
    await requireAdmin();
    return listMenuCosts();
  });
}

export function PUT(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return saveMenuCosts(await readJson(request));
  });
}
