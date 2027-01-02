import { useEffect, useId, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { fpb } from '~/lib/matematika.ts';
import { potongEuclid } from '~/lib/faktor-akar.ts';

interface Props {
  /** Panjang persegi panjang (mendatar). */
  a?: number;
  /** Lebar persegi panjang (tegak). */
  b?: number;
  /** Mode awal. */
  mode?: 'ubin' | 'euclid';
}

const WARNA = ['var(--bab-faktor)', 'var(--bab-pecahan)', 'var(--bab-desimal-persen)', 'var(--bab-akar)', 'var(--bab-cara-hitung)', 'var(--bab-dasar)'];

/**
 * Persegi panjang a × b ditutup ubin persegi. Ubin persegi terbesar yang pas = FPB(a, b).
 * Mode "potong Euclid": potong persegi terbesar berulang sampai habis; persegi terakhir = FPB.
 */
export default function UbinFPB({ a: a0 = 12, b: b0 = 18, mode: mode0 = 'ubin' }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [mode, setMode] = useState(mode0);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="ufp-tab" role="group" aria-label="Pilih mode">
        <button className="btn kecil" aria-pressed={mode === 'ubin'} onClick={() => setMode('ubin')}>Coba ukuran ubin</button>
        <button className="btn kecil" aria-pressed={mode === 'euclid'} onClick={() => setMode('euclid')}>Potong cara Euclid</button>
      </div>
      <div className="ufp-kontrol">
        <Stepper label="panjang" labelLengkap="panjang persegi panjang" nilai={a} ubah={setA} min={2} maks={40} />
        <Stepper label="lebar" labelLengkap="lebar persegi panjang" nilai={b} ubah={setB} min={2} maks={40} />
      </div>
      {mode === 'ubin' ? <ModeUbin key={`${a}x${b}`} a={a} b={b} id={id} /> : <ModeEuclid key={`${a}x${b}`} a={a} b={b} />}
    </div>
  );
}

function Kanvas({ a, b, children }: { a: number; b: number; children: ReactNode }) {
  const skala = Math.max(6, Math.min(24, Math.floor(320 / (a + 1.2)), Math.floor(300 / (b + 1.2))));
  return (
    <div className="ufp-wadah">
      <svg viewBox={`-0.6 -0.6 ${a + 1.2} ${b + 1.2}`} width={(a + 1.2) * skala} style={{ maxWidth: '100%' }} aria-hidden>
        {Array.from({ length: a - 1 }, (_, i) => <line key={`x${i}`} x1={i + 1} y1={0} x2={i + 1} y2={b} className="ufp-kisi" />)}
        {Array.from({ length: b - 1 }, (_, i) => <line key={`y${i}`} x1={0} y1={i + 1} x2={a} y2={i + 1} className="ufp-kisi" />)}
        {children}
        <rect x={0} y={0} width={a} height={b} className="ufp-tepi" />
      </svg>
    </div>
  );
}

function ModeUbin({ a, b, id }: { a: number; b: number; id: string }) {
  const kecil = Math.min(a, b);
  const g = fpb(a, b);
  const [k, setK] = useState(1);
  const [main, setMain] = useState(false);
  const [pas, setPas] = useState<number[]>([]);
  const cocok = a % k === 0 && b % k === 0;

  useEffect(() => {
    if (cocok) setPas((p) => (p.includes(k) ? p : [...p, k].sort((x, y) => x - y)));
  }, [cocok, k]);

  useEffect(() => {
    if (!main) return;
    if (k >= kecil) return setMain(false);
    const t = setTimeout(() => setK((x) => x + 1), 650);
    return () => clearTimeout(t);
  }, [main, k, kecil]);

  const kolom = Math.floor(a / k);
  const baris = Math.floor(b / k);
  const sisaA = a - kolom * k;
  const sisaB = b - baris * k;

  return (
    <>
      <div className="ufp-kontrol">
        <Stepper label="sisi ubin" labelLengkap="sisi ubin persegi" nilai={k} ubah={(x) => { setK(x); setMain(false); }} min={1} maks={kecil} />
        <button className="btn" onClick={() => { setK(1); setMain(true); }}>▶ Coba semua ukuran</button>
      </div>
      <Kanvas a={a} b={b}>
        <defs>
          <pattern id={`arsir${id}`} width={0.5} height={0.5} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={0.5} className="ufp-arsir" />
          </pattern>
        </defs>
        {Array.from({ length: baris }, (_, j) =>
          Array.from({ length: kolom }, (_, i) => (
            <rect
              key={`${i}-${j}`}
              x={i * k + 0.08}
              y={j * k + 0.08}
              width={k - 0.16}
              height={k - 0.16}
              rx={0.15}
              className="ufp-ubin"
              style={{ fill: (i + j) % 2 ? 'var(--bab-faktor)' : 'var(--bab-akar)' }}
            />
          )),
        )}
        {sisaA > 0 && <rect x={kolom * k} y={0} width={sisaA} height={b} fill={`url(#arsir${id})`} className="ufp-sisa" />}
        {sisaB > 0 && <rect x={0} y={baris * k} width={a} height={sisaB} fill={`url(#arsir${id})`} className="ufp-sisa" />}
      </Kanvas>
      <p className="ufp-hasil" aria-live="polite">
        {cocok ? (
          <>
            <span className="benar">Pas!</span> Ubin {k} × {k}: {kolom} ubin ke samping, {baris} ubin ke bawah, tanpa dipotong. Jadi {k} membagi habis {a} dan {b}.
            {k === g && <> Ini <mark>ubin terbesar yang pas: FPB({a}, {b}) = {g}</mark>.</>}
          </>
        ) : (
          <>
            <span className="salah">Tidak pas.</span> Ubin {k} × {k} menyisakan celah (arsiran merah)
            {a % k ? `, karena ${a} : ${k} bersisa` : ''}
            {b % k ? `${a % k ? ' dan' : ', karena'} ${b} : ${k} bersisa` : ''}.
          </>
        )}
      </p>
      <p className="ufp-catat">
        Ukuran yang pas sejauh ini: {pas.length ? pas.map((x) => <span key={x} className="chip" style={x === g ? { ['--warna' as string]: 'var(--stabilo)' } : undefined}>{x}</span>) : '—'}
        {pas.includes(g) && pas.length > 1 && <span className="pudar"> Semuanya faktor bersama {a} dan {b}; yang terbesar adalah FPB.</span>}
      </p>
    </>
  );
}

function ModeEuclid({ a, b }: { a: number; b: number }) {
  const potong = potongEuclid(a, b);
  const [n, setN] = useState(0);
  const [main, setMain] = useState(false);
  const g = fpb(a, b);

  useEffect(() => {
    if (!main) return;
    if (n >= potong.length) return setMain(false);
    const ulang = n > 0 && potong[n].sisi === potong[n - 1].sisi; // potongan kembar: lebih cepat
    const t = setTimeout(() => setN((x) => x + 1), ulang ? 300 : 700);
    return () => clearTimeout(t);
  }, [main, n, potong.length]);

  // Warna berganti setiap kali ukuran potongan berubah.
  const tingkat: number[] = [];
  potong.forEach((p, i) => tingkat.push(i === 0 ? 0 : p.sisi === potong[i - 1].sisi ? tingkat[i - 1] : tingkat[i - 1] + 1));

  // Sisa persegi panjang setelah n potongan.
  let w = a;
  let h = b;
  const langkah: string[] = [];
  for (let i = 0; i < n; i++) {
    const s = potong[i].sisi;
    const sebelum = `${w} × ${h}`;
    if (w >= h) w -= s;
    else h -= s;
    langkah.push(w > 0 && h > 0 ? `${sebelum}: potong persegi ${s} × ${s}, sisa ${w} × ${h}` : `${sebelum}: potong persegi ${s} × ${s}, habis!`);
  }
  const habis = n >= potong.length;

  return (
    <>
      <div className="ufp-kontrol">
        <button className="btn" onClick={() => setN((x) => Math.min(potong.length, x + 1))} disabled={habis}>Potong satu</button>
        <button className="btn" onClick={() => { setN(0); setMain(true); }}>▶ Potong sampai habis</button>
        <button className="btn kecil" onClick={() => { setN(0); setMain(false); }}>Ulang</button>
      </div>
      <Kanvas a={a} b={b}>
        {potong.slice(0, n).map((p, i) => (
          <g key={i}>
            <rect x={p.x + 0.06} y={p.y + 0.06} width={p.sisi - 0.12} height={p.sisi - 0.12} rx={0.2} className="ufp-ubin" style={{ fill: WARNA[tingkat[i] % WARNA.length] }} />
            {p.sisi >= 2 && (
              <text x={p.x + p.sisi / 2} y={p.y + p.sisi / 2} className="ufp-teks" style={{ fontSize: Math.min(p.sisi * 0.4, 3) }}>
                {p.sisi}
              </text>
            )}
          </g>
        ))}
        {!habis && <rect x={a - w} y={b - h} width={w} height={h} className="ufp-sisa-euclid" />}
      </Kanvas>
      <ol className="ufp-langkah" aria-live="polite">
        {langkah.length === 0 && <li className="pudar" style={{ listStyle: 'none' }}>Mulai dari persegi panjang {a} × {b}. Potong persegi terbesar yang muat.</li>}
        {langkah.map((t, i) => <li key={i}>{t}</li>)}
      </ol>
      {habis && (
        <p className="ufp-hasil">
          Persegi terakhir berukuran {g} × {g} dan pas tanpa sisa. Itulah <mark>FPB({a}, {b}) = {g}</mark>. Ubin {g} × {g} pasti bisa menutup semua potongan tadi!
        </p>
      )}
    </>
  );
}

const CSS = `
.ufp-tab{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.ufp-tab .btn{min-height:44px}
.ufp-kontrol{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;margin-bottom:14px}
.ufp-wadah{overflow-x:auto}
.ufp-wadah svg{display:block;height:auto}
.ufp-kisi{stroke:var(--kotak);stroke-width:.05}
.ufp-tepi{fill:none;stroke:var(--tinta);stroke-width:.15}
.ufp-ubin{stroke:var(--tinta);stroke-width:.1;transition:fill .2s}
.ufp-arsir{stroke:var(--pulpen);stroke-width:.12}
.ufp-sisa{stroke:var(--pulpen);stroke-width:.1;stroke-dasharray:.3 .2}
.ufp-sisa-euclid{fill:none;stroke:var(--pulpen);stroke-width:.15;stroke-dasharray:.4 .25}
.ufp-teks{fill:#1f3c88;font-family:var(--tulisan);font-weight:700;text-anchor:middle;dominant-baseline:central}
.ufp-hasil{margin:14px 0 6px;font-size:18px}
.ufp-catat{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
.ufp-langkah{margin:12px 0 4px;padding-left:24px;font-size:16px}
`;
