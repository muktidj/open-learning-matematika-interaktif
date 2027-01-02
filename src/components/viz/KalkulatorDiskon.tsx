import { useEffect, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { bulatkan, formatAngka, formatRupiah } from '~/lib/desimal-persen.ts';

type Mode = 'diskon' | 'naik-turun' | 'bunga';

interface Props {
  mode?: Mode;
  /** Harga awal atau tabungan awal (Rupiah). */
  harga?: number;
  diskon1?: number;
  diskon2?: number;
  naik?: number;
  turun?: number;
  /** Bunga sederhana per tahun (persen). */
  bunga?: number;
  tahun?: number;
  /** Tampilkan tombol untuk berganti mode. */
  gantiMode?: boolean;
}

interface Batang {
  label: string;
  nilai: number;
  /** Nilai sebelumnya (bayangan putus-putus), untuk melihat bagian yang dipotong/ditambah. */
  sebelum?: number;
  catatan: string;
}

const NAMA_MODE: Record<Mode, string> = { diskon: 'Diskon bertingkat', 'naik-turun': 'Naik lalu turun', bunga: 'Bunga tabungan' };

/** Model batang untuk persen di dunia nyata: 100% → bagian yang dibayar / harga baru / tabungan + bunga. */
export default function KalkulatorDiskon({
  mode: m0 = 'diskon',
  harga: h0 = 200000,
  diskon1 = 50,
  diskon2 = 20,
  naik: n0 = 20,
  turun: t0 = 20,
  bunga: b0 = 5,
  tahun: y0 = 3,
  gantiMode = true,
}: Props) {
  const [mode, setMode] = useState<Mode>(m0);
  const [h, setH] = useState(h0);
  const [d1, setD1] = useState(diskon1);
  const [d2, setD2] = useState(diskon2);
  const [n, setN] = useState(n0);
  const [t, setT] = useState(t0);
  const [r, setR] = useState(b0);
  const [y, setY] = useState(y0);
  const [tampil, setTampil] = useState(99); // banyak batang yang tampil (animasi ▶)
  const [main, setMain] = useState(false);

  let batang: Batang[] = [];
  let ringkas: ReactNode;
  const persenDariAwal = (x: number) => `${formatAngka(bulatkan((x / h) * 100, 2))}% dari awal`;

  if (mode === 'diskon') {
    const h1 = (h * (100 - d1)) / 100;
    const h2 = (h1 * (100 - d2)) / 100;
    const total = bulatkan(100 - (100 * h2) / h, 2);
    batang = [
      { label: 'Harga awal', nilai: h, catatan: '100%' },
      { label: `Diskon ${d1}%`, nilai: h1, sebelum: h, catatan: `bayar ${100 - d1}% × ${formatRupiah(h)}` },
      { label: `Diskon ${d2}% lagi`, nilai: h2, sebelum: h1, catatan: `bayar ${100 - d2}% × ${formatRupiah(h1)}` },
    ];
    ringkas = (
      <>
        Kamu membayar <mark>{formatRupiah(h2)}</mark>, yaitu {persenDariAwal(h2)}. Potongan totalnya{' '}
        <strong>{formatAngka(total)}%</strong>
        {d1 > 0 && d2 > 0 ? <>, <span className="lingkar">bukan {d1 + d2}%</span>. Diskon kedua dihitung dari harga yang sudah turun.</> : '.'}
      </>
    );
  } else if (mode === 'naik-turun') {
    const h1 = (h * (100 + n)) / 100;
    const h2 = (h1 * (100 - t)) / 100;
    batang = [
      { label: 'Harga awal', nilai: h, catatan: '100%' },
      { label: `Naik ${n}%`, nilai: h1, sebelum: h, catatan: `${100 + n}% × ${formatRupiah(h)}` },
      { label: `Turun ${t}%`, nilai: h2, sebelum: h1, catatan: `${100 - t}% × ${formatRupiah(h1)}` },
    ];
    const selisih = h2 - h;
    ringkas = (
      <>
        Harga akhir <mark>{formatRupiah(h2)}</mark> ({persenDariAwal(h2)}).{' '}
        {n === t && n > 0 ? (
          <>
            <span className="lingkar">Tidak kembali ke {formatRupiah(h)}!</span> Turun {t}% dihitung dari {formatRupiah(h1)} yang lebih besar, jadi potongannya ({formatRupiah(h1 - h2)}) lebih besar dari kenaikannya ({formatRupiah(h1 - h)}).
          </>
        ) : selisih === 0 ? (
          'Sama dengan harga awal.'
        ) : (
          `${selisih > 0 ? 'Lebih mahal' : 'Lebih murah'} ${formatRupiah(Math.abs(selisih))} dari harga awal.`
        )}
      </>
    );
  } else {
    const perTahun = (h * r) / 100;
    batang = Array.from({ length: y + 1 }, (_, k) => ({
      label: k === 0 ? 'Tabungan awal' : `Tahun ke-${k}`,
      nilai: h + perTahun * k,
      sebelum: k ? h + perTahun * (k - 1) : undefined,
      catatan: k === 0 ? '100%' : `+ ${formatRupiah(perTahun)}`,
    }));
    ringkas = (
      <>
        Bunga {r}% per tahun = {r}/100 × {formatRupiah(h)} = <strong>{formatRupiah(perTahun)}</strong> tiap tahun. Setelah {y} tahun:{' '}
        {formatRupiah(h)} + {y} × {formatRupiah(perTahun)} = <mark>{formatRupiah(h + perTahun * y)}</mark>.
        <br />
        <span className="pudar">
          Ini bunga sederhana: bunganya selalu dihitung dari tabungan awal. Bank sungguhan bisa memakai cara lain (bunga majemuk, potongan pajak dan biaya admin), jadi angkanya bisa berbeda.
        </span>
      </>
    );
  }

  const maks = Math.max(...batang.flatMap((b) => [b.nilai, b.sebelum ?? 0]));

  useEffect(() => {
    if (!main) return;
    if (tampil >= batang.length) return setMain(false);
    const id = setTimeout(() => setTampil((k) => k + 1), 800);
    return () => clearTimeout(id);
  }, [main, tampil, batang.length]);

  const ubah = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setMain(false);
    setTampil(99);
  };

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      {gantiMode && (
        <p className="kd-mode" role="group" aria-label="Pilih jenis hitungan">
          {(Object.keys(NAMA_MODE) as Mode[]).map((m) => (
            <button key={m} className="btn kecil" aria-pressed={mode === m} onClick={() => ubah(setMode)(m)}>
              {NAMA_MODE[m]}
            </button>
          ))}
        </p>
      )}
      <div className="kd-kontrol">
        <Stepper label={mode === 'bunga' ? 'tabungan (Rp)' : 'harga (Rp)'} nilai={h} ubah={ubah(setH)} min={10000} maks={10000000} langkah={10000} />
        {mode === 'diskon' && (
          <>
            <Stepper label="diskon 1 (%)" nilai={d1} ubah={ubah(setD1)} min={0} maks={90} langkah={5} />
            <Stepper label="diskon 2 (%)" nilai={d2} ubah={ubah(setD2)} min={0} maks={90} langkah={5} />
          </>
        )}
        {mode === 'naik-turun' && (
          <>
            <Stepper label="naik (%)" nilai={n} ubah={ubah(setN)} min={0} maks={100} langkah={5} />
            <Stepper label="turun (%)" nilai={t} ubah={ubah(setT)} min={0} maks={90} langkah={5} />
          </>
        )}
        {mode === 'bunga' && (
          <>
            <Stepper label="bunga/tahun (%)" nilai={r} ubah={ubah(setR)} min={1} maks={20} />
            <Stepper label="tahun" nilai={y} ubah={ubah(setY)} min={1} maks={10} />
          </>
        )}
        <button className="btn" onClick={() => { setTampil(1); setMain(true); }}>▶ Langkah demi langkah</button>
      </div>

      <ol className="kd-batang">
        {batang.map((b, i) => (
          <li key={`${mode}-${i}`} data-sembunyi={i >= tampil || undefined}>
            <span className="kd-label">{b.label}</span>
            <span className="kd-jalur" aria-hidden>
              <span className="kd-awal" style={{ width: `${(h / maks) * 100}%` }} />
              {b.sebelum !== undefined && <span className="kd-sebelum" style={{ width: `${(b.sebelum / maks) * 100}%` }} />}
              <span className="kd-isi" data-awal={i === 0 || undefined} style={{ width: `${(b.nilai / maks) * 100}%` }} />
            </span>
            <span className="kd-nilai">
              <strong>{formatRupiah(b.nilai)}</strong> <small className="pudar">{b.catatan}</small>
            </span>
          </li>
        ))}
      </ol>
      <p className="kd-hasil" aria-live="polite">{tampil >= batang.length ? ringkas : 'Perhatikan batang berikutnya…'}</p>
    </div>
  );
}

const CSS = `
.kd-mode{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.kd-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:12px}
.kd-kontrol .stepper input{width:120px}
.kd-batang{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.kd-batang li{display:grid;grid-template-columns:120px 1fr;gap:4px 12px;align-items:center;transition:opacity .4s}
.kd-batang li[data-sembunyi]{opacity:0}
.kd-label{font:700 17px var(--tulisan)}
.kd-jalur{position:relative;height:34px}
.kd-jalur > span{position:absolute;left:0;top:0;bottom:0;border-radius:6px}
.kd-awal{border-right:3px dashed var(--pulpen);z-index:2}
.kd-sebelum{border:2px dashed var(--tinta);background:repeating-linear-gradient(135deg,transparent 0 6px,color-mix(in srgb,var(--pudar) 35%,transparent) 6px 9px)}
.kd-isi{background:var(--bab-desimal-persen);border:2px solid var(--tinta);transition:width .5s}
.kd-isi[data-awal]{background:var(--bab-dasar)}
.kd-nilai{grid-column:2;font-size:16px}
.kd-hasil{margin:16px 0 0;font-size:18px}
@media(max-width:520px){.kd-batang li{grid-template-columns:1fr}.kd-nilai{grid-column:1}}
`;
