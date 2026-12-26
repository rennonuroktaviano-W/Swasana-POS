import { requireAdmin } from "@/server/accounts";
import { correctAttendance, dayAttendance } from "@/server/attendance";
import { readJson, respond } from "@/server/http";
import { requireDay } from "@/server/input";

export function GET(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return dayAttendance(
      requireDay(new URL(request.url).searchParams.get("day")),
    );
  });
}

export function PUT(request: Request) {
  return respond(async () => {
    await requireAdmin();
    return correctAttendance(await readJson(request));
  });
}
