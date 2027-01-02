import { useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { angkaDesimal } from '~/lib/desimal-persen.ts';

interface Props {
  /** Bilangan antara 0 dan 1, maks 3 angka di belakang koma. */
  nilai?: number;
  /** Tingkat zoom awal: 0 = persepuluhan, 1 = perseratusan, 2 = perseribuan. */
  level?: 0 | 1 | 2;
}

const NAMA = ['persepuluhan', 'perseratusan', 'perseribuan'];
const KIRI = 30;
const U = 580; // lebar garis 0–1 pada zoom 1×
const koma = (s: string) => s.replace('.', ',');

/**
 * Garis bilangan 0–1 yang bisa diperbesar: tiap segmen dibagi 10 lagi.
 * Klik segmen untuk memilih angka di tempat itu dan masuk lebih dalam.
 * Zoom memakai transform CSS pada grup SVG (translateX + scaleX), garis tetap tipis berkat non-scaling-stroke.
 */
export default function GarisDesimal({ nilai = 0.375, level = 0 }: Props) {
  const [d, setD] = useState(() => angkaDesimal(Math.min(0.999, Math.max(0, nilai)), 3));
  const [z, setZ] = useState<number>(level);
  const v = (d[0] * 100 + d[1] * 10 + d[2]) / 1000;
  const vTeks = koma(v.toFixed(3));
  // Awal tampilan dan lebar satu segmen pada tingkat zoom z.
  const awal = z === 0 ? 0 : z === 1 ? d[0] / 10 : d[0] / 10 + d[1] / 100;
  const skala = 10 ** z;
  const lebarSeg = U / 10;
  const keLayar = (x: number) => KIRI + (x - awal) * skala * U;

  const ubahAngka = (i: number, n: number) => setD((lama) => lama.map((a, j) => (j === i ? n : a)));
  const pilihSegmen = (k: number) => {
    ubahAngka(z, k);
    if (z < 2) setZ(z + 1);
  };

  const tick = (x: number, y1: number, y2: number, kunci: string, kelas = '') => (
    <line key={kunci} x1={x * U} x2={x * U} y1={y1} y2={y2} className={kelas} vectorEffect="non-scaling-stroke" />
  );
  const awalSeg1 = d[0] / 10;
  const awalSeg2 = d[0] / 10 + d[1] / 100;

  const labelTeks = (k: number) =>
    z === 0 ? (k === 0 ? '0' : k === 10 ? '1' : koma((k / 10).toFixed(1))) : koma((awal + k / 10 ** (z + 1)).toFixed(z + 1));
  const label = Array.from({ length: 11 }, (_, k) => {
    const teks = labelTeks(k);
    return (
      <text key={k} x={KIRI + k * lebarSeg} y={116} textAnchor="middle" className={k === 0 || k === 10 ? 'gd-ujung' : ''}>
        {teks}
      </text>
    );
  });

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="gd-kontrol">
        {NAMA.map((nama, i) => (
          <Stepper key={nama} label={nama} nilai={d[i]} ubah={(n) => ubahAngka(i, n)} min={0} maks={9} />
        ))}
      </div>
      <div className="gd-kontrol">
        <button className="btn" onClick={() => setZ(z + 1)} disabled={z >= 2}>🔍 Perbesar</button>
        <button className="btn" onClick={() => setZ(z - 1)} disabled={z <= 0}>Perkecil</button>
        <span className="chip" style={{ ['--warna' as string]: 'var(--bab-desimal-persen)' }}>Zoom {skala}×</span>
      </div>

      <div className="gd-gulir">
        <svg viewBox="0 0 640 140" className="gd-svg" role="group" aria-label={`Garis bilangan dari ${labelTeks(0)} sampai ${labelTeks(10)}, dibagi 10 bagian ${NAMA[z]}`}>
          <g className="gd-dunia" style={{ transform: `translateX(${KIRI - awal * skala * U}px) scaleX(${skala})` }} aria-hidden>
            {/* Segmen yang akan diperbesar berikutnya */}
            {z < 2 && <rect x={(z === 0 ? awalSeg1 : awalSeg2) * U} y={44} width={U / 10 ** (z + 1)} height={52} className="gd-sorot" />}
            <line x1={0} x2={U} y1={70} y2={70} className="gd-garis" vectorEffect="non-scaling-stroke" />
            {Array.from({ length: 11 }, (_, k) => tick(k / 10, 46, 94, `a${k}`, 'gd-t0'))}
            {Array.from({ length: 11 }, (_, k) => tick(awalSeg1 + k / 100, 54, 86, `b${k}`, 'gd-t1'))}
            {Array.from({ length: 11 }, (_, k) => tick(awalSeg2 + k / 1000, 60, 80, `c${k}`, `gd-t2 ${z >= 1 ? 'gd-tampak' : ''}`))}
          </g>
          <g key={`label-${z}-${awal}`} className="gd-label" aria-hidden>{label}</g>
          {/* Titik bilangan */}
          <g className="gd-titik" style={{ transform: `translateX(${keLayar(v)}px)` }} aria-hidden>
            <line x1={0} x2={0} y1={30} y2={70} className="gd-tiang" />
            <circle cx={0} cy={70} r={8} />
            <rect x={-30} y={6} width={60} height={26} rx={8} />
            <text x={0} y={25} textAnchor="middle">{vTeks}</text>
          </g>
          {/* Segmen yang bisa diklik */}
          {Array.from({ length: 10 }, (_, k) => {
            const x0 = z === 2 ? KIRI + (k - 0.5) * lebarSeg : KIRI + k * lebarSeg;
            const bawah = koma((awal + k / 10 ** (z + 1)).toFixed(z + 1));
            const teks = z === 2 ? `Taruh titik di ${bawah}` : `Pilih ${k} ${NAMA[z]}, perbesar bagian ${bawah} sampai ${koma((awal + (k + 1) / 10 ** (z + 1)).toFixed(z + 1))}`;
            return (
              <rect
                key={`s${z}-${k}`}
                className="gd-seg"
                x={x0}
                y={36}
                width={lebarSeg}
                height={66}
                role="button"
                tabIndex={0}
                aria-label={teks}
                onClick={() => pilihSegmen(k)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    pilihSegmen(k);
                  }
                }}
              >
                <title>{teks}</title>
              </rect>
            );
          })}
        </svg>
      </div>

      <div className="gd-gulir">
        <table className="gd-tabel">
          <thead>
            <tr>
              <th>satuan</th>
              <th aria-label="koma"></th>
              {NAMA.map((n, i) => <th key={n} data-aktif={i === z || undefined}>{n}<br /><small>1/{10 ** (i + 1)}</small></th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>0</td>
              <td className="gd-koma">,</td>
              {d.map((a, i) => <td key={i} data-aktif={i === z || undefined}>{a}</td>)}
            </tr>
          </tbody>
        </table>
      </div>

      <p className="gd-hasil" aria-live="polite">
        <mark>{vTeks}</mark> = {d[0]} persepuluhan + {d[1]} perseratusan + {d[2]} perseribuan
        {' '}= {d[0]}/10 + {d[1]}/100 + {d[2]}/1000 = {d[0] * 100 + d[1] * 10 + d[2]}/1000.
        <br />
        <span className="pudar">
          Sekarang kamu melihat {z === 0 ? '0 sampai 1' : `${labelTeks(0)} sampai ${labelTeks(10)}`}, dibagi 10 bagian
          {' '}{NAMA[z]}. {z < 2 ? 'Klik satu bagian untuk memperbesarnya.' : 'Klik garis kecil untuk menaruh titik.'}
        </span>
      </p>
    </div>
  );
}

const CSS = `
.gd-kontrol{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;margin-bottom:12px}
.gd-gulir{overflow-x:auto}
.gd-svg{display:block;width:100%;min-width:480px;height:auto;overflow:hidden}
.gd-dunia,.gd-titik{transition:transform .7s cubic-bezier(.3,.7,.3,1)}
.gd-garis{stroke:var(--tinta);stroke-width:3}
.gd-t0{stroke:var(--tinta);stroke-width:3}
.gd-t1{stroke:var(--tinta);stroke-width:2;opacity:.7}
.gd-t2{stroke:var(--pudar);stroke-width:1.5;opacity:0;transition:opacity .5s}
.gd-t2.gd-tampak{opacity:1}
.gd-sorot{fill:color-mix(in srgb,var(--stabilo) 45%,transparent)}
.gd-label text{font:700 15px var(--tulisan);fill:var(--tinta)}
.gd-label text.gd-ujung{font-size:18px}
.gd-label{animation:gd-muncul .5s ease-out both}
@keyframes gd-muncul{from{opacity:0}to{opacity:1}}
.gd-titik circle{fill:var(--pulpen);stroke:var(--sel);stroke-width:3}
.gd-titik .gd-tiang{stroke:var(--pulpen);stroke-width:2;stroke-dasharray:3 3}
.gd-titik rect{fill:var(--stabilo);stroke:var(--tinta);stroke-width:2}
.gd-titik text{font:700 17px var(--tulisan);fill:#1f3c88}
.gd-seg{fill:transparent;cursor:zoom-in}
.gd-seg:hover{fill:color-mix(in srgb,var(--bab-desimal-persen) 25%,transparent)}
.gd-seg:focus-visible{outline:none;fill:color-mix(in srgb,var(--bab-desimal-persen) 35%,transparent);stroke:var(--pulpen);stroke-width:3}
.gd-tabel{margin:12px 0 0;text-align:center;font-size:14px}
.gd-tabel th,.gd-tabel td{border:2px solid var(--tinta);padding:4px 12px;min-width:64px}
.gd-tabel td{font:700 30px var(--tulisan)}
.gd-tabel .gd-koma{min-width:24px;border-left:none;border-right:none;color:var(--pulpen)}
.gd-tabel th:nth-child(2){border-left:none;border-right:none;min-width:24px}
.gd-tabel [data-aktif]{background:var(--stabilo);color:#1f3c88}
.gd-hasil{margin:14px 0 0;font-size:18px}
`;
