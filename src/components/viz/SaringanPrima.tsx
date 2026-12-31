import { useEffect, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { adalahPrima } from '~/lib/matematika.ts';
import { pasanganFaktor, saringan } from '~/lib/faktor-akar.ts';

interface Props {
  /** Mode awal. */
  mode?: 'saringan' | 'persegi';
  /** Banyak ubin awal di mode "susun persegi panjang". */
  n?: number;
}

const WARNA: Record<number, string> = {
  2: 'var(--bab-faktor)',
  3: 'var(--bab-pecahan)',
  5: 'var(--bab-desimal-persen)',
  7: 'var(--bab-akar)',
};

/** Saringan Eratosthenes 1–100 langkah demi langkah, dan susunan ubin persegi panjang. */
export default function SaringanPrima({ mode: mode0 = 'saringan', n: n0 = 12 }: Props) {
  const [mode, setMode] = useState(mode0);
  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="spr-tab" role="group" aria-label="Pilih mode">
        <button className="btn kecil" aria-pressed={mode === 'saringan'} onClick={() => setMode('saringan')}>Saringan 1–100</button>
        <button className="btn kecil" aria-pressed={mode === 'persegi'} onClick={() => setMode('persegi')}>Susun persegi panjang</button>
      </div>
      {mode === 'saringan' ? <Saringan /> : <Persegi n0={n0} />}
    </div>
  );
}

function Saringan() {
  const BATAS = 100;
  const [langkah, setLangkah] = useState(0);
  const [main, setMain] = useState(false);
  const { keadaan, dicoretOleh, pemakai } = saringan(BATAS, langkah);
  const akhir = pemakai.length + 1;

  useEffect(() => {
    if (!main) return;
    if (langkah >= akhir) return setMain(false);
    const t = setTimeout(() => setLangkah((l) => l + 1), 1200);
    return () => clearTimeout(t);
  }, [main, langkah, akhir]);

  const p = pemakai[langkah - 1];
  const baruDicoret = p ? dicoretOleh.filter((q) => q === p).length : 0;
  const banyakPrima = keadaan.filter((k) => k === 'prima').length;

  let pesan: ReactNode;
  if (langkah === 0) pesan = <>Mulai dari 1. <strong>1 bukan prima</strong>: faktornya cuma satu, yaitu 1 sendiri. Tekan "Langkah berikutnya".</>;
  else if (langkah < akhir)
    pesan = (
      <>
        Lingkari <span className="lingkar">{p}</span>: belum dicoret, jadi {p} prima. Lalu coret semua kelipatan {p} lainnya ({2 * p}, {3 * p}, {4 * p}, …).
        Langkah ini mencoret <strong>{baruDicoret}</strong> bilangan baru.
      </>
    );
  else
    pesan = (
      <>
        Selesai! Bilangan prima berikutnya, 11, punya kelipatan pertama yang belum dicoret di 11 × 11 = 121, sudah lewat 100. Jadi
        semua yang tersisa pasti prima: <mark>ada {banyakPrima} bilangan prima dari 1 sampai 100</mark>.
      </>
    );

  return (
    <>
      <div className="spr-kontrol">
        <button className="btn" onClick={() => setLangkah((l) => Math.min(akhir, l + 1))} disabled={langkah >= akhir}>Langkah berikutnya</button>
        <button className="btn" onClick={() => { setLangkah(0); setMain(true); }}>▶ Jalankan</button>
        <button className="btn kecil" onClick={() => { setLangkah(0); setMain(false); }}>Ulang</button>
      </div>
      <div className="spr-wadah">
        <div className="spr-grid" aria-hidden>
          {Array.from({ length: BATAS }, (_, i) => {
            const x = i + 1;
            const k = keadaan[x];
            return (
              <span key={x} data-k={k} data-baru={p && dicoretOleh[x] === p ? '' : undefined} style={{ ['--w' as string]: WARNA[dicoretOleh[x]] ?? 'var(--kotak)' }}>
                {x}
              </span>
            );
          })}
        </div>
      </div>
      <p className="spr-pesan" aria-live="polite">{pesan}</p>
      <p className="spr-legenda pudar">
        <span className="spr-contoh" data-k="satu">1</span> bukan prima · <span className="spr-contoh" data-k="prima">7</span> prima ·{' '}
        <span className="spr-contoh" data-k="coret" style={{ ['--w' as string]: 'var(--bab-faktor)' }}>8</span> dicoret (warna = dicoret oleh 2, 3, 5, atau 7)
      </p>
    </>
  );
}

function Persegi({ n0 }: { n0: number }) {
  const [n, setN] = useState(n0);
  const pas = pasanganFaktor(n);
  const prima = adalahPrima(n);
  return (
    <>
      <div className="spr-kontrol">
        <Stepper label="ubin" labelLengkap="banyak ubin" nilai={n} ubah={setN} min={1} maks={36} />
      </div>
      <div className="spr-susunan" aria-hidden>
        {pas.map(([a, b]) => {
          const u = Math.max(6, Math.min(18, Math.floor(280 / b)));
          return (
            <figure key={a} className="spr-sus" data-satu={a === 1 || undefined}>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${b}, ${u}px)`, gap: 2 }}>
                {Array.from({ length: n }, (_, i) => <i key={i} style={{ width: u, height: u }} />)}
              </div>
              <figcaption>{a} × {b}</figcaption>
            </figure>
          );
        })}
      </div>
      <p className="spr-pesan" aria-live="polite">
        {n === 1 ? (
          <>1 ubin hanya bisa disusun 1 × 1. Faktornya cuma satu, jadi <strong>1 bukan prima</strong> (dan juga bukan komposit).</>
        ) : prima ? (
          <>{n} ubin hanya bisa disusun <strong>satu baris</strong> (1 × {n}). Faktornya hanya 1 dan {n}, jadi <mark>{n} prima</mark>.</>
        ) : (
          <>
            {n} ubin bisa disusun jadi persegi panjang lain: {pas.filter(([a]) => a > 1).map(([a, b]) => `${a} × ${b}`).join(', ')}. Jadi {n}{' '}
            <strong>bukan prima</strong> (disebut bilangan komposit){n % 2 === 1 ? ', walaupun ganjil' : ''}.
          </>
        )}
      </p>
    </>
  );
}

const CSS = `
.spr-tab{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.spr-tab .btn{min-height:44px}
.spr-kontrol{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:14px}
.spr-wadah{overflow-x:auto}
.spr-grid{display:grid;grid-template-columns:repeat(10,minmax(28px,1fr));gap:3px;max-width:520px;min-width:310px}
.spr-grid span,.spr-contoh{display:flex;align-items:center;justify-content:center;aspect-ratio:1;font:700 14px var(--huruf);border:1.5px solid var(--kotak);border-radius:6px;background:var(--sel);color:var(--tinta);position:relative;transition:background .25s,color .25s}
.spr-contoh{display:inline-flex;width:26px;height:26px;vertical-align:middle}
.spr-grid span[data-k=satu],.spr-contoh[data-k=satu]{background:var(--kotak);color:var(--pudar);border-style:dashed}
.spr-grid span[data-k=prima],.spr-contoh[data-k=prima]{border:2.5px solid var(--pulpen);border-radius:50%;color:var(--pulpen)}
.spr-grid span[data-k=coret],.spr-contoh[data-k=coret]{background:color-mix(in srgb,var(--w) 55%,var(--sel));color:var(--pudar);text-decoration:line-through}
.spr-grid span[data-baru]{animation:spr-muncul .4s ease-out}
@keyframes spr-muncul{from{transform:scale(1.3)}to{transform:scale(1)}}
.spr-pesan{margin:14px 0 6px;font-size:18px}
.spr-legenda{font-size:14px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.spr-susunan{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;overflow-x:auto}
.spr-sus{margin:0}
.spr-sus i{display:block;background:var(--bab-faktor);border:1.5px solid var(--tinta);border-radius:2px;box-sizing:border-box}
.spr-sus[data-satu] i{background:var(--bab-akar)}
.spr-sus figcaption{font:700 16px var(--tulisan);margin-top:4px}
`;
