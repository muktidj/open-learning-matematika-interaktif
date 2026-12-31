import { useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { sederhanakanAkar } from '~/lib/matematika.ts';
import { faktorKuadrat } from '~/lib/faktor-akar.ts';

interface Props {
  /** Bilangan di dalam akar. */
  n?: number;
}

const tulis = (luar: number, dalam: number) => (dalam === 1 ? `${luar}` : `${luar === 1 ? '' : luar}√${dalam}`);

/**
 * √n = √(k² × m) = k√m. n ubin disusun menjadi m persegi k × k.
 * Pilih faktor kuadrat mana yang dipakai; yang terbesar memberi bentuk paling sederhana.
 */
export default function BentukAkar({ n: n0 = 72 }: Props) {
  const [n, setN] = useState(n0);
  const daftar = faktorKuadrat(n);
  const terbesar = daftar[daftar.length - 1];
  const [pilih, setPilih] = useState<number | null>(null);
  const q = pilih !== null && n % pilih === 0 ? pilih : (terbesar ?? 1);
  const k = Math.round(Math.sqrt(q));
  const m = n / q;
  const paling = sederhanakanAkar(n);
  const masihBisa = faktorKuadrat(m).length > 0;

  const ubahN = (x: number) => {
    setN(x);
    setPilih(null);
  };

  const u = Math.max(4, Math.min(14, Math.floor(110 / k)));
  const kandidat = Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => (i + 2) ** 2);

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="bak-kontrol">
        <Stepper label="√" labelLengkap="bilangan di dalam akar" nilai={n} ubah={ubahN} min={2} maks={200} />
      </div>

      <p className="bak-sub">Bilangan kuadrat mana yang membagi habis {n}?</p>
      <div className="bak-chip" role="group" aria-label="Pilih faktor kuadrat">
        {kandidat.length === 0 && <span className="pudar">Belum ada bilangan kuadrat (selain 1) yang ≤ {n}.</span>}
        {kandidat.map((c) => {
          const bagi = n % c === 0;
          return (
            <button
              key={c}
              className="btn kecil"
              disabled={!bagi}
              aria-pressed={bagi ? c === q : undefined}
              onClick={() => setPilih(c)}
              title={bagi ? `${n} : ${c} = ${n / c}` : `${n} : ${c} bersisa`}
            >
              {c} {bagi ? '✓' : '✗'}
            </button>
          );
        })}
      </div>

      {q > 1 ? (
        <>
          <div className="bak-persegi" aria-hidden>
            {Array.from({ length: Math.min(m, 60) }, (_, j) => (
              <div key={j} className="bak-satu" style={{ gridTemplateColumns: `repeat(${k}, ${u}px)` }}>
                {Array.from({ length: q }, (_, i) => <i key={i} style={{ width: u, height: u }} />)}
              </div>
            ))}
          </div>
          <p className="bak-hasil" aria-live="polite">
            {n} ubin = <strong>{m}</strong> persegi berukuran {k} × {k}. Jadi
            <br />
            √{n} = √({q} × {m}) = √{q} × √{m} = <mark>{tulis(k, m)}</mark>
            {m === 1 && <> (ternyata {n} sendiri bilangan kuadrat!)</>}
          </p>
          {masihBisa ? (
            <p className="salah">
              Belum selesai: {m} masih punya faktor kuadrat ({faktorKuadrat(m).join(', ')}). Pilih faktor kuadrat yang lebih besar.
            </p>
          ) : (
            q === terbesar && <p className="benar">Ini bentuk paling sederhana, karena {q} adalah faktor kuadrat terbesar dari {n}.</p>
          )}
        </>
      ) : (
        <p className="bak-hasil" aria-live="polite">
          Tidak ada bilangan kuadrat (selain 1) yang membagi habis {n}. Jadi <mark>√{n}</mark> sudah paling sederhana.
        </p>
      )}
      <p className="sr-only">Bentuk paling sederhana: {tulis(paling.luar, paling.dalam)}</p>
    </div>
  );
}

const CSS = `
.bak-kontrol{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:10px}
.bak-sub{margin:8px 0}
.bak-chip{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.bak-chip .btn.kecil{min-height:44px;min-width:56px}
.bak-persegi{display:flex;flex-wrap:wrap;gap:10px;max-height:340px;overflow:auto;padding:2px}
.bak-satu{display:grid;gap:1px;padding:3px;border:2px solid var(--tinta);border-radius:4px;background:var(--sel)}
.bak-satu i{display:block;background:var(--bab-akar);border-radius:1px}
.bak-satu:nth-child(2n) i{background:var(--bab-faktor)}
.bak-hasil{margin:14px 0 6px;font-size:19px}
`;
