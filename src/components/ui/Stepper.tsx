import { useId } from 'react';

interface Props {
  label: string;
  nilai: number;
  ubah: (n: number) => void;
  min?: number;
  maks?: number;
  langkah?: number;
  /** Label tersembunyi untuk screen reader, bila `label` terlalu pendek. */
  labelLengkap?: string;
}

/** Input angka dengan tombol − dan +, ramah sentuhan dan keyboard. */
export default function Stepper({ label, nilai, ubah, min = 0, maks = 100, langkah = 1, labelLengkap }: Props) {
  const id = useId();
  const jepit = (n: number) => Math.min(maks, Math.max(min, n));
  return (
    <div className="stepper">
      <label htmlFor={id}>{label}</label>
      <button type="button" aria-label={`Kurangi ${labelLengkap ?? label}`} onClick={() => ubah(jepit(nilai - langkah))} disabled={nilai <= min}>
        −
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={maks}
        step={langkah}
        value={nilai}
        aria-label={labelLengkap ?? label}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) ubah(jepit(n));
        }}
      />
      <button type="button" aria-label={`Tambah ${labelLengkap ?? label}`} onClick={() => ubah(jepit(nilai + langkah))} disabled={nilai >= maks}>
        +
      </button>
    </div>
  );
}
