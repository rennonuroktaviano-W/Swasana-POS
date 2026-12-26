import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import { asRecord, asText, requireId, requireInt, requireMonth } from "@/server/input";
import type { PayrollRow, Payslip } from "@/types/hris";
import { lastDayOf, toDay } from "@/utils/date";

const columns = () => database()`
  p.id, p.month, p.pay_type as "payType", p.pay_amount as "payAmount",
  p.days_present as "daysPresent", p.late_minutes as "lateMinutes", p.base,
  p.late_deduction as "lateDeduction", p.bonus, p.deduction, p.note,
  greatest(0, p.base + p.bonus - p.late_deduction - p.deduction) as total,
  p.paid_at as "paidAt"`;

export const listPayroll = (month: string) =>
  database()<PayrollRow[]>`
    select ${columns()}, e.id as "employeeId", e.name, e.position, (
      select count(*)::int from schedules s
      where s.employee_id = e.id and s.day between ${`${month}-01`} and ${lastDayOf(month)}
        and s.day < ${toDay(new Date())}
        and not exists (select 1 from attendance a
          where a.employee_id = e.id and a.day = s.day)
        and not exists (select 1 from leave_requests l
          where l.employee_id = e.id and l.status = 'disetujui'
            and s.day between l.start_day and l.end_day)
    ) as "absentDays"
    from payrolls p join employees e on e.id = p.employee_id
    where p.month = ${month} order by e.name`;

/** Menghitung ulang dari absensi. Gaji yang sudah dibayar tidak disentuh. */
export async function calculatePayroll(input: unknown) {
  const month = requireMonth(asRecord(input).month);
  if (month > toDay(new Date()).slice(0, 7)) {
    throw new RequestError("Bulan itu belum berjalan.");
  }
  await database()`
    insert into payrolls (employee_id, month, pay_type, pay_amount, days_present,
      late_minutes, base, late_deduction)
    select e.id, ${month}, e.pay_type, e.pay_amount, t.days, t.late,
      case e.pay_type when 'harian' then e.pay_amount * t.days else e.pay_amount end,
      t.late * (select late_fee from hris_settings)
    from employees e
    cross join lateral (
      select count(*)::int as days, coalesce(sum(late_minutes), 0)::int as late
      from attendance a where a.employee_id = e.id
        and a.day between ${`${month}-01`} and ${lastDayOf(month)}) t
    where e.joined_on <= ${lastDayOf(month)} and (e.active or t.days > 0)
    on conflict (employee_id, month) do update set pay_type = excluded.pay_type,
      pay_amount = excluded.pay_amount, days_present = excluded.days_present,
      late_minutes = excluded.late_minutes, base = excluded.base,
      late_deduction = excluded.late_deduction
    where payrolls.paid_at is null`;
  return listPayroll(month);
}

export async function updatePayroll(id: string, input: unknown) {
  const body = asRecord(input);
  const sql = database();
  const [row] =
    typeof body.paid === "boolean"
      ? await sql`
          update payrolls set paid_at = ${body.paid ? new Date() : null}
          where id = ${requireId(id)} and (paid_at is null) = ${body.paid}
          returning id`
      : await sql`
          update payrolls set
            bonus = ${requireInt(body.bonus, 0, 100_000_000, "Bonus")},
            deduction = ${requireInt(body.deduction, 0, 100_000_000, "Potongan")},
            note = ${asText(body.note, 200)}
          where id = ${requireId(id)} and paid_at is null returning id`;
  if (!row) throw new RequestError("Data gaji ini baru saja berubah.", 409);
  return { ok: true };
}

/** Karyawan hanya melihat slip yang sudah dibayar. */
export const employeePayslips = (id: string) =>
  database()<Payslip[]>`
    select ${columns()} from payrolls p
    where p.employee_id = ${id} and p.paid_at is not null
    order by p.month desc limit 24`;
