import { isCashier } from "@/server/auth";
import { LoginForm } from "@/components/pos/login-form";

/** Menampilkan isi hanya untuk kasir yang sudah masuk. */
export async function CashierGate({
  render,
}: {
  render: () => React.ReactNode;
}) {
  return (await isCashier()) ? render() : <LoginForm />;
}
