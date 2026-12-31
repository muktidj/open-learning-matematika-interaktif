import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { adalahPrima, faktorisasiPrima } from '~/lib/matematika.ts';
import { pasanganFaktor, tulisPangkat } from '~/lib/faktor-akar.ts';

interface Props {
  /** Bilangan di akar pohon. */
  n?: number;
  /** Batas atas Stepper. */
  maks?: number;
}

interface Simpul {
  v: number;
  k?: [Simpul, Simpul];
}

const WARNA: Record<number, string> = {
  2: 'var(--bab-faktor)',
  3: 'var(--bab-pecahan)',
  5: 'var(--bab-desimal-persen)',
  7: 'var(--bab-akar)',
};
const warna = (p: number) => WARNA[p] ?? 'var(--bab-cara-hitung)';

function daun(s: Simpul): number[] {
  return s.k ? [...daun(s.k[0]), ...daun(s.k[1])] : [s.v];
}

function ambil(s: Simpul, jalur: string): Simpul {
  return jalur === '' ? s : ambil(s.k![Number(jalur[0])], jalur.slice(1));
}

function pecah(s: Simpul, jalur: string, a: number): Simpul {
  if (jalur === '') return { v: s.v, k: [{ v: a }, { v: s.v / a }] };
  const i = Number(jalur[0]);
  const k = [...s.k!] as [Simpul, Simpul];
  k[i] = pecah(k[i], jalur.slice(1), a);
  return { ...s, k };
}

/** Pecah semua daun komposit memakai prima terkecilnya. */
function pecahSemua(s: Simpul): Simpul {
  if (s.k) return { ...s, k: [pecahSemua(s.k[0]), pecahSemua(s.k[1])] };
  if (s.v < 4 || adalahPrima(s.v)) return s;
  const p = faktorisasiPrima(s.v)[0];
  return { v: s.v, k: [{ v: p }, pecahSemua({ v: s.v / p })] };
}

/**
 * Pohon faktor: klik bilangan komposit untuk memecahnya jadi dua faktor.
 * Daun prima dilingkari warna. Pohon yang berbeda tetap berakhir di kepingan prima yang sama.
 */
export default function PohonFaktor({ n: n0 = 72, maks = 200 }: Props) {
  const [n, setN] = useState(n0);
  const [pohon, setPohon] = useState<Simpul>({ v: n0 });
  const [pilih, setPilih] = useState<string | null>('');
  const [catatan, setCatatan] = useState<{ awal: string; hasil: string }[]>([]);

  const semuaDaun = daun(pohon);
  const selesai = semuaDaun.every((x) => x === 1 || adalahPrima(x));
  const hasil = tulisPangkat(faktorisasiPrima(n));

  // Simpan pohon yang sudah selesai, dicatat dari pecahan pertamanya.
  useEffect(() => {
    if (!selesai || !pohon.k) return;
    const awal = `${pohon.k[0].v} × ${pohon.k[1].v}`;
    setCatatan((c) => (c.some((x) => x.awal === awal) ? c : [...c, { awal, hasil: tulisPangkat(semuaDaun) }]));
  }, [selesai, pohon]);

  const mulaiUlang = (x: number) => {
    setPohon({ v: x });
    setPilih('');
  };
  const ubahN = (x: number) => {
    setN(x);
    setCatatan([]);
    mulaiUlang(x);
  };

  const dipilih = pilih === null ? null : ambil(pohon, pilih);
  const bisaDipecah = dipilih && !dipilih.k && dipilih.v > 3 && !adalahPrima(dipilih.v);
  const pilihanPecah = dipilih ? pasanganFaktor(dipilih.v).filter(([a]) => a > 1) : [];

  // Fungsi biasa (bukan komponen) supaya tombol tidak dipasang ulang dan fokus keyboard tidak hilang.
  function gambar(s: Simpul, jalur: string) {
    const prima = adalahPrima(s.v);
    const komposit = !s.k && !prima && s.v > 3;
    return (
      <div className="pfk-simpul" key={jalur}>
        <button
          type="button"
          className="pfk-bil"
          data-prima={prima || undefined}
          data-pilih={pilih === jalur || undefined}
          data-komposit={komposit || undefined}
          style={prima ? { ['--w' as string]: warna(s.v) } : undefined}
          onClick={() => setPilih(komposit ? jalur : null)}
          aria-label={prima ? `${s.v}, prima` : s.k ? `${s.v}, sudah dipecah` : `${s.v}, klik untuk memecah`}
          aria-disabled={!komposit}
        >
          {s.v}
        </button>
        {s.k && (
          <div className="pfk-anak">
            {s.k.map((c, i) => (
              <div className="pfk-cabang" key={i}>
                {gambar(c, jalur + i)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="pfk-kontrol">
        <Stepper label="bilangan" labelLengkap="bilangan di akar pohon" nilai={n} ubah={ubahN} min={4} maks={maks} />
        <button className="btn" onClick={() => { setPohon(pecahSemua(pohon)); setPilih(null); }} disabled={selesai}>▶ Pecah semua</button>
        <button className="btn kecil" onClick={() => mulaiUlang(n)}>Tanam pohon baru</button>
      </div>

      <div className="pfk-wadah">
        {gambar(pohon, '')}
      </div>

      <div className="pfk-pecah" aria-live="polite">
        {bisaDipecah ? (
          <>
            <span>Pecah <strong>{dipilih.v}</strong> menjadi:</span>
            {pilihanPecah.map(([a, b]) => (
              <button key={a} className="btn kecil" onClick={() => { setPohon(pecah(pohon, pilih!, a)); setPilih(null); }}>
                {a} × {b}
              </button>
            ))}
            <button
              className="btn kecil utama"
              onClick={() => { setPohon(pecah(pohon, pilih!, faktorisasiPrima(dipilih.v)[0])); setPilih(null); }}
            >
              Pecah otomatis
            </button>
          </>
        ) : selesai ? (
          adalahPrima(n) ? (
            <span>{n} sudah prima, tidak bisa dipecah lagi. Pohonnya cuma satu daun. Coba bilangan lain!</span>
          ) : (
            <span>
              Semua daun sudah prima. <mark>{n} = {semuaDaun.slice().sort((a, b) => a - b).join(' × ')} = {hasil}</mark>
            </span>
          )
        ) : (
          <span className="pudar">Klik bilangan bergaris putus-putus untuk memecahnya.</span>
        )}
      </div>

      {catatan.length > 0 && (
        <div className="pfk-catatan">
          <strong>Pohon yang sudah kamu tanam:</strong>
          <ul>
            {catatan.map((c) => (
              <li key={c.awal}>
                Mulai dari {c.awal} → <strong>{c.hasil}</strong>
              </li>
            ))}
          </ul>
          {catatan.length >= 2 ? (
            <p className="benar">Pohonnya berbeda, tapi kepingan primanya sama persis! Setiap bilangan hanya punya satu faktorisasi prima.</p>
          ) : (
            <p className="pudar">Tanam pohon baru dan mulai dengan pecahan yang berbeda. Apakah daunnya berubah?</p>
          )}
        </div>
      )}
    </div>
  );
}

const CSS = `
.pfk-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:16px}
.pfk-wadah{overflow-x:auto;padding:8px 0 12px;display:flex}
.pfk-wadah>.pfk-simpul{margin:0 auto}
.pfk-simpul{display:flex;flex-direction:column;align-items:center}
.pfk-bil{min-width:48px;height:48px;padding:0 6px;border-radius:12px;border:2px solid var(--tinta);background:var(--sel);color:var(--tinta);font:700 20px var(--tulisan);cursor:default;position:relative;z-index:1}
.pfk-bil[data-komposit]{border-style:dashed;cursor:pointer}
.pfk-bil[data-komposit]:hover{background:var(--kotak)}
.pfk-bil[data-pilih]{background:var(--stabilo);color:#1f3c88;border-style:solid}
.pfk-bil[data-prima]{border-radius:50%;background:var(--w);color:#1f3c88;box-shadow:0 0 0 3px var(--sel),0 0 0 5px var(--w)}
.pfk-anak{display:flex;position:relative;padding-top:14px}
.pfk-anak::before{content:'';position:absolute;top:0;left:50%;height:14px;border-left:2px solid var(--tinta)}
.pfk-cabang{position:relative;padding:14px 6px 0}
.pfk-cabang::before{content:'';position:absolute;top:0;left:50%;height:14px;border-left:2px solid var(--tinta)}
.pfk-cabang::after{content:'';position:absolute;top:0;border-top:2px solid var(--tinta)}
.pfk-cabang:first-child::after{left:50%;right:0}
.pfk-cabang:last-child::after{left:0;right:50%}
.pfk-pecah{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:48px;font-size:18px}
.pfk-pecah .btn.kecil{min-height:44px}
.pfk-catatan{margin-top:14px;padding-top:10px;border-top:2px dashed var(--kotak)}
.pfk-catatan ul{margin:6px 0;padding-left:20px}
.pfk-catatan p{margin:4px 0}
`;
