"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { DataState, PageTitle } from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { useResource } from "@/hooks/use-resource";
import { apiRequest } from "@/services/api-client";
import type { Employee, HrisSettings, Schedule, Shift } from "@/types/hris";
import { addDays, formatDay, mondayOf, toDay } from "@/utils/date";

const shiftTime = ({ start, end }: Shift) =>
  `${start.replace(":", ".")}–${end.replace(":", ".")}`;

export function ScheduleBoard() {
  const { send, busy } = useAdmin();
  const [today] = useState(() => toDay(new Date()));
  const [monday, setMonday] = useState(() => mondayOf(today));
  const [brushName, setBrushName] = useState<string | null>(null);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const employees = useResource<Employee[]>("/api/admin/karyawan");
  const settings = useResource<HrisSettings>("/api/admin/pengaturan");
  const schedules = useResource<Schedule[]>(
    `/api/admin/jadwal?from=${monday}&to=${days[6]}`,
  );

  const active = employees.data?.filter((employee) => employee.active);
  const shifts = settings.data?.shifts ?? [];
  const brush =
    brushName === "Libur"
      ? null
      : (shifts.find((shift) => shift.name === brushName) ?? shifts[0] ?? null);
  const find = (employeeId: string, day: string) =>
    schedules.data?.find((row) => row.employeeId === employeeId && row.day === day);

  async function paint(employeeId: string, day: string) {
    await send("/api/admin/jadwal", "PUT", { employeeId, days: [day], shift: brush });
    void schedules.refresh();
  }

  async function copyLastWeek() {
    if (!window.confirm("Salin jadwal pekan lalu ke pekan ini? Jadwal di tanggal yang sama akan diganti.")) return;
    const previous = await apiRequest<Schedule[]>(
      `/api/admin/jadwal?from=${addDays(monday, -7)}&to=${addDays(monday, -1)}`,
    ).catch(() => []);
    const groups = new Map<string, { employeeId: string; shift: Shift; days: string[] }>();
    for (const { employeeId, day, name, start, end } of previous) {
      if (!active?.some((employee) => employee.id === employeeId)) continue;
      const key = [employeeId, name, start, end].join("|");
      const group = groups.get(key) ?? { employeeId, shift: { name, start, end }, days: [] };
      group.days.push(addDays(day, 7));
      groups.set(key, group);
    }
    if (!groups.size) {
      window.alert("Tidak ada jadwal di pekan lalu.");
      return;
    }
    for (const group of groups.values()) {
      if (!(await send("/api/admin/jadwal", "PUT", group))) break;
    }
    void schedules.refresh();
  }

  return (
    <>
      <PageTitle title="Jadwal">
        <Button variant="outline" onClick={() => setMonday(addDays(monday, -7))} aria-label="Pekan sebelumnya">
          ‹
        </Button>
        <Button variant="outline" onClick={() => setMonday(mondayOf(today))}>
          Pekan ini
        </Button>
        <Button variant="outline" onClick={() => setMonday(addDays(monday, 7))} aria-label="Pekan berikutnya">
          ›
        </Button>
      </PageTitle>

      {!active || !schedules.data || !settings.data ? (
        <DataState error={employees.error ?? schedules.error ?? settings.error} />
      ) : !active.length ? (
        <DataState empty="Tambahkan karyawan dulu, lalu susun jadwalnya di sini." />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="w-full text-sm text-muted">
              Pilih shift, lalu sentuh kotak di tabel untuk mengisinya.
            </p>
            {[...shifts, null].map((shift) => {
              const isOn = brush?.name === shift?.name;
              return (
                <button
                  key={shift?.name ?? "Libur"}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() => setBrushName(shift?.name ?? "Libur")}
                  className={`min-h-11 rounded-full border-[1.5px] px-4 text-sm font-semibold ${isOn ? "border-brand bg-brand text-white" : "border-line bg-card"}`}
                >
                  {shift ? `${shift.name} ${shiftTime(shift)}` : "Libur"}
                </button>
              );
            })}
            <button
              type="button"
              disabled={busy}
              onClick={copyLastWeek}
              className="ml-auto min-h-11 text-sm font-semibold text-brand underline underline-offset-4"
            >
              Salin pekan lalu
            </button>
          </div>
          <div className="overflow-x-auto rounded-3xl border-2 border-brand bg-card">
            <table className="w-full min-w-[52rem] table-fixed border-collapse text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-36 bg-card p-3 text-left">Karyawan</th>
                  {days.map((day) => (
                    <th
                      key={day}
                      scope="col"
                      className={`p-3 font-semibold ${day === today ? "text-brand" : ""}`}
                    >
                      {formatDay(day)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {active.map((employee) => (
                  <tr key={employee.id} className="border-t border-line">
                    <th scope="row" className="sticky left-0 z-10 bg-card p-3 text-left font-semibold">
                      {employee.name}
                      <span className="block text-xs font-normal text-muted">{employee.position}</span>
                    </th>
                    {days.map((day) => {
                      const shift = find(employee.id, day);
                      return (
                        <td key={day} className="p-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => paint(employee.id, day)}
                            aria-label={`${employee.name}, ${formatDay(day)}: ${shift ? `${shift.name} ${shiftTime(shift)}` : "libur"}`}
                            className={`min-h-14 w-full rounded-xl px-1 transition active:scale-95 ${shift ? "bg-rose text-brand-deep" : "bg-paper text-muted hover:bg-line"}`}
                          >
                            {shift ? (
                              <>
                                <b className="block">{shift.name}</b>
                                <span className="text-xs">{shiftTime(shift)}</span>
                              </>
                            ) : (
                              "Libur"
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
