import { useState } from 'react';
import { teksDesimalTepat, teksPersenTepat } from '~/lib/pecahan.ts';

type Keluarga = 's' | 'l' | 'd' | 't' | 'k';
type Mode = 'semua' | 'pecahan' | 'desimal' | 'persen';
type Kolom = Exclude<Mode, 'semua'>;

interface Baris {
  a: number;
  b: number;
  kel: Keluarga;
  tip: string;
}

const NAMA_KELUARGA: Record<Keluarga, string> = {
  s: 'Setengah & seperempat',
  l: 'Seperlima',
  d: 'Seperdelapan',
  t: 'Sepertiga & seperenam',
  k: 'Pecahan kecil',
};

const BARIS: Baris[] = [
  { a: 1, b: 2, kel: 's', tip: 'Setengah: 100 ÷ 2 = 50.' },
  { a: 1, b: 4, kel: 's', tip: 'Setengahnya 1/2: 50% ÷ 2 = 25%.' },
  { a: 3, b: 4, kel: 's', tip: '3 × 25% = 75%.' },
  { a: 1, b: 5, kel: 'l', tip: '100 ÷ 5 = 20. Keluarga seperlima naik 20% setiap langkah.' },
  { a: 2, b: 5, kel: 'l', tip: '2 × 20% = 40%.' },
  { a: 3, b: 5, kel: 'l', tip: '3 × 20% = 60%.' },
  { a: 4, b: 5, kel: 'l', tip: '4 × 20% = 80%, atau 100% − 20%.' },
  { a: 1, b: 8, kel: 'd', tip: 'Setengahnya 1/4: 25% ÷ 2 = 12,5%.' },
  { a: 3, b: 8, kel: 'd', tip: '3 × 12,5% = 37,5%.' },
  { a: 5, b: 8, kel: 'd', tip: '5 × 12,5% = 62,5%.' },
  { a: 7, b: 8, kel: 'd', tip: '7 × 12,5% = 87,5%, atau 100% − 12,5%.' },
  { a: 1, b: 3, kel: 't', tip: '100 ÷ 3 tidak pernah habis (33,333…). Ditulis 33⅓% atau dibulatkan 33,33%.' },
  { a: 2, b: 3, kel: 't', tip: '2 × 33⅓% = 66⅔%.' },
  { a: 1, b: 6, kel: 't', tip: 'Setengahnya 1/3: 33⅓% ÷ 2 = 16⅔%.' },
  { a: 5, b: 6, kel: 't', tip: '100% − 16⅔% = 83⅓%.' },
  { a: 1, b: 10, kel: 'k', tip: '100 ÷ 10 = 10.' },
  { a: 1, b: 20, kel: 'k', tip: 'Setengahnya 1/10: 10% ÷ 2 = 5%.' },
  { a: 1, b: 25, kel: 'k', tip: '100 ÷ 25 = 4.' },
  { a: 1, b: 50, kel: 'k', tip: '100 ÷ 50 = 2.' },
  { a: 1, b: 100, kel: 'k', tip: 'Satu per seratus, persis 1%.' },
];

const MODE: { id: Mode; teks: string }[] = [
  { id: 'semua', teks: 'Tampilkan semua' },
  { id: 'pecahan', teks: 'Tutup pecahan' },
  { id: 'desimal', teks: 'Tutup desimal' },
  { id: 'persen', teks: 'Tutup persen' },
];

const kunci = (r: Baris) => `${r.a}/${r.b}`;
const nilai = (r: Baris, k: Kolom) => (k === 'pecahan' ? kunci(r) : k === 'desimal' ? teksDesimalTepat(r.a, r.b) : teksPersenTepat(r.a, r.b));
const NAMA_KOLOM: Record<Kolom, string> = { pecahan: 'Pecahan', desimal: 'Desimal', persen: 'Persen' };

interface Props {
  /** Keluarga yang tampil di awal; kosong = semua. */
  keluarga?: Keluarga[];
}

/** Tabel hafalan pecahan ↔ desimal ↔ persen, dengan mode "tutup satu kolom" untuk menebak di kepala. */
export default function TabelHafalan({ keluarga: kel0 = [] }: Props) {
  const [mode, setMode] = useState<Mode>('semua');
  const [kel, setKel] = useState<Keluarga[]>(kel0);
  const [dibuka, setDibuka] = useState<Set<string>>(new Set());
  const [pilih, setPilih] = useState<string>('1/4');

  const tampil = BARIS.filter((r) => kel.length === 0 || kel.includes(r.kel));
  const terpilih = BARIS.find((r) => kunci(r) === pilih) ?? BARIS[0];

  const gantiMode = (m: Mode) => {
    setMode(m);
    setDibuka(new Set());
  };
  const togKel = (k: Keluarga) => setKel((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));
  const buka = (id: string) => setDibuka((s) => new Set(s).add(id));
  const sisaTutup = mode === 'semua' ? 0 : tampil.filter((r) => !dibuka.has(`${kunci(r)}:${mode}`)).length;

  const sel = (r: Baris, k: Kolom) => {
    const id = `${kunci(r)}:${k}`;
    if (mode === k && !dibuka.has(id)) {
      return (
        <td key={k}>
          <button type="button" className="th-tutup" aria-label={`Buka ${NAMA_KOLOM[k].toLowerCase()} untuk baris ${kunci(r)}`} onClick={() => buka(id)}>
            ?
          </button>
        </td>
      );
    }
    return (
      <td key={k} className="th-nilai">
        {nilai(r, k)}
      </td>
    );
  };

  const persenPanel = (terpilih.a / terpilih.b) * 100;

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>

      <div className="th-baris-tombol" role="group" aria-label="Mode tabel">
        {MODE.map((m) => (
          <button key={m.id} type="button" className="btn kecil" aria-pressed={mode === m.id} onClick={() => gantiMode(m.id)}>
            {m.teks}
          </button>
        ))}
      </div>
      <div className="th-baris-tombol" role="group" aria-label="Saring keluarga pecahan">
        {(Object.keys(NAMA_KELUARGA) as Keluarga[]).map((k) => (
          <button key={k} type="button" className="btn kecil" aria-pressed={kel.includes(k)} onClick={() => togKel(k)}>
            {NAMA_KELUARGA[k]}
          </button>
        ))}
        {kel.length > 0 && (
          <button type="button" className="btn kecil" onClick={() => setKel([])}>
            Semua keluarga
          </button>
        )}
      </div>
      {mode !== 'semua' && (
        <p className="th-catatan">
          Tebak dulu di kepala, lalu tekan <strong>?</strong> untuk mengecek. {sisaTutup > 0 ? `Masih ${sisaTutup} yang tertutup.` : 'Semua sudah terbuka. Hebat!'}
        </p>
      )}

      <div className="th-gulir">
        <table className="th-tabel">
          <thead>
            <tr>
              <th scope="col">Pecahan</th>
              <th scope="col">Desimal</th>
              <th scope="col">Persen</th>
              <th scope="col">
                <span className="sr-only">Detail</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {tampil.map((r) => (
              <tr key={kunci(r)} data-pilih={kunci(r) === pilih || undefined} data-kel={r.kel}>
                {sel(r, 'pecahan')}
                {sel(r, 'desimal')}
                {sel(r, 'persen')}
                <td>
                  <button
                    type="button"
                    className="btn kecil th-detail"
                    aria-pressed={kunci(r) === pilih}
                    aria-label={`Lihat cara menghafal baris ${mode === 'pecahan' && !dibuka.has(`${kunci(r)}:pecahan`) ? 'ini' : kunci(r)}`}
                    onClick={() => setPilih(kunci(r))}
                  >
                    Cara ingat
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="th-panel" aria-live="polite">
        <p className="th-panel-judul">
          <strong>{kunci(terpilih)}</strong> = {teksDesimalTepat(terpilih.a, terpilih.b)} = <mark>{teksPersenTepat(terpilih.a, terpilih.b)}</mark>
        </p>
        <p>
          Cari {kunci(terpilih)} dari 100: 100 ÷ {terpilih.b} × {terpilih.a} = {teksPersenTepat(terpilih.a, terpilih.b).replace('%', '')}.
        </p>
        <div className="th-batang" aria-hidden>
          <span style={{ width: `${persenPanel}%` }} />
        </div>
        <p className="th-tip"><strong>Cara ingat:</strong> {terpilih.tip}</p>
      </div>
    </div>
  );
}

const CSS = `
.th-baris-tombol{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
.th-baris-tombol .btn.kecil{min-height:44px}
.th-catatan{margin:4px 0 10px;color:var(--pudar)}
.th-gulir{overflow-x:auto;margin:6px 0 12px}
.th-tabel{border-collapse:collapse;min-width:320px;width:100%;font-size:18px}
.th-tabel th{font:700 16px var(--tulisan);text-align:left;padding:4px 8px;border-bottom:2px solid var(--tinta)}
.th-tabel td{padding:4px 8px;border-bottom:1px dashed var(--kotak);white-space:nowrap}
.th-tabel tr[data-pilih] td{background:color-mix(in srgb,var(--stabilo) 30%,transparent)}
.th-nilai{font-variant-numeric:tabular-nums}
.th-tutup{min-width:64px;min-height:44px;border:2px dashed var(--tinta);border-radius:var(--r);background:var(--sel);color:var(--pulpen);font:700 20px var(--tulisan);cursor:pointer}
.th-tutup:hover{background:var(--kotak)}
.th-detail{min-height:44px}
.th-panel{border:2px solid var(--tinta);border-radius:var(--r);padding:12px 14px;background:var(--sel)}
.th-panel p{margin:4px 0}
.th-panel-judul{font-size:22px}
.th-batang{height:20px;border:2px solid var(--tinta);border-radius:4px;background:var(--kertas);margin:8px 0;overflow:hidden}
.th-batang span{display:block;height:100%;background:var(--bab-desimal-persen);transition:width .3s}
`;
