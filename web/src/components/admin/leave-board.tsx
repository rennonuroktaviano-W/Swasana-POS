"use client";

import { useAdmin } from "@/components/admin/admin-context";
import { Badge, DataState, PageTitle } from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { useResource } from "@/hooks/use-resource";
import type { LeaveRow, LeaveStatus } from "@/types/hris";
import { daysBetween, formatDay } from "@/utils/date";

const typeLabel = { cuti: "Cuti", izin: "Izin", sakit: "Sakit" };
const statusLabel = { menunggu: "Menunggu", disetujui: "Disetujui", ditolak: "Ditolak" };
const statusTone = { menunggu: "brand", disetujui: "calm", ditolak: "rose" } as const;

export function LeaveBoard() {
  const { data, error, refresh } = useResource<LeaveRow[]>("/api/admin/cuti");
  const { send, busy } = useAdmin();

  async function decide(leave: LeaveRow, status: LeaveStatus) {
    let note = "";
    if (status === "ditolak") {
      const answer = window.prompt(`Alasan menolak pengajuan ${leave.name}:`);
      if (answer === null) return;
      note = answer;
    }
    await send(`/api/admin/cuti/${leave.id}`, "PATCH", { status, note }, `Pengajuan ${leave.name} ${status}.`);
    void refresh();
  }

  return (
    <>
      <PageTitle title="Cuti & izin" />
      {!data?.length ? (
        <DataState error={error} empty={data && "Belum ada pengajuan dari karyawan."} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((leave) => (
            <li
              key={leave.id}
              className={`grid content-start gap-3 rounded-3xl border-2 bg-card p-5 ${leave.status === "menunggu" ? "border-brand shadow-pop" : "border-line"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{leave.name}</h2>
                  <p className="text-sm text-muted">{leave.position}</p>
                </div>
                <Badge tone={statusTone[leave.status]}>{statusLabel[leave.status]}</Badge>
              </div>
              <p className="text-sm">
                <b className="font-semibold">
                  {typeLabel[leave.type]} {daysBetween(leave.startDay, leave.endDay)} hari
                </b>
                , {formatDay(leave.startDay)}
                {leave.endDay !== leave.startDay && ` – ${formatDay(leave.endDay)}`}
              </p>
              <p className="text-sm break-words">{leave.reason}</p>
              {leave.note && <p className="text-sm text-muted">Catatan: {leave.note}</p>}
              <div className="flex gap-2">
                {leave.status !== "ditolak" && (
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => decide(leave, "ditolak")}
                    className="flex-1"
                  >
                    {leave.status === "menunggu" ? "Tolak" : "Batalkan persetujuan"}
                  </Button>
                )}
                {leave.status === "menunggu" && (
                  <Button disabled={busy} onClick={() => decide(leave, "disetujui")} className="flex-1">
                    Setujui
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
