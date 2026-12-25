import "server-only";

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
  try {
    return Response.json(await handler());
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
