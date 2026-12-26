import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import {
  asRecord,
  requireClock,
  requireId,
  requireInt,
  requireText,
} from "@/server/input";
import type { Announcement, HrisSettings, Shift } from "@/types/hris";

export async function getSettings() {
  const [row] = await database()<HrisSettings[]>`
    select latitude, longitude, radius_m as radius,
      late_tolerance as "lateTolerance", late_fee as "lateFee", shifts
    from hris_settings`;
  return row;
}

export function parseShift(input: unknown): Shift {
  const body = asRecord(input);
  const shift = {
    name: requireText(body.name, 30, "Nama shift"),
    start: requireClock(body.start, "Jam mulai"),
    end: requireClock(body.end, "Jam selesai"),
  };
  if (shift.start === shift.end) {
    throw new RequestError("Jam mulai dan selesai tidak boleh sama.");
  }
  return shift;
}

function requireCoordinate(value: unknown, limit: number) {
  if (typeof value !== "number" || !(Math.abs(value) <= limit)) {
    throw new RequestError("Lokasi toko tidak valid.");
  }
  return value;
}

export async function saveSettings(input: unknown) {
  const body = asRecord(input);
  const isUnset = body.latitude === null && body.longitude === null;
  const latitude = isUnset ? null : requireCoordinate(body.latitude, 90);
  const longitude = isUnset ? null : requireCoordinate(body.longitude, 180);
  if (!Array.isArray(body.shifts) || body.shifts.length > 12) {
    throw new RequestError("Daftar shift tidak valid.");
  }
  const shifts = body.shifts.map(parseShift);
  if (new Set(shifts.map((shift) => shift.name)).size < shifts.length) {
    throw new RequestError("Nama shift tidak boleh kembar.");
  }
  const sql = database();
  await sql`
    update hris_settings set latitude = ${latitude}, longitude = ${longitude},
      radius_m = ${requireInt(body.radius, 20, 1000, "Radius")},
      late_tolerance = ${requireInt(body.lateTolerance, 0, 120, "Toleransi")},
      late_fee = ${requireInt(body.lateFee, 0, 100_000, "Potongan telat")},
      shifts = ${sql.json(shifts)}`;
  return getSettings();
}

/* ---------- Pengumuman ---------- */

export const listAnnouncements = (limit = 50) =>
  database()<Announcement[]>`
    select id, title, body, created_at as "createdAt" from announcements
    order by created_at desc limit ${limit}`;

export async function createAnnouncement(input: unknown) {
  const body = asRecord(input);
  const title = requireText(body.title, 80, "Judul");
  const text = requireText(body.body, 1000, "Isi");
  await database()`
    insert into announcements (title, body) values (${title}, ${text})`;
  return { ok: true };
}

export async function deleteAnnouncement(id: string) {
  await database()`delete from announcements where id = ${requireId(id)}`;
  return { ok: true };
}
