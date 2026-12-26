import { env } from "@/lib/env";
import type { ApiRequestOptions } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Titik masuk tunggal untuk API. Tanpa alamat dasar, memakai server web ini. */
export async function apiRequest<T>(
  path: string,
  { body, headers, ...options }: ApiRequestOptions = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  const isFile = body instanceof Blob;
  if (body !== undefined && !isFile) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    // Membaca data tidak boleh menunggu tanpa akhir. Kiriman dibiarkan selesai.
    signal: options.method ? undefined : AbortSignal.timeout(20_000),
    ...options,
    headers: requestHeaders,
    body: body === undefined || isFile ? body : JSON.stringify(body),
  });

  const data = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new ApiError(
      data?.error ?? "Server sedang bermasalah. Coba lagi sebentar.",
      response.status,
    );
  }
  return data as T;
}
