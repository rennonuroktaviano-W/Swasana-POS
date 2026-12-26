import { requireEmployee } from "@/server/accounts";
import { clock, monthAttendance } from "@/server/attendance";
import { readJson, respond } from "@/server/http";
import { requireMonth } from "@/server/input";

export function GET(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return monthAttendance(
      id,
      requireMonth(new URL(request.url).searchParams.get("month")),
    );
  });
}

export function POST(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    return clock(id, await readJson(request));
  });
}
