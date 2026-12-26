import type { Metadata } from "next";
import { LeaveBoard } from "@/components/admin/leave-board";

export const metadata: Metadata = { title: "Cuti & izin" };

export default function Page() {
  return <LeaveBoard />;
}
