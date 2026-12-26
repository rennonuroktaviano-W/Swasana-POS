import { cookies } from "next/headers";
import {
  createSession,
  isPinValid,
  SESSION_COOKIE,
  SESSION_SECONDS,
} from "@/server/auth";
import { readJson, RequestError, respond } from "@/server/http";
import { checkLoginLimit, recordLoginFailure } from "@/server/login-limit";

export function POST(request: Request) {
  return respond(async () => {
    await checkLoginLimit();
    const body = (await readJson(request)) as { pin?: unknown } | null;
    if (typeof body?.pin !== "string" || !isPinValid(body.pin)) {
      await recordLoginFailure();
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
