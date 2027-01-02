import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { buatKisi, namaTempat } from '~/lib/kisi-napier.ts';

interface Props {
  a?: number;
  b?: number;
}

const C = 64; // ukuran satu sel

/**
 * Perkalian kisi (gelosia): a di atas, b di kanan. Tiap sel dibelah diagonal
 * (puluhan di atas, satuan di bawah), lalu angka dijumlah per diagonal.
 * Diagonal yang sama = nilai tempat yang sama.
 */
export default function PerkalianKisi({ a: a0 = 47, b: b0 = 36 }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [langkah, setLangkah] = useState(-1); // -1 = tampil lengkap
  const [main, setMain] = useState(false);

  const kisi = buatKisi(a, b);
  const m = kisi.digitA.length;
  const n = kisi.digitB.length;
  const nSel = m * n;
  const total = nSel + m + n;
  const s = langkah < 0 ? total : langkah;
  const selTerisi = Math.min(s, nSel);
  const diagSelesai = Math.max(0, s - nSel);
  // Diagonal yang sedang disorot: saat menjumlah, diagonal terakhir yang dikerjakan.
  const diagAktif = s > nSel && s <= total && langkah >= 0 ? diagSelesai - 1 : -1;
  const selAktif = langkah > 0 && s <= nSel ? s - 1 : -1;

  useEffect(() => {
    if (!main) return;
    if (langkah >= total) return setMain(false);
    const t = setTimeout(() => setLangkah((l) => l + 1), 900);
    return () => clearTimeout(t);
  }, [main, langkah, total]);

  const ganti = (fn: () => void) => {
    fn();
    setMain(false);
    setLangkah(-1);
  };

  const L = C * 1.1; // ruang kiri (hasil)
  const T = C * 0.8; // ruang atas (digit a)
  const W = L + m * C + C * 0.8;
  const H = T + n * C + C * 1.1;
  const hasilStr = String(kisi.hasil);

  // Kalimat penjelasan langkah saat ini.
  let teks: string;
  if (langkah === 0) teks = 'Kisi masih kosong. Tekan "Maju" atau "▶" untuk mengisi sel satu per satu.';
  else if (s <= nSel && langkah > 0) {
    const c = kisi.sel[s - 1];
    teks = `${c.da} × ${c.db} = ${c.puluhan * 10 + c.satuan}. Tulis ${c.puluhan} di atas diagonal (puluhan) dan ${c.satuan} di bawahnya (satuan).`;
  } else if (diagAktif >= 0) {
    const d = kisi.diagonal[diagAktif];
    const isi = [...d.angka, ...(d.simpananMasuk ? [d.simpananMasuk] : [])];
    teks =
      `Diagonal ${namaTempat(d.k)}: ${isi.length ? isi.join(' + ') : '0'}${d.simpananMasuk ? ' (termasuk simpanan)' : ''} = ${d.jumlah}. ` +
      (d.simpananKeluar ? `Tulis ${d.ditulis}, simpan ${d.simpananKeluar} ke diagonal berikutnya.` : `Tulis ${d.ditulis}.`) +
      (diagAktif === m + n - 1 ? ` Baca dari kiri atas, turun, lalu ke kanan: ${a} × ${b} = ${kisi.hasil}.` : '');
  } else teks = `Baca angka di luar kisi dari kiri atas, turun, lalu ke kanan bawah: ${a} × ${b} = ${kisi.hasil}.`;

  // Posisi label hasil diagonal k (di luar kisi).
  const posLabel = (k: number) =>
    k < m
      ? { x: L + (m - 1 - k + 0.15) * C, y: T + n * C + C * 0.55 }
      : { x: L - C * 0.45, y: T + (m + n - 1 - k + 0.85) * C };

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="pk-kontrol">
        <Stepper label="a" labelLengkap="bilangan pertama" nilai={a} ubah={(x) => ganti(() => setA(x))} min={1} maks={999} />
        <span className="pk-kali" aria-hidden>×</span>
        <Stepper label="b" labelLengkap="bilangan kedua" nilai={b} ubah={(x) => ganti(() => setB(x))} min={1} maks={999} />
      </div>
      <div className="pk-tombol">
        <button className="btn utama" onClick={() => { setLangkah(0); setMain(true); }}>▶ Isi langkah demi langkah</button>
        <button className="btn" onClick={() => { setMain(false); setLangkah(Math.max(0, s - 1)); }} disabled={s <= 0}>◀ Mundur</button>
        <button className="btn" onClick={() => { setMain(false); setLangkah(Math.min(total, s + 1)); }} disabled={s >= total}>Maju ▶</button>
        <button className="btn" onClick={() => { setMain(false); setLangkah(-1); }}>Tampilkan semua</button>
      </div>

      <div className="pk-gulir">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="pk-svg" aria-hidden>
          {/* Sel: segitiga puluhan (kiri atas) dan satuan (kanan bawah) */}
          {kisi.sel.map((c, idx) => {
            const x = L + c.j * C;
            const y = T + c.i * C;
            const terisi = idx < selTerisi;
            const aktif = idx === selAktif;
            const warnaP = c.kPuluhan === diagAktif ? 'aktif' : terisi && s > nSel ? `pita${c.kPuluhan % 2}` : '';
            const warnaS = c.kSatuan === diagAktif ? 'aktif' : terisi && s > nSel ? `pita${c.kSatuan % 2}` : '';
            return (
              <g key={`${c.i}-${c.j}`} className={aktif ? 'pk-selaktif' : ''}>
                <polygon points={`${x},${y} ${x + C},${y} ${x},${y + C}`} className={`pk-seg ${warnaP}`} />
                <polygon points={`${x + C},${y} ${x + C},${y + C} ${x},${y + C}`} className={`pk-seg ${warnaS}`} />
                <rect x={x} y={y} width={C} height={C} className="pk-kotak" />
                {terisi && (
                  <>
                    <text x={x + C * 0.3} y={y + C * 0.4} className={`pk-angka ${c.kPuluhan === diagAktif ? 'gelap' : ''}`}>{c.puluhan}</text>
                    <text x={x + C * 0.7} y={y + C * 0.82} className={`pk-angka ${c.kSatuan === diagAktif ? 'gelap' : ''}`}>{c.satuan}</text>
                  </>
                )}
              </g>
            );
          })}
          {/* Diagonal di dalam sel dan perpanjangannya ke luar kisi */}
          {kisi.sel.map((c) => {
            const x = L + c.j * C;
            const y = T + c.i * C;
            return <line key={`d${c.i}-${c.j}`} x1={x + C} y1={y} x2={x} y2={y + C} className="pk-diag" />;
          })}
          {Array.from({ length: m }, (_, j) => (
            <line key={`eb${j}`} x1={L + j * C} y1={T + n * C} x2={L + j * C - C * 0.75} y2={T + n * C + C * 0.75} className="pk-diag luar" />
          ))}
          {Array.from({ length: n - 1 }, (_, i) => (
            <line key={`el${i}`} x1={L} y1={T + (i + 1) * C} x2={L - C * 0.75} y2={T + (i + 1) * C + C * 0.75} className="pk-diag luar" />
          ))}
          {/* Digit a di atas, digit b di kanan */}
          {kisi.digitA.map((d, j) => (
            <text key={`a${j}`} x={L + (j + 0.5) * C} y={T - C * 0.22} className={`pk-kepala ${selAktif >= 0 && kisi.sel[selAktif].j === j ? 'nyala' : ''}`}>{d}</text>
          ))}
          {kisi.digitB.map((d, i) => (
            <text key={`b${i}`} x={L + m * C + C * 0.4} y={T + (i + 0.62) * C} className={`pk-kepala ${selAktif >= 0 && kisi.sel[selAktif].i === i ? 'nyala' : ''}`}>{d}</text>
          ))}
          {/* Hasil tiap diagonal */}
          {kisi.diagonal.map((d) => {
            if (d.k >= diagSelesai) return null;
            const p = posLabel(d.k);
            const nolDepan = d.k === m + n - 1 && d.ditulis === 0;
            const simpanBerikut = d.simpananKeluar && d.k + 1 < m + n && d.k + 1 >= diagSelesai ? posLabel(d.k + 1) : null;
            return (
              <g key={`h${d.k}`}>
                <text x={p.x} y={p.y} className={`pk-hasil ${nolDepan ? 'nol' : ''}`}>{d.ditulis}</text>
                {simpanBerikut && <text x={simpanBerikut.x + C * 0.22} y={simpanBerikut.y - C * 0.28} className="pk-simpan">+{d.simpananKeluar}</text>}
              </g>
            );
          })}
          {diagAktif >= 0 && (
            <text x={posLabel(diagAktif).x - (diagAktif < m ? 0 : C * 0.05)} y={posLabel(diagAktif).y + C * 0.32} className="pk-tempat">
              {namaTempat(diagAktif)}
            </text>
          )}
        </svg>
      </div>

      <p className="pk-teks" aria-live="polite">{teks}</p>
      <p className="pk-catat pudar">
        Kenapa per diagonal? Bergeser satu sel ke <strong>kiri</strong> membuat nilainya 10 kali lebih besar, bergeser satu sel ke{' '}
        <strong>bawah</strong> membuatnya 10 kali lebih kecil. Jadi angka-angka dalam satu diagonal selalu punya{' '}
        <mark>nilai tempat yang sama</mark>: satuan, puluhan, ratusan, …
      </p>
      <p className="sr-only">
        Kisi {a} × {b} punya {n} baris dan {m} kolom. Jumlah per diagonal dari kanan bawah:{' '}
        {kisi.diagonal.map((d) => `${namaTempat(d.k)} ${d.jumlah}`).join(', ')}. Hasilnya {hasilStr}.
      </p>
    </div>
  );
}

const CSS = `
.pk-kontrol{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-bottom:12px}
.pk-kali{font:700 28px var(--tulisan)}
.pk-tombol{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}
.pk-gulir{overflow-x:auto;padding:4px 0}
.pk-svg{display:block;margin:0 auto;max-width:none}
.pk-kotak{fill:none;stroke:var(--tinta);stroke-width:2.5}
.pk-seg{fill:var(--sel);transition:fill .25s}
.pk-seg.pita0{fill:var(--kotak)}
.pk-seg.pita1{fill:var(--sel)}
.pk-seg.aktif{fill:var(--stabilo)}
.pk-selaktif .pk-seg{fill:color-mix(in srgb,var(--stabilo) 55%,var(--sel))}
.pk-diag{stroke:var(--tinta);stroke-width:1.5}
.pk-diag.luar{stroke-dasharray:4 4;stroke:var(--pudar)}
.pk-angka{font:700 20px var(--tulisan);fill:var(--tinta);text-anchor:middle;dominant-baseline:middle}
.pk-angka.gelap{fill:#1f3c88}
.pk-kepala{font:700 28px var(--tulisan);fill:var(--tinta);text-anchor:middle;dominant-baseline:middle}
.pk-kepala.nyala{fill:var(--pulpen)}
.pk-hasil{font:700 26px var(--tulisan);fill:var(--pulpen);text-anchor:middle;dominant-baseline:middle}
.pk-hasil.nol{fill:var(--pudar)}
.pk-simpan{font:700 14px var(--huruf);fill:var(--pulpen);text-anchor:middle}
.pk-tempat{font:12px var(--huruf);fill:var(--pudar);text-anchor:middle}
.pk-teks{min-height:3em;font-size:18px;margin:12px 0 4px}
.pk-catat{font-size:15px;margin:0}
`;
