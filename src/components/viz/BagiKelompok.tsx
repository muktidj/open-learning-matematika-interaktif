import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { fpb } from '~/lib/matematika.ts';
import { teksCampuran } from '~/lib/pecahan.ts';
import { CSS_PECAHAN, TulisPecahan } from './BatangPecahan.tsx';

interface Props {
  /** Pembilang: banyak kelompok yang diambil. */
  a?: number;
  /** Penyebut: banyak kelompok sama besar. */
  b?: number;
  /** Banyak benda. */
  n?: number;
  /** Batas benda yang digambar satu per satu; di atasnya tampil sebagai batang. */
  maksTitik?: number;
}

/**
 * "a/b dari N": N benda dibagikan ke b kelompok sama besar, lalu a kelompok diambil (disorot stabilo).
 * Tombol ▶ membagikan benda satu per satu, bergiliran ke setiap kelompok. Sisa yang tidak bisa dibagi rata
 * ditampilkan terpisah.
 */
export default function BagiKelompok({ a: a0 = 1, b: b0 = 3, n: n0 = 27, maksTitik = 60 }: Props) {
  const [b, setB] = useState(b0);
  const [a, setA] = useState(Math.min(a0, b0));
  const [n, setN] = useState(n0);
  const [dibagi, setDibagi] = useState(n0); // banyak benda yang sudah keluar dari tumpukan
  const [main, setMain] = useState(false);

  const tiap = Math.floor(n / b);
  const sisa = n % b;
  const penuh = tiap * b; // benda yang bisa dibagi rata
  const titik = n <= maksTitik;
  const selesai = dibagi >= n;

  useEffect(() => {
    if (!main) return;
    if (dibagi >= n) return setMain(false);
    const t = setTimeout(() => setDibagi((d) => d + 1), Math.max(45, Math.min(220, 3000 / n)));
    return () => clearTimeout(t);
  }, [main, dibagi, n]);

  const ulang = (f: () => void) => {
    f();
    setMain(false);
    setDibagi(Number.MAX_SAFE_INTEGER);
  };
  const ubahB = (x: number) => ulang(() => { setB(x); setA((y) => Math.min(y, x)); });

  // Isi kelompok k saat ini: benda ke-i (i < dibagi, i < penuh) masuk kelompok i % b.
  const keluar = Math.min(dibagi, n);
  const masukRata = Math.min(keluar, penuh);
  const isi = (k: number) => Math.floor(masukRata / b) + (k < masukRata % b ? 1 : 0);
  const diSisa = Math.max(0, keluar - penuh);
  const diTumpukan = n - keluar;

  // Hasil a/b dari n = a × n / b
  const g = fpb(a * n, b) || 1;
  const [ha, hb] = [(a * n) / g, b / g];
  const hasilTeks = teksCampuran(ha, hb);

  const bulatan = (k: number, kelas = '') => Array.from({ length: k }, (_, i) => <i key={i} className={kelas} />);

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS_PECAHAN + CSS}</style>
      <div className="bk-kontrol">
        <Stepper label="ambil" labelLengkap="banyak kelompok yang diambil (pembilang)" nilai={a} ubah={(x) => setA(x)} min={1} maks={b} />
        <Stepper label="dibagi" labelLengkap="banyak kelompok (penyebut)" nilai={b} ubah={ubahB} min={2} maks={10} />
        <Stepper label="benda" labelLengkap="banyak benda" nilai={n} ubah={(x) => ulang(() => setN(x))} min={1} maks={200} />
        <button
          className="btn"
          onClick={() => {
            setDibagi(0);
            setMain(true);
          }}
        >
          ▶ Bagikan satu per satu
        </button>
      </div>

      <p className="bk-judul">
        <TulisPecahan a={a} b={b} warna="var(--stabilo)" /> dari <strong>{n}</strong>
      </p>

      {diTumpukan > 0 && (
        <div className="bk-tumpuk" aria-hidden>
          <span className="bk-label">Belum dibagi: {diTumpukan}</span>
          {titik ? <div className="bk-titik">{bulatan(diTumpukan)}</div> : <div className="bk-batang" style={{ width: `${(diTumpukan / n) * 100}%` }} />}
        </div>
      )}

      <div className="bk-kelompok" role="group" aria-label={`${b} kelompok, klik untuk memilih berapa kelompok yang diambil`}>
        {Array.from({ length: b }, (_, k) => {
          const diambil = k < a;
          return (
            <button
              key={k}
              type="button"
              className="bk-kotak"
              data-ambil={diambil || undefined}
              aria-pressed={diambil}
              aria-label={`Kelompok ${k + 1}, isi ${isi(k)}${diambil ? ', diambil' : ''}. Ambil ${k + 1} kelompok.`}
              onClick={() => setA(k + 1)}
            >
              <span className="bk-no" aria-hidden>
                {k + 1}
              </span>
              {titik ? (
                <span className="bk-titik" aria-hidden>
                  {bulatan(isi(k))}
                </span>
              ) : (
                <span className="bk-isi" aria-hidden>
                  <span className="bk-batang" style={{ height: `${tiap ? (isi(k) / tiap) * 100 : 0}%` }} />
                </span>
              )}
              <span className="bk-jumlah" aria-hidden>
                {isi(k)}
              </span>
            </button>
          );
        })}
      </div>

      {sisa > 0 && diSisa > 0 && (
        <div className="bk-sisa" aria-hidden>
          <span className="bk-label">Sisa (tidak bisa dibagi rata): {diSisa}</span>
          {titik && <div className="bk-titik">{bulatan(diSisa, 'sisa')}</div>}
        </div>
      )}

      <div className="bk-hasil" aria-live="polite">
        {!selesai ? (
          <p>Membagikan… {keluar} dari {n} benda.</p>
        ) : sisa === 0 ? (
          <p>
            {n} ÷ {b} = <strong>{tiap}</strong> tiap kelompok. Ambil {a} kelompok: {a} × {tiap} ={' '}
            <mark>{a * tiap}</mark>.<br />
            Jadi {a}/{b} dari {n} = <strong>{a * tiap}</strong>.
          </p>
        ) : (
          <p>
            {n} ÷ {b} = {tiap} sisa <span className="lingkar">{sisa}</span>. Bendanya tidak habis dibagi {b}.
            <br />
            Kalau bendanya bisa dipotong (kue, bukan kelereng), kali dulu baru bagi: {a} × {n} = {a * n}, lalu {a * n} ÷ {b} ={' '}
            <mark>{hasilTeks}</mark>
            {hb > 1 && ha > hb ? ` (= ${ha}/${hb})` : ''}.
          </p>
        )}
      </div>
    </div>
  );
}

const CSS = `
.bk-kontrol{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-bottom:12px}
.bk-judul{margin:4px 0 12px;font:700 22px var(--tulisan)}
.bk-label{display:block;font-size:15px;color:var(--pudar);margin-bottom:4px}
.bk-tumpuk,.bk-sisa{margin:8px 0}
.bk-titik{display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start}
.bk-titik i{width:12px;height:12px;border-radius:50%;border:2px solid var(--tinta);background:var(--bab-dasar);flex:none}
.bk-titik i.sisa{background:var(--pulpen)}
.bk-batang{display:block;min-height:16px;background:var(--bab-dasar);border:2px solid var(--tinta);border-radius:4px}
.bk-kelompok{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px;margin:10px 0}
.bk-kotak{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:6px;min-height:96px;padding:22px 8px 8px;
  border:2px dashed var(--tinta);border-radius:var(--r);background:var(--sel);color:var(--tinta);cursor:pointer;font:inherit;text-align:left}
.bk-kotak[data-ambil]{border-style:solid;background:color-mix(in srgb,var(--stabilo) 55%,var(--sel));box-shadow:3px 3px 0 var(--bayang)}
.bk-no{position:absolute;top:2px;left:8px;font:700 14px var(--tulisan);color:var(--pudar)}
.bk-kotak[data-ambil] .bk-no{color:#1f3c88}
.bk-jumlah{align-self:flex-end;font:700 18px var(--tulisan)}
.bk-kotak[data-ambil] .bk-jumlah{color:#1f3c88}
.bk-isi{display:flex;align-items:flex-end;height:60px}
.bk-isi .bk-batang{width:100%;min-height:0}
.bk-hasil p{margin:12px 0 0;font-size:18px}
`;
