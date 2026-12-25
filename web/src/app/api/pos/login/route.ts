import { cookies } from "next/headers";
import {
  createSession,
  isPinValid,
  SESSION_COOKIE,
  SESSION_SECONDS,
} from "@/server/auth";
import { readJson, RequestError, respond } from "@/server/http";

const MAX_FAILURES = 10;
const WINDOW_MS = 60_000;
let failures: number[] = [];

export function POST(request: Request) {
  return respond(async () => {
    const now = Date.now();
    failures = failures.filter((time) => now - time < WINDOW_MS);
    if (failures.length >= MAX_FAILURES) {
      throw new RequestError("Terlalu banyak percobaan. Tunggu satu menit.", 429);
    }

    const body = (await readJson(request)) as { pin?: unknown } | null;
    if (typeof body?.pin !== "string" || !isPinValid(body.pin)) {
      failures.push(now);
      throw new RequestError("PIN salah.", 401);
    }

    const isHttps =
      (request.headers.get("x-forwarded-proto") ??
        new URL(request.url).protocol) .startsWith("https");
    (await cookies()).set(SESSION_COOKIE, createSession(), {
      httpOnly: true,
      sameSite: "strict",
      secure: isHttps,
      maxAge: SESSION_SECONDS,
      path: "/",
    });
    return { ok: true };
  });
}

export function DELETE() {
  return respond(async () => {
    (await cookies()).delete(SESSION_COOKIE);
    return { ok: true };
  });
}
