import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { bandingkan, TANDA, teksCampuran, teksDesimal } from '~/lib/pecahan.ts';
import { CSS_PECAHAN } from './BatangPecahan.tsx';

interface Props {
  /** Titik pertama a/b. */
  a?: number;
  b?: number;
  /** Titik kedua c/d (opsional, untuk membandingkan). */
  c?: number;
  d?: number;
  /** Ujung kanan garis (bilangan bulat). */
  maks?: number;
  /** Tampilkan Stepper untuk penyebut. */
  ubahPenyebut?: boolean;
}

const W = 640;
const X0 = 36;
const X1 = 604;
const Y = 62;

type Titik = 'A' | 'C';

/** Garis bilangan 0–maks; titik pecahan bisa digeser dengan jari, mouse, atau tombol panah. */
export default function GarisPecahan({ a: a0 = 3, b: b0 = 4, c: c0, d: d0, maks = 2, ubahPenyebut = true }: Props) {
  const dua = c0 !== undefined && d0 !== undefined;
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [c, setC] = useState(c0 ?? 1);
  const [d, setD] = useState(d0 ?? 3);
  const [geser, setGeser] = useState<Titik | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const x = (v: number) => X0 + (v / maks) * (X1 - X0);
  const H = dua ? 150 : 112;

  const gantiPenyebut = (lama: number, baru: number, pembilang: number, setP: (n: number) => void, setQ: (n: number) => void) => {
    // Titik berusaha tetap di tempat: 1/2 → 2/4 saat penyebut 2 → 4.
    setP(Math.min(maks * baru, Math.round((pembilang * baru) / lama)));
    setQ(baru);
  };

  const dariPointer = (e: PointerEvent, t: Titik) => {
    const kotak = svg.current?.getBoundingClientRect();
    if (!kotak) return;
    const px = ((e.clientX - kotak.left) / kotak.width) * W;
    const v = ((px - X0) / (X1 - X0)) * maks;
    const q = t === 'A' ? b : d;
    const n = Math.max(0, Math.min(maks * q, Math.round(v * q)));
    (t === 'A' ? setA : setC)(n);
  };

  const tombol = (e: KeyboardEvent, t: Titik) => {
    const q = t === 'A' ? b : d;
    const set = t === 'A' ? setA : setC;
    const jepit = (n: number) => Math.max(0, Math.min(maks * q, n));
    const peta: Record<string, (n: number) => number> = {
      ArrowRight: (n) => n + 1,
      ArrowUp: (n) => n + 1,
      ArrowLeft: (n) => n - 1,
      ArrowDown: (n) => n - 1,
      Home: () => 0,
      End: () => maks * q,
    };
    if (peta[e.key]) {
      e.preventDefault();
      set((n) => jepit(peta[e.key](n)));
    }
  };

  const titik = (t: Titik, p: number, q: number, warna: string, atas: boolean) => (
    <g
      className="gp-titik"
      tabIndex={0}
      role="slider"
      aria-label={t === 'A' ? 'Titik pecahan pertama' : 'Titik pecahan kedua'}
      aria-valuemin={0}
      aria-valuemax={maks * q}
      aria-valuenow={p}
      aria-valuetext={`${p}/${q}`}
      onKeyDown={(e) => tombol(e, t)}
      onPointerDown={(e) => {
        (e.currentTarget.ownerSVGElement ?? svg.current)?.setPointerCapture(e.pointerId);
        setGeser(t);
      }}
      style={{ ['--w' as string]: warna }}
    >
      <circle cx={x(p / q)} cy={Y} r={26} fill="transparent" />
      <circle className="gp-isi" cx={x(p / q)} cy={Y} r={12} />
      <text className="gp-label" x={x(p / q)} y={atas ? Y - 22 : Y + 40} textAnchor="middle">
        {p}/{q}
      </text>
    </g>
  );

  const tik = (q: number, warna: string, atas: boolean) =>
    Array.from({ length: maks * q + 1 }, (_, i) => (
      <line key={`${q}-${i}`} x1={x(i / q)} x2={x(i / q)} y1={atas ? Y - 9 : Y} y2={atas ? Y : Y + 9} stroke={warna} strokeWidth={2} />
    ));

  const letak = (p: number, q: number) => {
    const n = Math.floor(p / q);
    if (p % q === 0) return `tepat di ${p / q}`;
    return `di antara ${n} dan ${n + 1}${p / q - n < 0.5 ? `, lebih dekat ke ${n}` : p / q - n > 0.5 ? `, lebih dekat ke ${n + 1}` : `, tepat di tengah`}`;
  };

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS_PECAHAN + CSS}</style>
      <div className="gp-kontrol">
        <div className="gp-grup" style={{ ['--w' as string]: 'var(--stabilo)' }}>
          <Stepper label="pembilang" labelLengkap="pembilang titik pertama" nilai={a} ubah={setA} min={0} maks={maks * b} />
          {ubahPenyebut && <Stepper label="penyebut" labelLengkap="penyebut titik pertama" nilai={b} ubah={(n) => gantiPenyebut(b, n, a, setA, setB)} min={1} maks={12} />}
        </div>
        {dua && (
          <div className="gp-grup" style={{ ['--w' as string]: 'var(--bab-desimal-persen)' }}>
            <Stepper label="pembilang" labelLengkap="pembilang titik kedua" nilai={c} ubah={setC} min={0} maks={maks * d} />
            {ubahPenyebut && <Stepper label="penyebut" labelLengkap="penyebut titik kedua" nilai={d} ubah={(n) => gantiPenyebut(d, n, c, setC, setD)} min={1} maks={12} />}
          </div>
        )}
      </div>
      <div className="gp-gulir">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="gp-svg"
          onPointerMove={(e) => geser && dariPointer(e, geser)}
          onPointerUp={() => setGeser(null)}
          onPointerCancel={() => setGeser(null)}
        >
          <line x1={X0} x2={X1} y1={Y} y2={Y} className="gp-garis" />
          {tik(b, 'var(--tinta)', true)}
          {dua && tik(d, 'var(--pulpen)', false)}
          {Array.from({ length: maks + 1 }, (_, i) => (
            <g key={i} aria-hidden>
              <line x1={x(i)} x2={x(i)} y1={Y - 16} y2={Y + 16} className="gp-garis" />
              <text x={x(i)} y={dua ? Y + 66 : Y + 44} textAnchor="middle" className="gp-bulat">{i}</text>
            </g>
          ))}
          {dua && titik('C', c, d, 'var(--bab-desimal-persen)', false)}
          {titik('A', a, b, 'var(--stabilo)', true)}
        </svg>
      </div>
      <p className="gp-teks" aria-live="polite">
        <mark>{a}/{b}</mark>
        {a > b && a % b !== 0 ? ` (= ${teksCampuran(a, b)})` : ''} ada {letak(a, b)}. Nilainya {teksDesimal(a, b)}.
        {dua && (
          <>
            <br />
            <span className="gp-c">{c}/{d}</span> ada {letak(c, d)}.{' '}
            {bandingkan(a, b, c, d) === 0 ? (
              <>Keduanya di titik yang <strong>sama</strong>: {a}/{b} = {c}/{d}.</>
            ) : (
              <>
                Yang lebih kanan lebih besar, jadi <strong>{a}/{b} {TANDA[bandingkan(a, b, c, d)]} {c}/{d}</strong>.
              </>
            )}
          </>
        )}
      </p>
      <p className="pudar gp-tip">Geser titiknya, atau pilih titik lalu tekan tombol panah ← →.</p>
    </div>
  );
}

const CSS = `
.gp-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;margin-bottom:8px}
.gp-grup{display:flex;flex-wrap:wrap;gap:8px 16px;padding:6px 10px;border-left:8px solid var(--w);border-radius:6px}
.gp-gulir{overflow-x:auto}
.gp-svg{display:block;width:100%;min-width:480px;height:auto;user-select:none}
.gp-garis{stroke:var(--tinta);stroke-width:3;stroke-linecap:round}
.gp-bulat{font:700 26px var(--tulisan);fill:var(--tinta)}
.gp-titik{cursor:grab;touch-action:none;outline:none}
.gp-isi{fill:var(--w);stroke:var(--tinta);stroke-width:2.5}
.gp-titik:focus-visible .gp-isi{stroke:var(--pulpen);stroke-width:5}
.gp-label{font:700 22px var(--tulisan);fill:var(--tinta)}
.gp-teks{margin:12px 0 0}
.gp-c{background:var(--bab-desimal-persen);color:#1f3c88;font-weight:700;padding:0 .3em;border-radius:4px}
.gp-tip{font-size:14px;margin:6px 0 0}
`;
