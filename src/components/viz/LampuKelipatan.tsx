import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { kpk } from '~/lib/matematika.ts';

interface Props {
  a?: number;
  b?: number;
  /** Tampilkan penanda KPK (matikan di unit "kelipatan" yang belum membahas KPK). */
  tampilKpk?: boolean;
}

/**
 * Dua deret lampu: baris atas menyala tiap a langkah, baris bawah tiap b langkah.
 * Lampu yang menyala bersamaan = kelipatan persekutuan; yang pertama = KPK.
 * KOMPONEN ACUAN: ikuti pola ini untuk komponen visual lain (panel-viz, Stepper, ringkasan sr-only).
 */
export default function LampuKelipatan({ a: a0 = 4, b: b0 = 6, tampilKpk = true }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [langkah, setLangkah] = useState(0); // 0 = semua tampil; >0 = animasi sampai langkah ini
  const [main, setMain] = useState(false);
  const k = kpk(a, b);
  const n = Math.min(60, Math.max(24, tampilKpk ? k + Math.min(a, b) : 30));
  const batas = main ? langkah : n;

  useEffect(() => {
    if (!main) return;
    if (langkah >= n) return setMain(false);
    const t = setTimeout(() => setLangkah((l) => l + 1), 260);
    return () => clearTimeout(t);
  }, [main, langkah, n]);

  const kelA = Array.from({ length: Math.floor(n / a) }, (_, i) => (i + 1) * a);
  const kelB = Array.from({ length: Math.floor(n / b) }, (_, i) => (i + 1) * b);

  const baris = (m: number, warna: string, label: string) => (
    <div className="lk-baris" aria-hidden>
      <span className="lk-label">{label}</span>
      <div className="lk-lampu" style={{ gridTemplateColumns: `repeat(${n}, minmax(14px, 1fr))` }}>
        {Array.from({ length: n }, (_, i) => {
          const x = i + 1;
          const nyala = x % m === 0 && x <= batas;
          const bersama = tampilKpk && x % a === 0 && x % b === 0 && x <= batas;
          return <i key={x} data-nyala={nyala || undefined} data-bersama={bersama || undefined} style={{ ['--w' as string]: warna }} title={String(x)} />;
        })}
      </div>
    </div>
  );

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="lk-kontrol">
        <Stepper label="tiap" labelLengkap="langkah lampu kuning" nilai={a} ubah={(x) => { setA(x); setMain(false); }} min={2} maks={12} />
        <Stepper label="tiap" labelLengkap="langkah lampu pink" nilai={b} ubah={(x) => { setB(x); setMain(false); }} min={2} maks={12} />
        <button className="btn" onClick={() => { setLangkah(0); setMain(true); }}>▶ Nyalakan satu per satu</button>
      </div>
      {baris(a, 'var(--bab-pecahan)', `tiap ${a}`)}
      {baris(b, 'var(--bab-desimal-persen)', `tiap ${b}`)}
      <div className="lk-angka" aria-hidden style={{ gridTemplateColumns: `repeat(${n}, minmax(14px, 1fr))` }}>
        {Array.from({ length: n }, (_, i) => <span key={i}>{(i + 1) % 2 === 0 || n <= 30 ? i + 1 : ''}</span>)}
      </div>
      <p className="lk-hasil">
        Kelipatan {a}: {kelA.slice(0, 8).join(', ')}, …<br />
        Kelipatan {b}: {kelB.slice(0, 8).join(', ')}, …
        {tampilKpk && (!main || langkah >= k) && (
          <>
            <br />
            Pertama kali menyala <strong>bersamaan</strong> di <span className="lingkar">{k}</span>. Itulah <mark>KPK({a}, {b}) = {k}</mark>.
            {k === a * b ? ' Kali ini KPK-nya sama dengan a × b.' : ` Bukan ${a} × ${b} = ${a * b}!`}
          </>
        )}
      </p>
    </div>
  );
}

const CSS = `
.lk-kontrol{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-bottom:16px}
.lk-baris{display:grid;grid-template-columns:64px 1fr;align-items:center;gap:8px;margin:6px 0}
.lk-label{font:700 16px var(--tulisan)}
.lk-lampu,.lk-angka{display:grid;gap:3px}
.lk-angka{margin-left:72px;font-size:11px;text-align:center;color:var(--pudar)}
.lk-lampu i{aspect-ratio:1;border-radius:50%;border:2px solid var(--tinta);background:var(--sel);transition:background .2s,transform .2s}
.lk-lampu i[data-nyala]{background:var(--w);box-shadow:0 0 10px var(--w);transform:scale(1.1)}
.lk-lampu i[data-bersama]{outline:3px solid var(--pulpen);outline-offset:1px}
.lk-hasil{margin:16px 0 0;font-size:18px}
@media(max-width:640px){.lk-baris{grid-template-columns:1fr}.lk-angka{margin-left:0}}
`;
