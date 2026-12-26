import type { Metadata } from "next";
import { RevenueDashboard } from "@/components/admin/revenue-dashboard";

export const metadata: Metadata = { title: "Omzet" };

export default function Page() {
  return <RevenueDashboard />;
}
