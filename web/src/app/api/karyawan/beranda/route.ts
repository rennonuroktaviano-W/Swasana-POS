import { requireEmployee } from "@/server/accounts";
import {
  currentAttendance,
  employeeSchedules,
  monthAttendance,
} from "@/server/attendance";
import { getEmployee } from "@/server/employees";
import { listAnnouncements } from "@/server/hris-settings";
import { respond } from "@/server/http";
import { leaveBalance } from "@/server/leave";
import { addDays, toDay } from "@/utils/date";

/** Semua isi halaman utama aplikasi karyawan dalam satu permintaan. */
export function GET(request: Request) {
  return respond(async () => {
    const id = await requireEmployee(request);
    const today = toDay(new Date());
    const [employee, attendance, schedules, month, balance, announcements] =
      await Promise.all([
        getEmployee(id),
        currentAttendance(id),
        // Mulai kemarin supaya shift malam yang masih berjalan ikut terbawa.
        employeeSchedules(id, addDays(today, -1), addDays(today, 13)),
        monthAttendance(id, today.slice(0, 7)),
        leaveBalance(id, today.slice(0, 4)),
        listAnnouncements(5),
      ]);
    return {
      today,
      employee,
      attendance,
      schedules,
      announcements,
      leaveBalance: balance,
      month: {
        present: month.length,
        lateDays: month.filter((row) => row.lateMinutes > 0).length,
        lateMinutes: month.reduce((sum, row) => sum + row.lateMinutes, 0),
      },
    };
  });
}
