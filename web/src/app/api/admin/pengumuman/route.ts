import { requireAdmin } from "@/server/accounts";
import { createAnnouncement, listAnnouncements } from "@/server/hris-settings";
import { readJson, respond } from "@/server/http";

export function GET() {
  return respond(async () => {
    await requireAdmin();
    return listAnnouncements();
  });
}

export function POST(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return createAnnouncement(await readJson(request));
  });
}
