"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import {
  Badge,
  DataState,
  Field,
  inputClass,
  PageTitle,
  RupiahInput,
} from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { Dialog } from "@/components/shared/dialog";
import { Segmented } from "@/components/shared/segmented";
import { useResource } from "@/hooks/use-resource";
import type { Employee, EmployeeInput } from "@/types/hris";
import { toDay } from "@/utils/date";
import { formatRupiah } from "@/utils/format-currency";

type Access = { code: string; pin: string };

const payTypes = ["Bulanan", "Harian"] as const;

function EmployeeForm({
  employee,
  onSave,
  onClose,
}: {
  employee: Employee | null;
  onSave: (data: EmployeeInput) => void;
  onClose: () => void;
}) {
  const { busy } = useAdmin();
  const [data, setData] = useState<EmployeeInput>(
    () =>
      employee ?? {
        name: "",
        phone: "",
        position: "",
        payType: "bulanan",
        payAmount: 0,
        leaveQuota: 12,
        joinedOn: toDay(new Date()),
      },
  );
  const set = (change: Partial<EmployeeInput>) => setData({ ...data, ...change });

  return (
    <Dialog label={employee ? "Ubah karyawan" : "Karyawan baru"} onClose={onClose} wide>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(data);
        }}
        className="grid gap-4 sm:grid-cols-2"
      >
        <h2 className="font-display text-2xl text-brand sm:col-span-2">
          {employee ? employee.name : "Karyawan baru"}
        </h2>
        <Field label="Nama lengkap">
          <input
            required
            maxLength={60}
            value={data.name}
            onChange={(event) => set({ name: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Jabatan">
          <input
            required
            maxLength={40}
            list="jabatan"
            value={data.position}
            onChange={(event) => set({ position: event.target.value })}
            className={inputClass}
          />
          <datalist id="jabatan">
            {["Barista", "Kasir", "Dapur", "Pelayan", "Supervisor"].map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>
        <Field label="Nomor HP">
          <input
            type="tel"
            maxLength={20}
            value={data.phone}
            onChange={(event) => set({ phone: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Tanggal masuk">
          <input
            type="date"
            required
            value={data.joinedOn}
            onChange={(event) => set({ joinedOn: event.target.value })}
            className={inputClass}
          />
        </Field>
        <div className="grid content-start gap-1.5 text-sm font-medium">
          Jenis gaji
          <Segmented
            label="Jenis gaji"
            options={payTypes}
            value={data.payType === "bulanan" ? "Bulanan" : "Harian"}
            onChange={(value) =>
              set({ payType: value === "Bulanan" ? "bulanan" : "harian" })
            }
          />
        </div>
        <Field label={data.payType === "bulanan" ? "Gaji per bulan (Rp)" : "Upah per hari (Rp)"}>
          <RupiahInput
            required
            value={data.payAmount}
            onChange={(payAmount) => set({ payAmount })}
          />
        </Field>
        <Field label="Jatah cuti per tahun (hari)">
          <input
            type="number"
            required
            min={0}
            max={60}
            value={data.leaveQuota}
            onChange={(event) => set({ leaveQuota: Number(event.target.value) })}
            className={inputClass}
          />
        </Field>
        <div className="flex gap-2 sm:col-span-2 sm:justify-end">
          <Button variant="outline" onClick={onClose} className="flex-1 sm:flex-none">
            Batal
          </Button>
          <Button type="submit" disabled={busy} className="flex-1 sm:flex-none">
            {employee ? "Simpan" : "Tambah karyawan"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function AccessDialog({ access, onClose }: { access: Access; onClose: () => void }) {
  return (
    <Dialog label="Akses aplikasi karyawan" onClose={onClose}>
      <h2 className="font-display text-2xl text-brand">Akses aplikasi</h2>
      <p className="mt-2 text-sm text-muted">
        Berikan langsung ke karyawannya. PIN ini hanya tampil sekali, dan bisa
        diganti lewat aplikasi.
      </p>
      <dl className="my-5 grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 text-center">
        <div>
          <dt className="text-sm text-muted">Kode</dt>
          <dd className="font-display text-2xl">{access.code}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">PIN</dt>
          <dd className="font-display text-2xl text-brand">{access.pin}</dd>
        </div>
      </dl>
      <Button onClick={onClose} className="w-full">
        Sudah dicatat
      </Button>
    </Dialog>
  );
}

export function EmployeeList() {
  const { data, error, refresh } = useResource<Employee[]>("/api/admin/karyawan");
  const { send, busy } = useAdmin();
  const [editing, setEditing] = useState<Employee | "baru" | null>(null);
  const [access, setAccess] = useState<Access | null>(null);

  async function save(input: EmployeeInput) {
    if (editing === "baru") {
      const created = await send<Access>("/api/admin/karyawan", "POST", input);
      if (!created) return;
      setAccess(created);
    } else if (
      !editing ||
      !(await send(`/api/admin/karyawan/${editing.id}`, "PATCH", input, "Data karyawan tersimpan."))
    ) {
      return;
    }
    setEditing(null);
    void refresh();
  }

  async function resetPin(employee: Employee) {
    if (!window.confirm(`Buat PIN baru untuk ${employee.name}? PIN lama langsung tidak berlaku.`)) return;
    setAccess(await send<Access>(`/api/admin/karyawan/${employee.id}/pin`, "POST"));
  }

  async function toggle(employee: Employee) {
    const question = employee.active
      ? `Nonaktifkan ${employee.name}? Dia tidak bisa masuk aplikasi, tapi riwayatnya tetap ada.`
      : `Aktifkan lagi ${employee.name}?`;
    if (!window.confirm(question)) return;
    await send(`/api/admin/karyawan/${employee.id}`, "PATCH", { active: !employee.active });
    void refresh();
  }

  return (
    <>
      <PageTitle title="Karyawan">
        <Button onClick={() => setEditing("baru")}>Tambah karyawan</Button>
      </PageTitle>
      {!data?.length ? (
        <DataState error={error} empty={data && "Belum ada karyawan. Tambahkan yang pertama."} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((employee) => (
            <li
              key={employee.id}
              className={`grid gap-3 rounded-3xl border-2 bg-card p-5 ${employee.active ? "border-brand" : "border-line text-muted"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{employee.name}</h2>
                  <p className="text-sm text-muted">
                    {employee.position}
                    {employee.phone && ` · ${employee.phone}`}
                  </p>
                </div>
                <Badge tone={employee.active ? "rose" : "calm"}>
                  {employee.active ? employee.code : "Nonaktif"}
                </Badge>
              </div>
              <p className="text-sm">
                {formatRupiah(employee.payAmount)}{" "}
                {employee.payType === "bulanan" ? "per bulan" : "per hari"} · cuti{" "}
                {employee.leaveQuota} hari per tahun
              </p>
              <div className="flex flex-wrap gap-x-5 border-t border-dashed border-line pt-1 text-sm font-semibold text-brand">
                <button type="button" onClick={() => setEditing(employee)} className="min-h-11">
                  Ubah
                </button>
                {employee.active && (
                  <button type="button" disabled={busy} onClick={() => resetPin(employee)} className="min-h-11">
                    PIN baru
                  </button>
                )}
                <button type="button" disabled={busy} onClick={() => toggle(employee)} className="min-h-11">
                  {employee.active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <EmployeeForm
          employee={editing === "baru" ? null : editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {access && <AccessDialog access={access} onClose={() => setAccess(null)} />}
    </>
  );
}
