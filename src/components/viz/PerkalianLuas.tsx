import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { perkalianLuas, ribuan } from '~/lib/dasar-mesir.ts';

interface Props {
  /** Lebar persegi panjang (dipecah jadi kolom). */
  a?: number;
  /** Tinggi persegi panjang (dipecah jadi baris). */
  b?: number;
  /** Tampilkan stepper untuk mengubah a dan b. */
  ubah?: boolean;
  /** Kunci a = b (untuk unit kuadrat): stepper tunggal. */
  persegi?: boolean;
  /** Batas stepper. */
  maks?: number;
  /** Semua luas langsung terlihat (tanpa menebak per kotak). */
  terbuka?: boolean;
}

const WARNA = ['var(--bab-dasar)', 'var(--bab-cara-hitung)', 'var(--bab-faktor)', 'var(--bab-pecahan)', 'var(--bab-akar)', 'var(--bab-desimal-persen)'];
const MIN = 34; // ukuran minimum satu ruas (px) agar angkanya terbaca

/**
 * Perkalian cara kotak: persegi panjang a × b dipecah per nilai tempat
 * (23 × 14 → (20 + 3) × (10 + 4)); luas tiap kotak dijumlah.
 * Ukuran kotak proporsional; ruas yang sangat kecil dilebarkan sampai MIN px.
 */
export default function PerkalianLuas({ a: a0 = 23, b: b0 = 14, ubah = true, persegi = false, maks = 99, terbuka = false }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(persegi ? a0 : b0);
  const { kolom, baris, kotak, hasil } = perkalianLuas(a, b);
  const total = kolom.length * baris.length;
  const [buka, setBuka] = useState<boolean[]>(() => Array(total).fill(terbuka));
  const [main, setMain] = useState(false);

  useEffect(() => setBuka(Array(total).fill(terbuka)), [a, b, total, terbuka]);

  useEffect(() => {
    if (!main) return;
    const i = buka.indexOf(false);
    if (i < 0) return setMain(false);
    const t = setTimeout(() => setBuka((x) => x.map((v, j) => (j === i ? true : v))), 700);
    return () => clearTimeout(t);
  }, [main, buka]);

  // Skala: muat di lebar ±460 px dan tinggi ±300 px.
  const s = Math.min(460 / a, 300 / b, 26);
  const ruas = (xs: number[]) => xs.map((x) => Math.max(MIN, x * s));
  const lebar = ruas(kolom);
  const tinggi = ruas(baris);
  const kiri = 44; // ruang label baris
  const atas = 30; // ruang label kolom
  const W = kiri + lebar.reduce((p, q) => p + q, 0) + 4;
  const H = atas + tinggi.reduce((p, q) => p + q, 0) + 4;
  const posX = lebar.map((_, i) => kiri + lebar.slice(0, i).reduce((p, q) => p + q, 0));
  const posY = tinggi.map((_, j) => atas + tinggi.slice(0, j).reduce((p, q) => p + q, 0));

  const semua = buka.every(Boolean);
  const terbukaJumlah = kotak.flat().filter((_, i) => buka[i]);
  const toggle = (i: number) => setBuka((x) => x.map((v, j) => (j === i ? !v : v)));

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      {ubah && (
        <div className="pl-kontrol">
          {persegi ? (
            <Stepper label="sisi" labelLengkap="panjang sisi persegi" nilai={a} ubah={(x) => { setA(x); setB(x); }} min={1} maks={maks} />
          ) : (
            <>
              <Stepper label="lebar" labelLengkap="bilangan pertama (lebar)" nilai={a} ubah={setA} min={1} maks={maks} />
              <Stepper label="tinggi" labelLengkap="bilangan kedua (tinggi)" nilai={b} ubah={setB} min={1} maks={maks} />
            </>
          )}
        </div>
      )}
      <div className="pl-kontrol">
        <button className="btn" onClick={() => { setBuka(Array(total).fill(false)); setMain(true); }}>▶ Isi satu per satu</button>
        <button className="btn kecil" onClick={() => { setMain(false); setBuka(Array(total).fill(!semua)); }}>
          {semua ? 'Tutup semua' : 'Buka semua'}
        </button>
      </div>
      <p className="pl-ajak pudar">Ketuk sebuah kotak untuk melihat luasnya.</p>
      <div className="pl-gambar">
        <svg style={{ width: '100%', maxWidth: W, minWidth: Math.min(W, 300) }} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Persegi panjang ${a} × ${b} dipecah menjadi ${total} kotak`}>
          {kolom.map((x, i) => (
            <text key={`k${i}`} x={posX[i] + lebar[i] / 2} y={atas - 10} className="pl-label" aria-hidden>{x}</text>
          ))}
          {baris.map((y, j) => (
            <text key={`b${j}`} x={kiri - 8} y={posY[j] + tinggi[j] / 2 + 6} className="pl-label" textAnchor="end" aria-hidden>{y}</text>
          ))}
          {baris.map((y, j) =>
            kolom.map((x, i) => {
              const idx = j * kolom.length + i;
              const w = lebar[i];
              const h = tinggi[j];
              const tampak = buka[idx];
              const garis: number[][] = [];
              // garis satuan tipis bila tidak terlalu rapat
              if (w / x >= 5) for (let u = 1; u < x; u++) garis.push([posX[i] + (u * w) / x, posY[j], posX[i] + (u * w) / x, posY[j] + h]);
              if (h / y >= 5) for (let u = 1; u < y; u++) garis.push([posX[i], posY[j] + (u * h) / y, posX[i] + w, posY[j] + (u * h) / y]);
              const kecil = Math.min(w, h) < 50;
              return (
                <g
                  key={idx}
                  role="button"
                  tabIndex={0}
                  className="pl-kotak"
                  aria-label={`Kotak ${x} kali ${y}${tampak ? `, luas ${x * y}` : ', ketuk untuk melihat luas'}`}
                  aria-pressed={tampak}
                  onClick={() => toggle(idx)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(idx); } }}
                >
                  <rect x={posX[i]} y={posY[j]} width={w} height={h} style={{ ['--w' as string]: WARNA[idx % WARNA.length] }} data-buka={tampak || undefined} />
                  {garis.map(([x1, y1, x2, y2], g) => <line key={g} x1={x1} y1={y1} x2={x2} y2={y2} className="pl-satuan" />)}
                  <text x={posX[i] + w / 2} y={posY[j] + h / 2 + (kecil ? 5 : 8)} className={kecil ? 'pl-isi kecil' : 'pl-isi'}>
                    {tampak ? ribuan(x * y) : '?'}
                  </text>
                </g>
              );
            }),
          )}
        </svg>
      </div>
      <p className="pl-hasil" aria-live="polite">
        {a} × {b} = ({kolom.join(' + ')}) × ({baris.join(' + ')})<br />
        = {kotak.flat().map((v, i) => (buka[i] ? ribuan(v) : '?')).join(' + ')}
        {semua ? <> = <mark>{ribuan(hasil)}</mark></> : terbukaJumlah.length > 0 ? <span className="pudar"> (baru terbuka {terbukaJumlah.length} dari {total})</span> : null}
      </p>
      <p className="sr-only">
        {a} kali {b}: kotak-kotaknya {kotak.flat().map((v, i) => `${kolom[i % kolom.length]} kali ${baris[Math.floor(i / kolom.length)]} sama dengan ${v}`).join('; ')}. Jumlahnya {hasil}.
      </p>
    </div>
  );
}

const CSS = `
.pl-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:12px}
.pl-ajak{margin:0 0 4px;font-size:15px}
.pl-gambar{overflow-x:auto;padding:4px 0}
.pl-gambar svg{display:block;margin:0 auto;height:auto}
.pl-label{font:700 18px var(--tulisan);fill:var(--pulpen);text-anchor:middle}
.pl-kotak{cursor:pointer;outline:none}
.pl-kotak rect{fill:var(--sel);stroke:var(--tinta);stroke-width:2;transition:fill .25s}
.pl-kotak rect[data-buka]{fill:color-mix(in srgb,var(--w) 60%,var(--sel))}
.pl-kotak:hover rect{fill:var(--kotak)}
.pl-kotak:hover rect[data-buka]{fill:color-mix(in srgb,var(--w) 80%,var(--sel))}
.pl-kotak:focus-visible rect{stroke:var(--pulpen);stroke-width:4}
.pl-satuan{stroke:var(--tinta);stroke-opacity:.15;stroke-width:1;pointer-events:none}
.pl-isi{font:700 22px var(--tulisan);fill:var(--tinta);text-anchor:middle;pointer-events:none}
.pl-isi.kecil{font-size:15px}
.pl-hasil{font-size:19px;margin:12px 0 0;overflow-wrap:anywhere}
`;
