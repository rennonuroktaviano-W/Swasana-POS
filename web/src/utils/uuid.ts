/** crypto.randomUUID hanya ada di HTTPS, sedangkan HP bisa memakai http di Wi-Fi toko. */
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return [4, 2, 2, 2, 6]
    .map((length) => hex.splice(0, length).join(""))
    .join("-");
}
