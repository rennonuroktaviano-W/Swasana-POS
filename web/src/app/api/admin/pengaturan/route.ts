import { requireAdmin } from "@/server/accounts";
import { getSettings, saveSettings } from "@/server/hris-settings";
import { readJson, respond } from "@/server/http";

export function GET() {
  return respond(async () => {
    await requireAdmin();
    return getSettings();
  });
}

export function PUT(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return saveSettings(await readJson(request));
  });
}
