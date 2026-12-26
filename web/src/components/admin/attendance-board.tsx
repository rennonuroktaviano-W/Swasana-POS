"use client";

import Image from "next/image";
import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { Badge, DataState, Field, inputClass, PageTitle } from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { useResource } from "@/hooks/use-resource";
import type { AttendanceRow } from "@/types/hris";
import { formatDay, formatTime, toClock, toDay } from "@/utils/date";

const leaveLabel = { cuti: "Cuti", izin: "Izin", sakit: "Sakit" };

function StatusBadge({ row, isPast }: { row: AttendanceRow; isPast: boolean }) {
  const { attendance, leave, shift } = row;
  if (attendance?.lateMinutes) {
    return <Badge tone="rose">Telat {attendance.lateMinutes} menit</Badge>;
  }
  if (attendance) return <Badge tone="calm">Hadir</Badge>;
  if (leave) return <Badge tone="calm">{leaveLabel[leave]}</Badge>;
  if (!shift) return <Badge tone="calm">Libur</Badge>;
  return isPast ? (
    <Badge tone="brand">Tidak masuk</Badge>
  ) : (
    <Badge tone="calm">Belum absen</Badge>
  );
}

function AttendanceDialog({
  row,
  day,
  onDone,
  onClose,
}: {
  row: AttendanceRow;
  day: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const { send, busy } = useAdmin();
  const { attendance, shift } = row;
  const [clockIn, setClockIn] = useState(
    attendance ? toClock(attendance.clockIn) : (shift?.start ?? "09:00"),
  );
  const [clockOut, setClockOut] = useState(
    attendance?.clockOut ? toClock(attendance.clockOut) : "",
  );

  async function save(body: { clockIn: string | null; clockOut?: string | null }, message: string) {
    if (await send("/api/admin/absensi", "PUT", { employeeId: row.employeeId, day, ...body }, message)) onDone();
  }

  return (
    <Dialog label={`Absensi ${row.name}`} onClose={onClose}>
      <h2 className="font-display text-2xl text-brand">{row.name}</h2>
      <p className="text-sm text-muted">{formatDay(day)}</p>
      {attendance && attendance.photos.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {attendance.photos.map((kind) => (
            <figure key={kind}>
              <Image
                src={`/api/admin/absensi/${attendance.id}/foto?jenis=${kind}`}
                alt={`Foto absen ${kind} ${row.name}`}
                width={240}
                height={320}
                unoptimized
                className="aspect-3/4 w-full rounded-2xl bg-line object-cover"
              />
              <figcaption className="mt-1 text-center text-xs text-muted capitalize">{kind}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save({ clockIn, clockOut: clockOut || null }, "Absensi tersimpan.");
        }}
        className="mt-5 grid gap-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Jam masuk">
            <input
              type="time"
              required
              value={clockIn}
              onChange={(event) => setClockIn(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Jam pulang">
            <input
              type="time"
              value={clockOut}
              onChange={(event) => setClockOut(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <Button type="submit" disabled={busy}>
          Simpan perubahan
        </Button>
        {attendance && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Hapus absensi ${row.name} di tanggal ini beserta fotonya?`)) {
                void save({ clockIn: null }, "Absensi dihapus.");
              }
            }}
            className="min-h-11 text-sm font-semibold text-brand"
          >
            Hapus absensi
          </button>
        )}
      </form>
    </Dialog>
  );
}

export function AttendanceBoard() {
  const [today] = useState(() => toDay(new Date()));
  const [day, setDay] = useState(today);
  const [editing, setEditing] = useState<AttendanceRow | null>(null);
  const { data, error, refresh } = useResource<AttendanceRow[]>(`/api/admin/absensi?day=${day}`);

  return (
    <>
      <PageTitle title="Absensi">
        <Field label="Tanggal">
          <input
            type="date"
            value={day}
            max={today}
            onChange={(event) => event.target.value && setDay(event.target.value)}
            className={inputClass}
          />
        </Field>
      </PageTitle>
      {!data?.length ? (
        <DataState error={error} empty={data && "Belum ada karyawan aktif."} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border-2 border-brand bg-card">
          {data.map((row) => (
            <li key={row.employeeId}>
              <button
                type="button"
                onClick={() => setEditing(row)}
                className="grid min-h-18 w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 text-left hover:bg-white sm:grid-cols-[1.2fr_1fr_1.4fr_9rem]"
              >
                <span>
                  <b className="font-semibold">{row.name}</b>
                  <span className="block text-xs text-muted">{row.position}</span>
                </span>
                <span className="order-3 text-sm text-muted sm:order-none">
                  {row.shift
                    ? `${row.shift.name} ${row.shift.start.replace(":", ".")}–${row.shift.end.replace(":", ".")}`
                    : "Tanpa jadwal"}
                </span>
                <span className="order-4 text-sm tabular-nums sm:order-none">
                  {row.attendance && (
                    <>
                      {formatTime(row.attendance.clockIn)} –{" "}
                      {row.attendance.clockOut
                        ? formatTime(row.attendance.clockOut)
                        : "belum pulang"}
                      {row.attendance.corrected && (
                        <span className="text-muted"> · diubah admin</span>
                      )}
                    </>
                  )}
                </span>
                <span className="text-right">
                  <StatusBadge row={row} isPast={day < today} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <AttendanceDialog
          row={editing}
          day={day}
          onDone={() => {
            setEditing(null);
            void refresh();
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
