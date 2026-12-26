import type { Metadata } from "next";
import { FinanceBoard } from "@/components/admin/finance-board";

export const metadata: Metadata = { title: "Keuangan" };

export default function Page() {
  return <FinanceBoard />;
}
