import { AdminLogin } from "@/components/admin/admin-login";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminId } from "@/server/accounts";

/** Isi halaman hanya dikirim ke admin yang sudah masuk. */
export async function AdminGate({ children }: { children: React.ReactNode }) {
  return (await getAdminId()) ? (
    <AdminShell>{children}</AdminShell>
  ) : (
    <AdminLogin />
  );
}
