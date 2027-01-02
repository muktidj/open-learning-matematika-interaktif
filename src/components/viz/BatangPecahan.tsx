import { useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { fpb } from '~/lib/matematika.ts';
import { faktorBersama, jenisPecahan, keCampuran, teksDesimal, teksPecahan, teksPersen } from '~/lib/pecahan.ts';

/* ------------------------------------------------------------------
   Kepingan bersama untuk komponen bab Pecahan (dipakai juga oleh
   SamakanPenyebut, GarisPecahan, HitungPecahan). Render <style>{CSS_PECAHAN}</style>
   di komponen yang memakainya.
------------------------------------------------------------------- */

/** Pecahan bertumpuk ala tulisan tangan. */
export function TulisPecahan({ a, b, warna, besar }: { a: ReactNode; b: ReactNode; warna?: string; besar?: boolean }) {
  return (
    <span className={`bp-frac${besar ? ' besar' : ''}`} style={warna ? { ['--w' as string]: warna } : undefined}>
      <span>{a}</span>
      <span>{b}</span>
    </span>
  );
}

/** Panah dengan pengali di atas dan di bawah, ditulis seperti coretan pulpen merah. */
export function Panah({ teks }: { teks: string }) {
  return (
    <span className="bp-panah">
      <span className="lingkar">{teks}</span>
      <span aria-hidden>→</span>
      <span className="lingkar">{teks}</span>
    </span>
  );
}

interface BatangProps {
  /** Banyak bagian yang diarsir (warna pertama). Boleh > b. */
  a: number;
  /** Banyak bagian dalam satu utuh. */
  b: number;
  /** Banyak utuh yang digambar (bawaan: secukupnya). */
  utuh?: number;
  /** Bagian berwarna kedua sesudah bagian pertama (untuk penjumlahan). */
  a2?: number;
  /** Bagian terakhir dari arsiran pertama yang dicoret (untuk pengurangan). */
  coret?: number;
  /** Garis tebal tiap n bagian (menunjukkan potongan lama sebelum dipotong lagi). */
  tebalTiap?: number;
  warna?: string;
  warna2?: string;
  bentuk?: 'batang' | 'lingkaran';
  /** Klik bagian ke-i (0-based). */
  klik?: (i: number) => void;
}

/** Batang (atau lingkaran) yang dipotong b bagian sama besar, a bagian diarsir. */
export function Batang({ a, b, utuh, a2 = 0, coret = 0, tebalTiap = 1, warna = 'var(--stabilo)', warna2 = 'var(--bab-desimal-persen)', bentuk = 'batang', klik }: BatangProps) {
  const n = Math.max(1, utuh ?? Math.ceil((a + a2) / b));
  const isi = (i: number) => (i < a ? (i >= a - coret ? 'coret' : '1') : i < a + a2 ? '2' : undefined);
  if (bentuk === 'lingkaran') {
    return (
      <div className="bp-lingkaran" aria-hidden>
        {Array.from({ length: n }, (_, u) => (
          <svg key={u} viewBox="-2 -2 104 104">
            {b === 1 ? (
              <circle cx="50" cy="50" r="48" className="bp-iris" data-isi={isi(u)} style={{ ['--w' as string]: isi(u) === '2' ? warna2 : warna }} onClick={klik && (() => klik(u))} />
            ) : (
              Array.from({ length: b }, (_, j) => {
                const i = u * b + j;
                const t0 = (j / b) * 2 * Math.PI - Math.PI / 2;
                const t1 = ((j + 1) / b) * 2 * Math.PI - Math.PI / 2;
                const [x0, y0, x1, y1] = [50 + 48 * Math.cos(t0), 50 + 48 * Math.sin(t0), 50 + 48 * Math.cos(t1), 50 + 48 * Math.sin(t1)];
                const tebal = j % tebalTiap === 0;
                return (
                  <path
                    key={j}
                    d={`M50 50 L${x0.toFixed(2)} ${y0.toFixed(2)} A48 48 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`}
                    className="bp-iris"
                    data-isi={isi(i)}
                    data-tipis={!tebal || undefined}
                    style={{ ['--w' as string]: isi(i) === '2' ? warna2 : warna }}
                    onClick={klik && (() => klik(i))}
                  />
                );
              })
            )}
          </svg>
        ))}
      </div>
    );
  }
  return (
    <div className="bp-baris" aria-hidden>
      {Array.from({ length: n }, (_, u) => (
        <div key={u} className="bp-batang" style={{ gridTemplateColumns: `repeat(${b}, 1fr)` }}>
          {Array.from({ length: b }, (_, j) => {
            const i = u * b + j;
            return (
              <i
                key={`${b}-${j}`}
                data-isi={isi(i)}
                data-tipis={j % tebalTiap !== 0 || undefined}
                style={{ ['--w' as string]: isi(i) === '2' ? warna2 : warna }}
                onClick={klik && (() => klik(i))}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export const CSS_PECAHAN = `
.bp-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font:700 26px/1.05 var(--tulisan);margin:0 4px;color:var(--tinta)}
.bp-frac.besar{font-size:34px}
.bp-frac>span{padding:0 6px}
.bp-frac>span+span{border-top:2.5px solid var(--tinta)}
.bp-frac[style]>span:first-child{background:linear-gradient(100deg,transparent 4%,var(--w) 6% 94%,transparent 96%);color:#1f3c88}
.bp-panah{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font:700 16px/1.2 var(--tulisan);margin:0 6px;color:var(--pulpen)}
.bp-panah>span:nth-child(2){font-size:22px;line-height:1}
.bp-panah .lingkar{font-size:15px}
.bp-baris{display:flex;gap:10px;width:100%}
.bp-batang{flex:1;display:grid;height:56px;border:2.5px solid var(--tinta);border-radius:6px;overflow:hidden;background:var(--sel)}
.bp-batang i{border-left:2px solid var(--tinta);cursor:inherit;animation:bp-muncul .35s ease-out both}
.bp-batang i:first-child{border-left:0}
.bp-batang i[data-tipis]{border-left:1px dashed color-mix(in srgb,var(--tinta) 70%,transparent)}
.bp-batang i[data-isi],.bp-iris[data-isi]{background:var(--w);fill:var(--w)}
.bp-batang i[data-isi]{background-image:repeating-linear-gradient(-45deg,transparent 0 7px,color-mix(in srgb,#1f3c88 18%,transparent) 7px 8px)}
.bp-batang i[data-isi=coret]{background:repeating-linear-gradient(-45deg,var(--sel) 0 5px,var(--pulpen) 5px 7px);opacity:.75}
.bp-lingkaran{display:flex;flex-wrap:wrap;gap:12px}
.bp-lingkaran svg{width:min(150px,40vw);height:auto;overflow:visible}
.bp-iris{fill:var(--sel);stroke:var(--tinta);stroke-width:2;stroke-linejoin:round}
.bp-iris[data-tipis]{stroke-dasharray:3 3;stroke-width:1}
.bp-iris[data-isi=coret]{fill:var(--pulpen);opacity:.35}
@keyframes bp-muncul{from{opacity:.3}to{opacity:1}}
`;

/* ------------------------------------------------------------------ */

interface Props {
  a?: number;
  b?: number;
  bentuk?: 'batang' | 'lingkaran';
  /** Tampilkan tombol untuk berganti batang ↔ lingkaran. */
  gantiBentuk?: boolean;
  /** Tampilkan jenis pecahan, bentuk sederhana, campuran, desimal, persen. */
  tampilInfo?: boolean;
  /** Tombol "potong lagi ×2, ×3" dan "gabung ÷n" (pecahan senilai & menyederhanakan). */
  senilai?: boolean;
  maksPenyebut?: number;
  /** Pembilang terbesar sebagai kelipatan penyebut (1 = paling banyak satu utuh). */
  maksUtuh?: number;
  /** Nama benda untuk teks, mis. "martabak". */
  benda?: string;
}

/** Batang pecahan interaktif (lanjutan "Lab pecahan"). */
export default function BatangPecahan({
  a: a0 = 3,
  b: b0 = 4,
  bentuk: bentuk0 = 'batang',
  gantiBentuk = true,
  tampilInfo = false,
  senilai = false,
  maksPenyebut = 12,
  maksUtuh = 3,
  benda,
}: Props) {
  const [awal, setAwal] = useState({ a: a0, b: b0 });
  const [kini, setKini] = useState({ a: a0, b: b0 });
  const [riwayat, setRiwayat] = useState<{ op: '×' | '÷'; k: number; a: number; b: number }[]>([]);
  const [bentuk, setBentuk] = useState(bentuk0);

  const { a, b } = kini;
  const ubahAwal = (x: { a: number; b: number }) => {
    const v = { a: Math.min(x.a, x.b * maksUtuh), b: x.b };
    setAwal(v);
    setKini(v);
    setRiwayat([]);
  };
  const potong = (k: number) => {
    setKini({ a: a * k, b: b * k });
    setRiwayat((r) => [...r, { op: '×', k, a: a * k, b: b * k }]);
  };
  const gabung = (k: number) => {
    setKini({ a: a / k, b: b / k });
    setRiwayat((r) => [...r, { op: '÷', k, a: a / k, b: b / k }]);
  };
  const g = fpb(a, b) || 1;
  const camp = keCampuran(a, b);
  const bersama = faktorBersama(a, b).slice(0, 4);
  const utuh = Math.max(1, Math.ceil(a / b));

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS_PECAHAN + CSS}</style>
      <div className="bp-kontrol">
        <Stepper label="pembilang" labelLengkap="pembilang (bagian yang diarsir)" nilai={awal.a} ubah={(x) => ubahAwal({ a: x, b: awal.b })} min={0} maks={awal.b * maksUtuh} />
        <Stepper label="penyebut" labelLengkap="penyebut (banyak potongan sama besar)" nilai={awal.b} ubah={(x) => ubahAwal({ a: awal.a, b: x })} min={1} maks={maksPenyebut} />
        {gantiBentuk && (
          <div className="bp-pilih" role="group" aria-label="Bentuk gambar">
            <button className="btn kecil" aria-pressed={bentuk === 'batang'} onClick={() => setBentuk('batang')}>🍫 Batang</button>
            <button className="btn kecil" aria-pressed={bentuk === 'lingkaran'} onClick={() => setBentuk('lingkaran')}>🍕 Lingkaran</button>
          </div>
        )}
      </div>

      <div className="bp-utama">
        <TulisPecahan a={a} b={b} warna="var(--stabilo)" besar />
        <div className="bp-gambar">
          <Batang
            a={a}
            b={b}
            utuh={utuh}
            bentuk={bentuk}
            tebalTiap={b / awal.b >= 1 && Number.isInteger(b / awal.b) ? b / awal.b : 1}
            klik={riwayat.length === 0 ? (i) => ubahAwal({ a: a === i + 1 ? i : i + 1, b }) : undefined}
          />
        </div>
      </div>
      <p className="bp-teks">
        {utuh > 1 ? 'Tiap utuh' : `Satu ${benda ?? 'utuh'}`} dipotong <strong>{b}</strong> bagian sama besar, <mark>{a}</mark> bagian diarsir: itulah{' '}
        <strong>{a}/{b}</strong>{benda ? ` ${benda}` : ''}.
        {riwayat.length === 0 && <span className="pudar"> (Klik potongan untuk mengarsir.)</span>}
      </p>

      {senilai && (
        <div className="bp-senilai">
          <div className="bp-tombol">
            <button className="btn" onClick={() => potong(2)} disabled={b * 2 > 48}>✂ Potong lagi ×2</button>
            <button className="btn" onClick={() => potong(3)} disabled={b * 3 > 48}>✂ Potong lagi ×3</button>
            {bersama.map((k) => (
              <button key={k} className="btn" onClick={() => gabung(k)}>🤝 Gabung tiap {k} potong (÷{k})</button>
            ))}
            {riwayat.length > 0 && <button className="btn kecil" onClick={() => ubahAwal(awal)}>↺ Ulang</button>}
          </div>
          {riwayat.length > 0 && (
            <p className="bp-rantai" aria-label={`${awal.a}/${awal.b} = ${riwayat.map((r) => `${r.a}/${r.b}`).join(' = ')}`}>
              <TulisPecahan a={awal.a} b={awal.b} />
              {riwayat.map((r, i) => (
                <span key={i}>
                  <Panah teks={`${r.op}${r.k}`} />
                  <TulisPecahan a={r.a} b={r.b} />
                </span>
              ))}
            </p>
          )}
          <p className="bp-teks" aria-live="polite">
            {riwayat.length === 0
              ? 'Tekan "potong lagi": setiap potongan dibelah, tapi luas arsirannya tidak berubah sedikit pun.'
              : riwayat[riwayat.length - 1].op === '×'
                ? `Potongannya jadi ${riwayat[riwayat.length - 1].k} kali lebih banyak dan lebih kecil. Pembilang dan penyebut sama-sama dikali ${riwayat[riwayat.length - 1].k}, arsirannya tetap sama luas.`
                : `Tiap ${riwayat[riwayat.length - 1].k} potong digabung jadi satu. Pembilang dan penyebut sama-sama dibagi ${riwayat[riwayat.length - 1].k}, arsirannya tetap sama luas.`}
            {bersama.length === 0 && a > 0 && ' Sekarang tidak ada lagi potongan yang bisa digabung rata: ini bentuk paling sederhana.'}
          </p>
        </div>
      )}

      {tampilInfo && (
        <dl className="bp-info">
          <div><dt>Jenis</dt><dd>{jenisPecahan(a, b)}</dd></div>
          <div>
            <dt>Paling sederhana</dt>
            <dd>
              {a === 0 ? '0' : g === 1 ? `${a}/${b} sudah paling sederhana (FPB = 1)` : `FPB(${a}, ${b}) = ${g} → ${teksPecahan(a / g, b / g)}`}
            </dd>
          </div>
          {a > b && camp.sisa > 0 && (
            <div><dt>Campuran</dt><dd>{camp.bulat} utuh dan {camp.sisa}/{b} = <strong>{camp.bulat} {camp.sisa}/{b}</strong></dd></div>
          )}
          <div><dt>Desimal</dt><dd>{teksDesimal(a, b)}</dd></div>
          <div><dt>Persen</dt><dd>{teksPersen(a, b)}</dd></div>
        </dl>
      )}
    </div>
  );
}

const CSS = `
.bp-kontrol{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-bottom:16px}
.bp-pilih{display:flex;gap:8px}
.bp-utama{display:flex;align-items:center;gap:16px}
.bp-gambar{flex:1;overflow-x:auto;padding:4px 2px}
.bp-gambar i,.bp-gambar path,.bp-gambar circle{cursor:pointer}
.bp-teks{margin:12px 0 0}
.bp-senilai{margin-top:12px;padding-top:12px;border-top:2px dashed var(--kotak)}
.bp-tombol{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.bp-rantai{display:flex;flex-wrap:wrap;align-items:center;gap:2px;margin:14px 0 0}
.bp-rantai>span{display:inline-flex;align-items:center}
.bp-info{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 16px;margin:16px 0 0}
.bp-info div{padding:8px 12px;border:2px solid var(--kotak);border-radius:8px;background:var(--sel)}
.bp-info dt{font-size:14px;color:var(--pudar)}
.bp-info dd{margin:0;font:700 20px var(--tulisan)}
@media(max-width:640px){.bp-utama{flex-direction:column;align-items:stretch}.bp-utama>.bp-frac{align-self:center}}
`;
