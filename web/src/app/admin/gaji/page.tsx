import type { Metadata } from "next";
import { PayrollBoard } from "@/components/admin/payroll-board";

export const metadata: Metadata = { title: "Gaji" };

export default function Page() {
  return <PayrollBoard />;
}
