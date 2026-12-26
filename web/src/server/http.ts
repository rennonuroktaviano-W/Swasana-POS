import "server-only";
import { connection } from "next/server";

/** Kesalahan yang pesannya aman ditampilkan ke pengguna. */
export class RequestError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
  ) {
    super(message);
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new RequestError("Data yang dikirim tidak valid.");
  }
}

export async function respond(handler: () => unknown): Promise<Response> {
  // Di luar try supaya Next.js tahu rute API tidak boleh dirender saat build.
  await connection();
  try {
    const result = await handler();
    return result instanceof Response ? result : Response.json(result);
  } catch (error) {
    if (error instanceof RequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json(
      { error: "Server sedang bermasalah. Coba lagi sebentar." },
      { status: 500 },
    );
  }
}

/** Di balik proxy Vercel, alamat asli ada di header. */
export const isHttps = (request: Request) =>
  (
    request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol
  ).startsWith("https");

export const jpegResponse = (image: Buffer) =>
  new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
