const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(amount: number): string {
  // Nol negatif tidak boleh tampil sebagai "-Rp 0".
  return rupiahFormatter.format(amount || 0);
}
