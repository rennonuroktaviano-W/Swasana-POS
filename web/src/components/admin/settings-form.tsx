"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { DataState, Field, inputClass, PageTitle, RupiahInput } from "@/components/admin/ui";
import { Button } from "@/components/shared/button";
import { useResource } from "@/hooks/use-resource";
import type { Announcement, HrisSettings } from "@/types/hris";
import { formatDateTime } from "@/utils/date";

const cardClass = "grid content-start gap-4 rounded-3xl border-2 border-line bg-card p-5 md:p-7";

/** Menerima "-6.2, 106.8" seperti yang disalin dari Google Maps. */
function parseCoordinates(text: string) {
  const parts = text.split(",").map((part) => Number(part.trim()));
  return parts.length === 2 && text.trim() && parts.every(Number.isFinite)
    ? { latitude: parts[0], longitude: parts[1] }
    : null;
}

function HrisSettingsForm({ settings }: { settings: HrisSettings }) {
  const { send, busy } = useAdmin();
  const [data, setData] = useState(settings);
  const [place, setPlace] = useState(
    settings.latitude === null ? "" : `${settings.latitude}, ${settings.longitude}`,
  );
  const [message, setMessage] = useState("");
  const coordinates = parseCoordinates(place);
  const set = (change: Partial<HrisSettings>) => setData({ ...data, ...change });
  const setShift = (index: number, change: Partial<HrisSettings["shifts"][number]>) =>
    set({ shifts: data.shifts.map((shift, i) => (i === index ? { ...shift, ...change } : shift)) });

  function locate() {
    setMessage("Mencari lokasi…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPlace(`${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
        setMessage(`Ketelitian sekitar ${Math.round(coords.accuracy)} m. Cek dulu di peta sebelum menyimpan.`);
      },
      () => setMessage("Lokasi tidak bisa dibaca. Izinkan akses lokasi atau tempel dari Google Maps."),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (place.trim() && !coordinates) {
          setMessage("Tulis lokasi dengan bentuk seperti -6.200000, 106.816666.");
          return;
        }
        void send(
          "/api/admin/pengaturan",
          "PUT",
          { ...data, ...(coordinates ?? { latitude: null, longitude: null }) },
          "Pengaturan tersimpan.",
        );
      }}
      className={cardClass}
    >
      <h2 className="text-lg font-semibold">Aturan absensi</h2>
      <Field label="Lokasi toko" hint="Buka tokomu di Google Maps, tekan lama titiknya, lalu tempel angkanya di sini.">
        <input
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder="-6.200000, 106.816666"
          className={inputClass}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-x-5">
        <button type="button" onClick={locate} className="min-h-11 text-sm font-semibold text-brand underline underline-offset-4">
          Pakai lokasi saya sekarang
        </button>
        {coordinates && (
          <a
            href={`https://www.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}`}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
          >
            Cek di peta
          </a>
        )}
        <p role="status" className="w-full text-sm text-muted empty:hidden">{message}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Radius absen (m)">
          <input
            type="number"
            required
            min={20}
            max={1000}
            value={data.radius}
            onChange={(event) => set({ radius: Number(event.target.value) })}
            className={inputClass}
          />
        </Field>
        <Field label="Toleransi telat (menit)">
          <input
            type="number"
            required
            min={0}
            max={120}
            value={data.lateTolerance}
            onChange={(event) => set({ lateTolerance: Number(event.target.value) })}
            className={inputClass}
          />
        </Field>
        <Field label="Potongan per menit (Rp)">
          <RupiahInput value={data.lateFee} onChange={(lateFee) => set({ lateFee })} />
        </Field>
      </div>
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">Pilihan shift</legend>
        {data.shifts.map((shift, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <input
              aria-label="Nama shift"
              required
              maxLength={30}
              value={shift.name}
              onChange={(event) => setShift(index, { name: event.target.value })}
              className={`${inputClass} col-span-3`}
            />
            {(["start", "end"] as const).map((key) => (
              <input
                key={key}
                type="time"
                aria-label={`${key === "start" ? "Mulai" : "Selesai"} shift ${shift.name}`}
                required
                value={shift[key]}
                onChange={(event) => setShift(index, { [key]: event.target.value })}
                className={inputClass}
              />
            ))}
            <button
              type="button"
              onClick={() => set({ shifts: data.shifts.filter((_, i) => i !== index) })}
              className="min-h-11 px-2 text-sm font-semibold text-brand"
            >
              Hapus
            </button>
          </div>
        ))}
        {data.shifts.length < 12 && (
          <button
            type="button"
            onClick={() => set({ shifts: [...data.shifts, { name: "", start: "09:00", end: "17:00" }] })}
            className="min-h-11 w-fit text-sm font-semibold text-brand underline underline-offset-4"
          >
            Tambah shift
          </button>
        )}
      </fieldset>
      <Button type="submit" disabled={busy}>Simpan pengaturan</Button>
    </form>
  );
}

function Announcements() {
  const { data, error, refresh } = useResource<Announcement[]>("/api/admin/pengumuman");
  const { send, busy } = useAdmin();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (await send("/api/admin/pengumuman", "POST", values, "Pengumuman terkirim ke aplikasi karyawan.")) {
      form.reset();
      void refresh();
    }
  }

  return (
    <section className={cardClass}>
      <h2 className="text-lg font-semibold">Pengumuman untuk karyawan</h2>
      <form onSubmit={submit} className="grid gap-3">
        <Field label="Judul">
          <input name="title" required maxLength={80} className={inputClass} />
        </Field>
        <Field label="Isi">
          <textarea name="body" required maxLength={1000} rows={3} className={`${inputClass} h-auto py-3`} />
        </Field>
        <Button type="submit" disabled={busy}>Kirim pengumuman</Button>
      </form>
      {!data ? (
        <DataState error={error} />
      ) : (
        <ul className="divide-y divide-line">
          {data.map((item) => (
            <li key={item.id} className="py-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <b className="font-semibold">{item.title}</b>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (!window.confirm(`Hapus pengumuman "${item.title}"?`)) return;
                    await send(`/api/admin/pengumuman/${item.id}`, "DELETE");
                    void refresh();
                  }}
                  className="-my-3 min-h-11 font-semibold text-brand"
                >
                  Hapus
                </button>
              </div>
              <p className="break-words whitespace-pre-line">{item.body}</p>
              <p className="mt-1 text-xs text-muted">{formatDateTime(item.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SettingsPage() {
  const [saved, setSaved] = useState<HrisSettings | null>(null);
  const { data, error } = useResource<HrisSettings>("/api/admin/pengaturan", false);
  // Isian yang sedang diketik tidak ditimpa saat data dimuat ulang.
  if (data && !saved) setSaved(data);

  return (
    <>
      <PageTitle title="Pengaturan" />
      {saved ? (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <HrisSettingsForm settings={saved} />
          <Announcements />
        </div>
      ) : (
        <DataState error={error} />
      )}
    </>
  );
}
