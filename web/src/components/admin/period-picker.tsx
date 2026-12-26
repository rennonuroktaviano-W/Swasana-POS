"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/admin/ui";
import { Segmented } from "@/components/shared/segmented";
import { addDays, daysBetween, lastDayOf, previousMonth, toDay } from "@/utils/date";

const ranges = ["Hari ini", "7 hari", "30 hari", "Bulan ini", "Bulan lalu", "Pilih"] as const;
type Range = (typeof ranges)[number];
type Period = { from: string; to: string };

function rangeDays(range: Range, today: string, custom: Period): Period {
  const month = today.slice(0, 7);
  if (range === "Hari ini") return { from: today, to: today };
  if (range === "7 hari") return { from: addDays(today, -6), to: today };
  if (range === "30 hari") return { from: addDays(today, -29), to: today };
  if (range === "Bulan ini") return { from: `${month}-01`, to: today };
  if (range === "Bulan lalu") {
    const before = previousMonth(month);
    return { from: `${before}-01`, to: lastDayOf(before) };
  }
  return custom;
}

export function usePeriod(initial: Range) {
  const [today] = useState(() => toDay(new Date()));
  const [range, setRange] = useState(initial);
  const [custom, setCustom] = useState({ from: addDays(today, -29), to: today });
  const period = rangeDays(range, today, custom);
  const length = daysBetween(period.from, period.to);
  return {
    ...period,
    today,
    isValid: length >= 1 && length <= 366,
    picker: { range, setRange, custom, setCustom, today },
  };
}

export function PeriodPicker({
  range,
  setRange,
  custom,
  setCustom,
  today,
}: ReturnType<typeof usePeriod>["picker"]) {
  return (
    <div className="mb-5 grid gap-4">
      <div className="no-scrollbar overflow-x-auto">
        <div className="max-w-2xl min-w-[33rem]">
          <Segmented
            label="Rentang waktu"
            options={ranges}
            value={range}
            onChange={setRange}
          />
        </div>
      </div>
      {range === "Pilih" && (
        <div className="grid max-w-md grid-cols-2 gap-3">
          {(["from", "to"] as const).map((key) => (
            <Field key={key} label={key === "from" ? "Dari" : "Sampai"}>
              <input
                type="date"
                value={custom[key]}
                max={today}
                onChange={(event) =>
                  event.target.value &&
                  setCustom({ ...custom, [key]: event.target.value })
                }
                className={inputClass}
              />
            </Field>
          ))}
        </div>
      )}
    </div>
  );
}
