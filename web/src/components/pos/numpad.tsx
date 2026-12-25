"use client";

type NumpadProps = {
  /** Tombol kiri bawah, misalnya "000" untuk uang. */
  extraKey?: string;
  onDigits: (digits: string) => void;
  onDelete: () => void;
};

const keyClass =
  "grid h-12 place-items-center rounded-2xl border-[1.5px] border-line bg-white text-xl md:h-14 short:h-11 font-semibold transition select-none active:scale-95 active:border-brand active:bg-brand active:text-white";

export function Numpad({ extraKey, onDigits, onDelete }: NumpadProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => onDigits(digit)}
          className={keyClass}
        >
          {digit}
        </button>
      ))}
      {extraKey ? (
        <button
          type="button"
          onClick={() => onDigits(extraKey)}
          className={keyClass}
        >
          {extraKey}
        </button>
      ) : (
        <span />
      )}
      <button type="button" onClick={() => onDigits("0")} className={keyClass}>
        0
      </button>
      <button
        type="button"
        aria-label="Hapus satu angka"
        onClick={onDelete}
        className={keyClass}
      >
        ⌫
      </button>
    </div>
  );
}
