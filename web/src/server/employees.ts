import "server-only";
import { database } from "@/server/database";
import { RequestError } from "@/server/http";
import {
  asRecord,
  asText,
  requireDay,
  requireInt,
  requireOneOf,
  requireText,
} from "@/server/input";
import { hashSecret, randomPin } from "@/server/password";
import type { Employee, EmployeeInput } from "@/types/hris";

const columns = () => database()`
  id, code, name, phone, position, pay_type as "payType",
  pay_amount as "payAmount", leave_quota as "leaveQuota",
  joined_on as "joinedOn", active`;

export const listEmployees = () =>
  database()<Employee[]>`
    select ${columns()} from employees order by active desc, name`;

export async function getEmployee(id: string) {
  const [employee] = await database()<Employee[]>`
    select ${columns()} from employees where id = ${id}`;
  if (!employee) throw new RequestError("Karyawan tidak ditemukan.", 404);
  return employee;
}

function parseEmployee(input: unknown): EmployeeInput {
  const body = asRecord(input);
  return {
    name: requireText(body.name, 60, "Nama"),
    phone: asText(body.phone, 20),
    position: requireText(body.position, 40, "Jabatan"),
    payType: requireOneOf(body.payType, ["bulanan", "harian"], "Jenis gaji"),
    payAmount: requireInt(body.payAmount, 0, 100_000_000, "Gaji"),
    leaveQuota: requireInt(body.leaveQuota, 0, 60, "Jatah cuti"),
    joinedOn: requireDay(body.joinedOn, "Tanggal masuk"),
  };
}

export async function createEmployee(input: unknown) {
  const data = parseEmployee(input);
  const pin = randomPin();
  const pinHash = await hashSecret(pin);
  return database().begin(async (sql) => {
    // Kode berurutan, jadi pembuatan bersamaan harus bergantian.
    await sql`select pg_advisory_xact_lock(hashtext('employees'))`;
    const [row] = await sql`
      insert into employees (code, name, phone, position, pay_type, pay_amount,
        leave_quota, joined_on, pin_hash)
      select 'SW' || lpad((coalesce(max(substr(code, 3)::int), 0) + 1)::text, 3, '0'),
        ${data.name}, ${data.phone}, ${data.position}, ${data.payType},
        ${data.payAmount}::int, ${data.leaveQuota}::int, ${data.joinedOn}, ${pinHash}
      from employees
      returning code`;
    return { code: row.code as string, pin };
  });
}

export async function updateEmployee(id: string, input: unknown) {
  const body = asRecord(input);
  const sql = database();
  if (typeof body.active === "boolean") {
    // Menonaktifkan juga mengeluarkan karyawan dari aplikasinya.
    await sql`
      update employees
      set active = ${body.active}, session_version = session_version + 1
      where id = ${id}`;
  } else {
    const data = parseEmployee(input);
    await sql`
      update employees set name = ${data.name}, phone = ${data.phone},
        position = ${data.position}, pay_type = ${data.payType},
        pay_amount = ${data.payAmount}, leave_quota = ${data.leaveQuota},
        joined_on = ${data.joinedOn}
      where id = ${id}`;
  }
  return getEmployee(id);
}
