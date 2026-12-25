export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  /** Data yang dikirim sebagai JSON. */
  body?: unknown;
};
