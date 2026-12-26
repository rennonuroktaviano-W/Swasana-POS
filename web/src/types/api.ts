export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  /** Dikirim sebagai JSON, kecuali Blob yang dikirim apa adanya. */
  body?: unknown;
};
