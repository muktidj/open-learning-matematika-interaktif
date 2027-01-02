import { useId, useState } from 'react';
import { PEMBAGI_CIRI, periksaCiri } from '~/lib/kisi-napier.ts';

interface Props {
  /** Bilangan awal. */
  n?: number;
  /** Pembagi yang ditampilkan (default: 2, 3, 4, 5, 6, 9, 10, 11). */
  pembagi?: number[];
}

const CONTOH = [126, 2024, 4950, 1331, 7425, 360, 9999, 1001, 8712, 135];

/**
 * Ketik bilangan; kartu pembagi menyala bila habis dibagi, lengkap dengan alasannya dari ciri.
 */
export default function CiriHabisDibagi({ n = 126, pembagi = [...PEMBAGI_CIRI] }: Props) {
  const id = useId();
  const [teks, setTeks] = useState(String(n));
  const [ke, setKe] = useState(0);
  const hasil = periksaCiri(teks).filter((c) => pembagi.includes(c.pembagi));
  const valid = hasil.length > 0;
  const bersih = teks.replace(/^0+(?=\d)/, '');
  const habis = hasil.filter((c) => c.habis).map((c) => c.pembagi);

  const ubah = (v: string) => setTeks(v.replace(/\D/g, '').slice(0, 12));
  const geser = (d: number) => {
    const x = Math.max(0, (Number(bersih) || 0) + d);
    setTeks(String(x));
  };

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="ch-kontrol">
        <label htmlFor={id} className="ch-label">Bilangan:</label>
        <button className="btn ch-kecil" onClick={() => geser(-1)} aria-label="Kurangi 1">−1</button>
        <input id={id} className="masukan ch-input" inputMode="numeric" value={teks} onChange={(e) => ubah(e.target.value)} autoComplete="off" />
        <button className="btn ch-kecil" onClick={() => geser(1)} aria-label="Tambah 1">+1</button>
        <button
          className="btn"
          onClick={() => {
            setTeks(String(CONTOH[ke % CONTOH.length]));
            setKe((k) => k + 1);
          }}
        >
          Contoh lain
        </button>
      </div>

      {valid ? (
        <>
          <p className="ch-ringkas" aria-live="polite">
            {habis.length ? (
              <>
                <strong>{bersih}</strong> habis dibagi <mark>{habis.join(', ')}</mark>.
              </>
            ) : (
              <>
                <strong>{bersih}</strong> tidak habis dibagi satu pun dari {pembagi.join(', ')}.
              </>
            )}
          </p>
          <ul className="ch-kartu" role="list">
            {hasil.map((c) => (
              <li key={c.pembagi} className={`ch-satu ${c.habis ? 'nyala' : ''}`}>
                <div className="ch-atas">
                  <span className="ch-angka">÷{c.pembagi}</span>
                  <span className="ch-tanda">{c.habis ? '✓ habis' : '✗ tidak'}</span>
                </div>
                <p className="ch-ciri">Ciri: {c.ciri}</p>
                <p className="ch-alasan">{c.alasan}</p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="ch-ringkas">Ketik sebuah bilangan bulat, misalnya 126.</p>
      )}
    </div>
  );
}

const CSS = `
.ch-kontrol{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}
.ch-label{font-weight:700}
.ch-input{width:min(240px,60vw)}
.ch-kecil{min-width:44px;padding:0 10px}
.ch-ringkas{font-size:18px;margin:8px 0 14px}
.ch-kartu{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.ch-satu{border:2px solid var(--pudar);border-radius:var(--r);padding:10px 12px;background:var(--sel);opacity:.75;transition:background .25s,transform .25s,opacity .25s}
.ch-satu.nyala{border-color:var(--tinta);background:var(--stabilo);color:#1f3c88;opacity:1;box-shadow:3px 3px 0 var(--bayang);transform:rotate(-.6deg)}
.ch-atas{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.ch-angka{font:700 30px var(--tulisan)}
.ch-tanda{font-weight:700;font-size:14px}
.ch-satu:not(.nyala) .ch-tanda{color:var(--pudar)}
.ch-ciri{font-size:13px;margin:4px 0;opacity:.85}
.ch-alasan{font-size:15px;margin:0;font-weight:700}
`;
