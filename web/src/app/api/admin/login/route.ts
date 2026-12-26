import { cookies } from "next/headers";
import { ADMIN_COOKIE, ADMIN_SECONDS, loginAdmin } from "@/server/accounts";
import { isHttps, readJson, respond } from "@/server/http";

export function POST(request: Request) {
  return respond(async () => {
    const token = await loginAdmin(await readJson(request));
    (await cookies()).set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: isHttps(request),
      maxAge: ADMIN_SECONDS,
      path: "/",
    });
    return { ok: true };
  });
}

export function DELETE() {
  return respond(async () => {
    (await cookies()).delete(ADMIN_COOKIE);
    return { ok: true };
  });
}
