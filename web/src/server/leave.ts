import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import {
  asRecord,
  asText,
  requireDay,
  requireId,
  requireOneOf,
  requireText,
} from "@/server/input";
import type { Leave, LeaveRow } from "@/types/hris";
import { addDays, daysBetween, toDay } from "@/utils/date";

const columns = () => database()`
  l.id, l.type, l.start_day as "startDay", l.end_day as "endDay", l.reason,
  l.status, l.note, l.created_at as "createdAt"`;

export const employeeLeaves = (id: string) =>
  database()<Leave[]>`
    select ${columns()} from leave_requests l
    where l.employee_id = ${id} order by l.start_day desc limit 60`;

/** Sisa cuti tahun itu, dikurangi juga oleh pengajuan yang menunggu. Izin dan sakit tidak mengurangi jatah. */
export async function leaveBalance(id: string, year: string) {
  const [row] = await database()`
    select leave_quota - coalesce((
      select sum(least(l.end_day, ${`${year}-12-31`})::date
        - greatest(l.start_day, ${`${year}-01-01`})::date + 1)
      from leave_requests l
      where l.employee_id = e.id and l.type = 'cuti' and l.status <> 'ditolak'
        and l.start_day <= ${`${year}-12-31`} and l.end_day >= ${`${year}-01-01`}
    ), 0)::int as balance
    from employees e where e.id = ${id}`;
  return (row?.balance ?? 0) as number;
}

export async function requestLeave(id: string, input: unknown) {
  const body = asRecord(input);
  const type = requireOneOf(body.type, ["cuti", "izin", "sakit"], "Jenis pengajuan");
  const start = requireDay(body.startDay, "Tanggal mulai");
  const end = requireDay(body.endDay, "Tanggal selesai");
  const reason = requireText(body.reason, 300, "Alasan");
  const today = toDay(new Date());
  const length = daysBetween(start, end);
  if (length < 1) throw new RequestError("Tanggal selesai harus setelah tanggal mulai.");
  if (length > 30) throw new RequestError("Maksimal 30 hari per pengajuan.");
  // Surat sakit sering baru diajukan setelah masuk lagi.
  if (start < (type === "sakit" ? addDays(today, -7) : today)) {
    throw new RequestError("Tanggal mulai sudah lewat.");
  }
  if (start.slice(0, 4) !== end.slice(0, 4)) {
    throw new RequestError("Pisahkan pengajuan yang melewati pergantian tahun.");
  }
  if (type === "cuti" && length > (await leaveBalance(id, start.slice(0, 4)))) {
    throw new RequestError("Sisa cutimu tidak cukup.");
  }
  return database().begin(async (sql) => {
    await sql`select pg_advisory_xact_lock(hashtext(${`cuti:${id}`}))`;
    const [clash] = await sql`
      select 1 from leave_requests where employee_id = ${id}
        and status <> 'ditolak' and start_day <= ${end} and end_day >= ${start}`;
    if (clash) throw new RequestError("Sudah ada pengajuan di tanggal itu.", 409);
    const [row] = await sql<Leave[]>`
      insert into leave_requests as l (employee_id, type, start_day, end_day, reason)
      values (${id}, ${type}, ${start}, ${end}, ${reason}) returning ${columns()}`;
    return row;
  });
}

export async function cancelLeave(employeeId: string, id: string) {
  const [row] = await database()`
    delete from leave_requests where id = ${requireId(id)}
      and employee_id = ${employeeId} and status = 'menunggu' returning id`;
  if (!row) throw new RequestError("Pengajuan ini sudah diproses.", 409);
  return { ok: true };
}

export const listLeaves = () =>
  database()<LeaveRow[]>`
    select ${columns()}, e.name, e.position
    from leave_requests l join employees e on e.id = l.employee_id
    order by (l.status = 'menunggu') desc, l.created_at desc limit 200`;

export async function decideLeave(id: string, input: unknown) {
  const body = asRecord(input);
  const status = requireOneOf(body.status, ["disetujui", "ditolak"], "Keputusan");
  const [row] = await database()`
    update leave_requests l
    set status = ${status}, note = ${asText(body.note, 200)}
    where id = ${requireId(id)} and (status = 'menunggu'
      or (status = 'disetujui' and ${status} = 'ditolak')) returning id`;
  if (!row) throw new RequestError("Pengajuan ini baru saja berubah.", 409);
  return { ok: true };
}
