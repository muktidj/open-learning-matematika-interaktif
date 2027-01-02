import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { daftarFaktor } from '~/lib/matematika.ts';
import { pasanganFaktor } from '~/lib/faktor-akar.ts';

interface Props {
  /** Banyak ubin awal. */
  n?: number;
  /** Batas atas Stepper banyak ubin. */
  maks?: number;
}

/**
 * n ubin disusun berbaris dengan lebar tertentu. Kalau barisnya penuh semua (tanpa sisa),
 * lebar dan banyak baris adalah pasangan faktor n. Tombol ▶ mencoba semua lebar.
 */
export default function FaktorPasangan({ n: n0 = 12, maks = 48 }: Props) {
  const [n, setN] = useState(n0);
  const [lebar, setLebar] = useState(Math.min(5, n0));
  const [ketemu, setKetemu] = useState<number[]>([]);
  const [main, setMain] = useState(false);

  const baris = Math.ceil(n / lebar);
  const sisa = n % lebar;
  const pas = sisa === 0;
  const semua = daftarFaktor(n);
  const lengkap = semua.every((f) => ketemu.includes(f));

  // Catat faktor yang ditemukan setiap kali susunannya pas.
  useEffect(() => {
    if (pas) setKetemu((k) => (k.includes(lebar) ? k : [...k, lebar, n / lebar].filter((x, i, a) => a.indexOf(x) === i)));
  }, [pas, lebar, n]);

  useEffect(() => {
    if (!main) return;
    if (lebar >= n) return setMain(false);
    const t = setTimeout(() => setLebar((l) => l + 1), 450);
    return () => clearTimeout(t);
  }, [main, lebar, n]);

  const ubahN = (x: number) => {
    setN(x);
    setKetemu([]);
    setMain(false);
    setLebar((l) => Math.min(l, x));
  };

  const ukuran = Math.max(6, Math.min(28, Math.floor(300 / lebar)));
  const pasangan = pasanganFaktor(n);

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="fpa-kontrol">
        <Stepper label="ubin" labelLengkap="banyak ubin" nilai={n} ubah={ubahN} min={2} maks={maks} />
        <Stepper label="per baris" labelLengkap="banyak ubin per baris" nilai={lebar} ubah={(x) => { setLebar(x); setMain(false); }} min={1} maks={n} />
        <button className="btn" onClick={() => { setLebar(1); setMain(true); }}>▶ Coba semua</button>
      </div>

      <div className="fpa-wadah">
        <div className="fpa-ubin" aria-hidden style={{ gridTemplateColumns: `repeat(${lebar}, ${ukuran}px)` }}>
          {Array.from({ length: n }, (_, i) => {
            const diBarisSisa = !pas && i >= (baris - 1) * lebar;
            return <i key={i} data-sisa={diBarisSisa || undefined} data-pas={pas || undefined} style={{ width: ukuran, height: ukuran }} />;
          })}
          {!pas && Array.from({ length: lebar - sisa }, (_, i) => <i key={`k${i}`} data-kosong style={{ width: ukuran, height: ukuran }} />)}
        </div>
      </div>

      <p className="fpa-hasil" aria-live="polite">
        {pas ? (
          <>
            <span className="benar">Pas!</span> {baris} baris × {lebar} ubin = {n}. Jadi <mark>{lebar} dan {baris}</mark> adalah pasangan faktor {n}.
          </>
        ) : (
          <>
            {baris - 1} baris penuh, lalu <span className="salah">sisa {sisa} ubin</span>. {n} : {lebar} tidak habis, jadi {lebar} bukan faktor {n}.
          </>
        )}
      </p>

      <div className="fpa-temuan">
        <span className="pudar">Faktor yang sudah ketemu:</span>{' '}
        {ketemu.length === 0 ? <span className="pudar">belum ada</span> : [...ketemu].sort((a, b) => a - b).map((f) => <span key={f} className="chip">{f}</span>)}
      </div>
      {lengkap && (
        <p className="fpa-hasil">
          Semua ketemu! Faktor {n}: <strong>{semua.join(', ')}</strong> ({semua.length} faktor). Pasangannya:{' '}
          {pasangan.map(([a, b]) => `${a} × ${b}`).join(', ')}.
          {semua.length === 2 && ' Hanya dua faktor: 1 dan dirinya sendiri. Bilangan seperti ini disebut bilangan prima.'}
        </p>
      )}
    </div>
  );
}

const CSS = `
.fpa-kontrol{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-bottom:16px}
.fpa-wadah{overflow-x:auto;padding:4px 0}
.fpa-ubin{display:grid;gap:3px;width:max-content}
.fpa-ubin i{display:block;border:2px solid var(--tinta);border-radius:3px;background:var(--bab-faktor);box-sizing:border-box;transition:background .2s}
.fpa-ubin i[data-sisa]{background:var(--pulpen)}
.fpa-ubin i[data-kosong]{background:transparent;border-style:dashed;border-color:var(--pudar)}
.fpa-hasil{margin:14px 0 6px;font-size:18px}
.fpa-temuan{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
`;
