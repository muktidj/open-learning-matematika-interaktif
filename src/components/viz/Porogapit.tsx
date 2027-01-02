import { useEffect, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { buatPorogapit } from '~/lib/kisi-napier.ts';

interface Props {
  /** Bilangan yang dibagi. */
  a?: number;
  /** Pembagi. */
  b?: number;
  /** Tampilkan langsung semua langkah. */
  lengkap?: boolean;
}

interface Baris {
  sel: Record<number, { ch: string; kelas?: string }>;
  awal: number;
  akhir: number;
  kali: boolean;
}

const LABEL: Record<string, string> = { ambil: 'Ambil', bagi: 'Bagi', kali: 'Kali', kurang: 'Kurang', turunkan: 'Turunkan', selesai: 'Selesai' };

/**
 * Porogapit (pembagian bersusun gaya Indonesia): pembagi di kiri, tanda ")" dan garis atas,
 * hasil di atas garis. Langkah: bagi, kali, kurang, turunkan.
 */
export default function Porogapit({ a: a0 = 612, b: b0 = 6, lengkap = false }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const p = buatPorogapit(a, b);
  const akhir = p.langkah.length - 1;
  const [s, setS] = useState(lengkap ? akhir : 0);
  const [main, setMain] = useState(false);
  const langkahKini = Math.min(s, akhir);

  useEffect(() => {
    if (!main) return;
    if (s >= akhir) return setMain(false);
    const t = setTimeout(() => setS((x) => x + 1), 1300);
    return () => clearTimeout(t);
  }, [main, s, akhir]);

  const ganti = (fn: () => void) => {
    fn();
    setMain(false);
    setS(0);
  };

  // Susun keadaan papan dari langkah 0..s
  const hasil: Record<number, { d: number; baru: boolean }> = {};
  const baris: Baris[] = [];
  let sorotA: number[] = [];
  let turunKolom = -1;
  for (let i = 0; i <= langkahKini; i++) {
    const l = p.langkah[i];
    const kini = i === langkahKini;
    if (l.jenis === 'ambil' && kini) sorotA = Array.from({ length: l.kolom + 1 }, (_, k) => k);
    if (l.jenis === 'bagi') hasil[l.kolom] = { d: l.hasil, baru: kini };
    if (l.jenis === 'kali' || l.jenis === 'kurang') {
      const t = String(l.nilai);
      const awal = l.kolom - t.length + 1;
      const sel: Baris['sel'] = {};
      t.split('').forEach((ch, k) => (sel[awal + k] = { ch, kelas: kini ? 'baru' : undefined }));
      baris.push({ sel, awal, akhir: l.kolom, kali: l.jenis === 'kali' });
    }
    if (l.jenis === 'turunkan') {
      const r = baris[baris.length - 1];
      r.sel[l.kolom] = { ch: String(l.digit), kelas: kini ? 'turun' : undefined };
      r.akhir = l.kolom;
      if (kini) turunKolom = l.kolom;
    }
    if (l.jenis === 'bagi' && kini) {
      // sorot bilangan yang sedang dibagi
      const r = baris[baris.length - 1];
      if (r) for (const k of Object.keys(r.sel)) r.sel[+k].kelas = 'sorot';
      else sorotA = Array.from({ length: l.kolom + 1 }, (_, k) => k);
    }
  }

  const L = p.digit.length;
  const kolomGrid = `auto auto repeat(${L}, 34px)`;
  const l = p.langkah[langkahKini];
  const sel = (row: number, col: number, isi: ReactNode, kelas = '', key?: string) => (
    <span key={key ?? `${row}-${col}`} className={`pg-sel ${kelas}`} style={{ gridRow: row, gridColumn: col }}>
      {isi}
    </span>
  );

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="pg-kontrol">
        <Stepper label="yang dibagi" nilai={a} ubah={(x) => ganti(() => setA(x))} min={1} maks={99999} />
        <span className="pg-bagi" aria-hidden>÷</span>
        <Stepper label="pembagi" nilai={b} ubah={(x) => ganti(() => setB(x))} min={1} maks={99} />
      </div>
      <div className="pg-tombol">
        <button className="btn utama" onClick={() => { setS(0); setMain(true); }}>▶ Putar</button>
        <button className="btn" onClick={() => { setMain(false); setS(Math.max(0, langkahKini - 1)); }} disabled={langkahKini <= 0}>◀ Mundur</button>
        <button className="btn" onClick={() => { setMain(false); setS(Math.min(akhir, langkahKini + 1)); }} disabled={langkahKini >= akhir}>Maju ▶</button>
        <button className="btn" onClick={() => { setMain(false); setS(akhir); }} disabled={langkahKini >= akhir}>Semua</button>
      </div>

      <div className="pg-isi">
        <div className="pg-gulir">
          <div className="pg-papan" style={{ gridTemplateColumns: kolomGrid }} aria-hidden>
            {/* Baris 1: hasil di atas garis */}
            {Object.entries(hasil).map(([k, h]) => sel(1, +k + 3, h.d, `pg-hasil ${h.baru ? 'baru' : ''} ${h.d === 0 && Number(k) > p.digitHasil[0].kolom ? 'nol' : ''}`, `h${k}`))}
            {/* Baris 2: pembagi ) yang dibagi */}
            {sel(2, 1, b, 'pg-pembagi', 'pb')}
            {sel(2, 2, ')', 'pg-kurung', 'kr')}
            {p.digit.map((d, k) => sel(2, k + 3, d, `pg-atas ${sorotA.includes(k) ? 'sorot' : ''} ${turunKolom === k ? 'asal' : ''}`, `a${k}`))}
            {/* Baris kerja */}
            {baris.map((r, ri) =>
              Object.entries(r.sel).map(([k, c]) =>
                sel(
                  ri + 3,
                  +k + 3,
                  c.ch,
                  `${c.kelas ?? ''} ${r.kali ? 'pg-garis' : ''} ${r.kali && +k === r.awal ? 'pg-minus' : ''}`,
                  `r${ri}-${k}`,
                ),
              ),
            )}
          </div>
        </div>
        <div className="pg-jelas">
          <p className="chip" style={{ ['--warna' as string]: 'var(--stabilo)' }}>
            Langkah {langkahKini + 1} dari {akhir + 1}: {LABEL[l.jenis]}
          </p>
          <p className="pg-teks" aria-live="polite">{l.teks}</p>
          <p className="pudar pg-siklus" aria-hidden>
            {(['bagi', 'kali', 'kurang', 'turunkan'] as const).map((j) => (
              <span key={j} className={l.jenis === j ? 'aktif' : ''}>{LABEL[j]}</span>
            ))}
          </p>
        </div>
      </div>
      <p className="sr-only">
        {a} dibagi {b} sama dengan {p.hasil}{p.sisa ? ` sisa ${p.sisa}` : ''}.
      </p>
    </div>
  );
}

const CSS = `
.pg-kontrol{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-bottom:12px}
.pg-bagi{font:700 28px var(--tulisan)}
.pg-tombol{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.pg-isi{display:flex;flex-wrap:wrap;gap:16px 32px;align-items:flex-start}
.pg-gulir{overflow-x:auto;max-width:100%}
.pg-papan{display:grid;grid-auto-rows:40px;font:700 28px var(--tulisan);color:var(--tinta);padding:4px 8px 4px 4px}
.pg-sel{position:relative;display:flex;align-items:center;justify-content:center;transition:background .2s}
.pg-pembagi{padding:0 2px 0 8px;justify-content:flex-end}
.pg-kurung{font-size:40px;font-weight:400;padding:0 2px;transform:scaleY(1.15)}
.pg-atas{border-top:3px solid var(--tinta)}
.pg-hasil{color:var(--pulpen)}
.pg-hasil.nol{text-decoration:underline wavy var(--pulpen) 2px;text-underline-offset:6px}
.pg-garis{border-bottom:2.5px solid var(--tinta)}
.pg-minus::before{content:'−';position:absolute;left:-.55em;font-size:22px;color:var(--pudar)}
.pg-sel.sorot{background:color-mix(in srgb,var(--stabilo) 55%,transparent);border-radius:4px}
.pg-sel.baru{background:var(--stabilo);color:#1f3c88;border-radius:4px}
.pg-sel.turun{background:var(--stabilo);color:#1f3c88;border-radius:4px;outline:2px dashed var(--pulpen)}
.pg-sel.asal{outline:2px dashed var(--pulpen);outline-offset:-2px}
.pg-jelas{flex:1 1 240px;min-width:0}
.pg-teks{font-size:18px;min-height:3.2em;margin:10px 0}
.pg-siklus{display:flex;flex-wrap:wrap;gap:6px;font-size:14px;margin:0}
.pg-siklus span{padding:2px 8px;border:1.5px dashed var(--pudar);border-radius:99px}
.pg-siklus span.aktif{border-style:solid;border-color:var(--pulpen);color:var(--pulpen);font-weight:700}
`;
