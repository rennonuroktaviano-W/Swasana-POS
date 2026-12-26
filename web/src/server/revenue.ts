import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import { requireDay } from "@/server/input";
import type { RevenueReport } from "@/types/hris";
import { addDays, daysBetween, toDay } from "@/utils/date";

/** Omzet dihitung dari pesanan yang sudah dibayar, per tanggal pesanan. */
export async function getRevenue(
  fromInput: string | null,
  toInput: string | null,
): Promise<RevenueReport> {
  const from = requireDay(fromInput);
  const to = requireDay(toInput);
  const length = daysBetween(from, to);
  if (length < 1 || length > 366) throw new RequestError("Rentang tanggal tidak valid.");

  const sql = database();
  const paid = sql`payment is not null and status <> 'batal'`;
  const inRange = sql`${paid} and day between ${from} and ${to}`;
  const today = toDay(new Date());

  const [days, [previous], hours, methods, items, [team]] = await Promise.all([
    sql`select day, sum(total)::float8 as revenue, count(*)::int as transactions
      from orders where ${inRange} group by day`,
    sql`select coalesce(sum(total), 0)::float8 as revenue from orders
      where ${paid} and day between ${addDays(from, -length)} and ${addDays(from, -1)}`,
    sql`select extract(hour from created_at at time zone 'Asia/Jakarta')::int as hour,
        count(*)::int as transactions
      from orders where ${inRange} group by 1 order by 1`,
    sql`select payment->>'method' as method, sum(total)::float8 as revenue,
        count(*)::int as transactions
      from orders where ${inRange} group by 1 order by 2 desc`,
    sql`select item->>'name' as name, sum((item->>'qty')::int)::int as qty,
        sum((item->>'qty')::int * (item->>'price')::int)::float8 as revenue
      from orders, jsonb_array_elements(items) item
      where ${inRange} group by 1 order by 2 desc, 3 desc limit 10`,
    sql`select
      (select count(*)::int from employees where active) as employees,
      (select count(*)::int from attendance where day = ${today}) as present,
      (select count(*)::int from schedules s join employees e on e.id = s.employee_id
        where s.day = ${today} and e.active) as scheduled,
      (select count(*)::int from leave_requests where status = 'menunggu') as "pendingLeave"`,
  ]);

  const byDay = new Map(days.map((row) => [row.day, row]));
  const filled = Array.from({ length }, (_, index) => {
    const day = addDays(from, index);
    const row = byDay.get(day);
    return {
      day,
      revenue: row?.revenue ?? 0,
      transactions: row?.transactions ?? 0,
    };
  });
  return {
    revenue: filled.reduce((sum, row) => sum + row.revenue, 0),
    transactions: filled.reduce((sum, row) => sum + row.transactions, 0),
    previousRevenue: previous.revenue,
    days: filled,
    hours,
    methods,
    items,
    team,
  } as unknown as RevenueReport;
}
