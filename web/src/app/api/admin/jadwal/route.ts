import { requireAdmin } from "@/server/accounts";
import { listSchedules, saveSchedule } from "@/server/attendance";
import { readJson, respond } from "@/server/http";
import { requireDay } from "@/server/input";

export function GET(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return listSchedules(
      requireDay(new URL(request.url).searchParams.get("from")),
      requireDay(new URL(request.url).searchParams.get("to")),
    );
  });
}

export function PUT(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return saveSchedule(await readJson(request));
  });
}
