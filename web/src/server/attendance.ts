import "server-only";
import { database } from "@/server/database";
import { getSettings, parseShift } from "@/server/hris-settings";
import { RequestError } from "@/server/http";
import { asRecord, requireClock, requireDay, requireId } from "@/server/input";
import type {
  Attendance,
  AttendanceRow,
  Schedule,
  Shift,
} from "@/types/hris";
import { addDays, lastDayOf, toDay } from "@/utils/date";

const MAX_PHOTO_BYTES = 400_000;
const MAX_ACCURACY_M = 100;
/** Absen pulang masih menutup absen masuk kemarin untuk shift malam. */
const MAX_SHIFT_HOURS = 18;

const columns = () => database()`
  a.id, a.day, a.clock_in as "clockIn", a.clock_out as "clockOut",
  a.late_minutes as "lateMinutes", a.in_distance as "inDistance",
  a.out_distance as "outDistance", a.corrected`;

const wib = (day: string, clock: string) => new Date(`${day}T${clock}:00+07:00`);

function lateMinutes(shift: Shift | undefined, day: string, at: Date, tolerance: number) {
  if (!shift) return 0;
  const late = Math.floor((+at - +wib(day, shift.start)) / 60_000);
  return late > tolerance ? late : 0;
}

/* ---------- Jadwal ---------- */

const shiftColumns = () => database()`
  employee_id as "employeeId", day, shift as name,
  start_time as start, end_time as "end"`;

export const listSchedules = (from: string, to: string) =>
  database()<Schedule[]>`
    select ${shiftColumns()} from schedules
    where day between ${from} and ${to} order by day`;

export const employeeSchedules = (id: string, from: string, to: string) =>
  database()<Schedule[]>`
    select ${shiftColumns()} from schedules
    where employee_id = ${id} and day between ${from} and ${to} order by day`;

export async function saveSchedule(input: unknown) {
  const body = asRecord(input);
  const id = requireId(body.employeeId);
  if (!Array.isArray(body.days) || !body.days.length || body.days.length > 31) {
    throw new RequestError("Pilih tanggal jadwal.");
  }
  const days = [...new Set(body.days.map((day) => requireDay(day)))];
  const sql = database();
  if (body.shift === null) {
    await sql`delete from schedules where employee_id = ${id} and day in ${sql(days)}`;
    return { ok: true };
  }
  const shift = parseShift(body.shift);
  const rows = days.map((day) => ({
    employee_id: id,
    day,
    shift: shift.name,
    start_time: shift.start,
    end_time: shift.end,
  }));
  await sql`
    insert into schedules ${sql(rows)}
    on conflict (employee_id, day) do update set shift = excluded.shift,
      start_time = excluded.start_time, end_time = excluded.end_time`;
  return { ok: true };
}

/* ---------- Absen dari aplikasi karyawan ---------- */

function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) *
      Math.cos(lat2 * rad) *
      Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a));
}

function parsePhoto(value: unknown) {
  if (typeof value !== "string" || !value) throw new RequestError("Foto wajib diambil.");
  if (value.length > MAX_PHOTO_BYTES * 1.4) {
    throw new RequestError("Ukuran foto terlalu besar.", 413);
  }
  const image = Buffer.from(value, "base64");
  if (image[0] !== 0xff || image[1] !== 0xd8 || image[2] !== 0xff) {
    throw new RequestError("Foto tidak valid.");
  }
  return image;
}

async function checkLocation(body: Record<string, unknown>) {
  const { latitude, longitude, radius } = await getSettings();
  if (latitude === null || longitude === null) {
    throw new RequestError("Lokasi toko belum diatur. Hubungi admin.", 409);
  }
  const { lat, lng, accuracy } = body;
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    typeof accuracy !== "number" ||
    !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && accuracy >= 0)
  ) {
    throw new RequestError("Lokasi tidak terbaca. Nyalakan GPS.");
  }
  if (body.mocked === true) {
    throw new RequestError("Matikan aplikasi lokasi palsu lalu coba lagi.");
  }
  if (accuracy > MAX_ACCURACY_M) {
    throw new RequestError("GPS belum akurat. Tunggu sebentar di dekat jendela atau luar ruangan.");
  }
  const distance = Math.round(distanceMeters(latitude, longitude, lat, lng));
  if (distance > radius) {
    throw new RequestError(
      `Kamu berjarak ${distance.toLocaleString("id-ID")} m dari toko. Absen hanya bisa dalam ${radius} m.`,
    );
  }
  return distance;
}

const openAttendance = (id: string) => database()`
  a.employee_id = ${id} and a.clock_out is null
  and a.clock_in > now() - make_interval(hours => ${MAX_SHIFT_HOURS})`;

/** Absen yang sedang berjalan, atau absen hari ini jika sudah pulang. */
export async function currentAttendance(id: string) {
  const [row] = await database()<Attendance[]>`
    select ${columns()} from attendance a
    where (${openAttendance(id)})
      or (a.employee_id = ${id} and a.day = ${toDay(new Date())})
    order by (a.clock_out is null) desc, a.day desc limit 1`;
  return row ?? null;
}

export async function clock(id: string, input: unknown) {
  const body = asRecord(input);
  const isIn = body.kind === "masuk";
  if (!isIn && body.kind !== "pulang") throw new RequestError("Jenis absen tidak valid.");
  const photo = parsePhoto(body.photo);
  const distance = await checkLocation(body);
  const now = new Date();
  const day = toDay(now);
  const { lateTolerance } = await getSettings();
  const [shift] = await employeeSchedules(id, day, day);

  return database().begin(async (sql) => {
    await sql`select pg_advisory_xact_lock(hashtext(${`absen:${id}`}))`;
    const [open] = await sql`select a.id from attendance a where ${openAttendance(id)}`;
    if (isIn && open) throw new RequestError("Kamu masih tercatat bekerja.", 409);
    if (!isIn && !open) throw new RequestError("Kamu belum absen masuk.", 409);
    const [row] = isIn
      ? await sql<Attendance[]>`
          insert into attendance as a
            (employee_id, day, clock_in, late_minutes, in_distance)
          values (${id}, ${day}, ${now},
            ${lateMinutes(shift, day, now, lateTolerance)}, ${distance})
          on conflict (employee_id, day) do nothing
          returning ${columns()}`
      : await sql<Attendance[]>`
          update attendance a set clock_out = ${now}, out_distance = ${distance}
          where a.id = ${open.id} returning ${columns()}`;
    if (!row) throw new RequestError("Kamu sudah absen hari ini.", 409);
    await sql`
      insert into attendance_photos (attendance_id, kind, image)
      values (${row.id}, ${isIn ? "masuk" : "pulang"}, ${photo})
      on conflict (attendance_id, kind) do update set image = excluded.image`;
    await sql`
      delete from attendance_photos where created_at < now() - interval '60 days'`;
    return row;
  });
}

export const monthAttendance = (id: string, month: string) =>
  database()<Attendance[]>`
    select ${columns()} from attendance a
    where a.employee_id = ${id} and a.day between ${`${month}-01`} and ${lastDayOf(month)}
    order by a.day desc`;

/* ---------- Admin ---------- */

export async function dayAttendance(day: string): Promise<AttendanceRow[]> {
  const rows = await database()`
    select e.id as "employeeId", e.name, e.position,
      s.shift, s.start_time, s.end_time, l.type as leave,
      a.id as attendance_id, ${columns()},
      array(select kind from attendance_photos p
        where p.attendance_id = a.id order by kind) as photos
    from employees e
    left join schedules s on s.employee_id = e.id and s.day = ${day}
    left join attendance a on a.employee_id = e.id and a.day = ${day}
    left join lateral (
      select type from leave_requests l where l.employee_id = e.id
        and l.status = 'disetujui' and ${day} between l.start_day and l.end_day
      limit 1) l on true
    where e.active or a.id is not null
    order by s.start_time nulls last, e.name`;
  return rows.map(
    ({ employeeId, name, position, shift, start_time, end_time, leave, attendance_id, ...rest }) => ({
      employeeId,
      name,
      position,
      leave,
      shift: shift && { name: shift, start: start_time, end: end_time },
      attendance: attendance_id && (rest as NonNullable<AttendanceRow["attendance"]>),
    }),
  );
}

/** Admin mengisi absen yang terlupa atau membetulkan jamnya. */
export async function correctAttendance(input: unknown) {
  const body = asRecord(input);
  const id = requireId(body.employeeId);
  const day = requireDay(body.day);
  const sql = database();
  if (body.clockIn === null) {
    await sql`delete from attendance where employee_id = ${id} and day = ${day}`;
    return { ok: true };
  }
  const start = requireClock(body.clockIn, "Jam masuk");
  const clockIn = wib(day, start);
  let clockOut: Date | null = null;
  if (body.clockOut !== null) {
    const end = requireClock(body.clockOut, "Jam pulang");
    clockOut = wib(end <= start ? addDays(day, 1) : day, end);
  }
  if (+clockIn > Date.now() || (clockOut && +clockOut > Date.now())) {
    throw new RequestError("Jam absen belum lewat.");
  }
  const { lateTolerance } = await getSettings();
  const [shift] = await employeeSchedules(id, day, day);
  await sql`
    insert into attendance (employee_id, day, clock_in, clock_out, late_minutes, corrected)
    values (${id}, ${day}, ${clockIn}, ${clockOut},
      ${lateMinutes(shift, day, clockIn, lateTolerance)}, true)
    on conflict (employee_id, day) do update set clock_in = excluded.clock_in,
      clock_out = excluded.clock_out, late_minutes = excluded.late_minutes,
      corrected = true`;
  return { ok: true };
}

export async function getPhoto(id: string, kind: string | null) {
  const [row] = await database()`
    select image from attendance_photos
    where attendance_id = ${requireId(id)} and kind = ${kind}`;
  if (!row) throw new RequestError("Foto tidak ditemukan.", 404);
  return row.image as Buffer;
}
