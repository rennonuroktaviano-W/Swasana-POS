import type { Metadata } from "next";
import { SettingsPage } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Pengaturan" };

export default function Page() {
  return <SettingsPage />;
}
