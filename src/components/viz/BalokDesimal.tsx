import { useState } from 'react';
import { angkaDesimal, formatAngka } from '~/lib/desimal-persen.ts';

interface Props {
  a?: number;
  b?: number;
  /** Pasangan pilihan cepat. */
  pasangan?: [number, number][];
}

const PASANGAN: [number, number][] = [
  [0.25, 0.125],
  [0.5, 0.45],
  [0.3, 0.29],
  [0.09, 0.1],
  [0.4, 0.375],
  [0.7, 0.07],
];
const koma = (x: number) => formatAngka(x, 3);
const S = 20; // ukuran satu kotak kecil

/** Satu persegi = 1. Batang = 0,1. Kotak kecil = 0,01. Irisan tipis = 0,001. */
function Persegi({ x, warna }: { x: number; warna: string }) {
  const [p, r, s] = angkaDesimal(x, 3);
  return (
    <svg viewBox={`0 0 ${10 * S + 4} ${10 * S + 4}`} className="bd-svg" aria-hidden>
      <g transform="translate(2 2)">
        {Array.from({ length: p }, (_, i) => (
          <rect key={`p${i}`} x={i * S} y={0} width={S} height={10 * S} className="bd-batang" style={{ fill: warna }} />
        ))}
        {Array.from({ length: r }, (_, j) => (
          <rect key={`r${j}`} x={p * S} y={(9 - j) * S} width={S} height={S} className="bd-kotak" style={{ fill: warna }} />
        ))}
        {s > 0 && <rect x={p * S} y={(9 - r) * S + S - (S * s) / 10} width={S} height={(S * s) / 10} className="bd-iris" />}
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <line x1={i * S} x2={i * S} y1={0} y2={10 * S} className={i === 0 || i === 10 ? 'bd-tepi' : 'bd-grid'} />
            <line y1={i * S} y2={i * S} x1={0} x2={10 * S} className={i === 0 || i === 10 ? 'bd-tepi' : 'bd-grid'} />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Rincian({ x }: { x: number }) {
  const [p, r, s] = angkaDesimal(x, 3);
  const bagian = [p && `${p} batang`, r && `${r} kotak kecil`, s && `${s} irisan tipis`].filter(Boolean);
  return (
    <>
      = {bagian.length ? bagian.join(' + ') : 'kosong'}
      <br />
      <span className="pudar">= {formatAngka((p * 100 + r * 10 + s) / 10, 1)} kotak kecil dari 100</span>
    </>
  );
}

/** Balok dienes untuk membandingkan dua desimal: mana yang menutup daerah lebih luas? */
export default function BalokDesimal({ a: a0 = 0.25, b: b0 = 0.125, pasangan = PASANGAN }: Props) {
  const [[a, b], setAB] = useState<[number, number]>([a0, b0]);
  const banyak = Math.max(koma(a).length, koma(b).length) - 2;
  const sama = (x: number) => x.toFixed(banyak).replace('.', ',');
  const hasil = Math.abs(a - b) < 1e-9 ? `${koma(a)} dan ${koma(b)} sama besar!` : `${koma(Math.max(a, b))} lebih besar dari ${koma(Math.min(a, b))}.`;
  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <p className="bd-pilih" role="group" aria-label="Pilih pasangan bilangan">
        {pasangan.map(([x, y]) => (
          <button key={`${x}-${y}`} className="btn kecil" aria-pressed={x === a && y === b} onClick={() => setAB([x, y])}>
            {koma(x)} vs {koma(y)}
          </button>
        ))}
      </p>
      <div className="bd-dua">
        {[a, b].map((x, i) => (
          <figure key={i} className="bd-satu">
            <figcaption className="bd-angka">{koma(x)}</figcaption>
            <Persegi x={x} warna={i === 0 ? 'var(--bab-desimal-persen)' : 'var(--bab-dasar)'} />
            <p className="bd-rinci"><Rincian x={x} /></p>
          </figure>
        ))}
      </div>
      <p className="bd-hasil" aria-live="polite">
        Samakan banyak angkanya: <strong>{sama(a)}</strong> dan <strong>{sama(b)}</strong>. <mark>{hasil}</mark>
        <br />
        <span className="pudar">Persegi besar = 1, batang = 0,1, kotak kecil = 0,01, irisan tipis = 0,001.</span>
      </p>
    </div>
  );
}

const CSS = `
.bd-pilih{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.bd-dua{display:flex;flex-wrap:wrap;gap:16px 32px;justify-content:center}
.bd-satu{margin:0;flex:1 1 200px;max-width:260px;text-align:center}
.bd-angka{font:700 34px var(--tulisan)}
.bd-svg{width:100%;max-width:220px;height:auto}
.bd-batang,.bd-kotak{stroke:none}
.bd-iris{fill:var(--pulpen)}
.bd-grid{stroke:var(--kotak);stroke-width:1}
.bd-tepi{stroke:var(--tinta);stroke-width:2}
.bd-rinci{margin:6px 0 0;font-size:15px}
.bd-hasil{margin:12px 0 0;font-size:18px}
`;
