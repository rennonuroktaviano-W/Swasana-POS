import type { Metadata } from "next";
import { EmployeeList } from "@/components/admin/employee-list";

export const metadata: Metadata = { title: "Karyawan" };

export default function Page() {
  return <EmployeeList />;
}
