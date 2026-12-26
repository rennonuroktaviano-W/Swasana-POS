import type { Metadata } from "next";
import { AttendanceBoard } from "@/components/admin/attendance-board";

export const metadata: Metadata = { title: "Absensi" };

export default function Page() {
  return <AttendanceBoard />;
}
