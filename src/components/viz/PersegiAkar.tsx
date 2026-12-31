import { useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { formatDesimal } from '~/lib/matematika.ts';

interface Props {
  /** Banyak ubin awal (mode akar/taksir) atau dasar sisi awal (mode kuadrat: sisi = ⌊√n⌋). */
  n?: number;
  /** kuadrat: ubah sisi, lihat luasnya. akar: ubah banyak ubin, cari sisinya. taksir: akar + garis bilangan dan tebakan desimal. */
  mode?: 'kuadrat' | 'akar' | 'taksir';
}

/** Persegi dari ubin. Sisi persegi = akar kuadrat dari banyak ubin. */
export default function PersegiAkar({ n: n0 = 20, mode = 'akar' }: Props) {
  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      {mode === 'kuadrat' ? <ModeKuadrat s0={Math.max(1, Math.floor(Math.sqrt(n0)))} /> : <ModeAkar n0={n0} taksir={mode === 'taksir'} />}
    </div>
  );
}

function Ubin({ kolom, isi }: { kolom: number; isi: ('k' | 's' | 'x' | 'g')[] }) {
  const u = Math.max(12, Math.min(30, Math.floor(290 / kolom)));
  return (
    <div className="psa-ubin" aria-hidden style={{ gridTemplateColumns: `repeat(${kolom}, ${u}px)` }}>
      {isi.map((t, i) => <i key={i} data-t={t} style={{ width: u, height: u }} />)}
    </div>
  );
}

function ModeKuadrat({ s0 }: { s0: number }) {
  const [s, setS] = useState(Math.min(12, s0));
  const [banding, setBanding] = useState(false);
  return (
    <>
      <div className="psa-kontrol">
        <Stepper label="sisi" labelLengkap="panjang sisi persegi" nilai={s} ubah={setS} min={1} maks={12} />
        <button className="btn kecil" aria-pressed={banding} onClick={() => setBanding((b) => !b)}>Bandingkan dengan {s} × 2</button>
      </div>
      <div className="psa-baris">
        <figure className="psa-fig">
          <Ubin kolom={s} isi={Array(s * s).fill('k')} />
          <figcaption>{s}² = {s} × {s} = <strong>{s * s}</strong> ubin</figcaption>
        </figure>
        {banding && (
          <figure className="psa-fig">
            <Ubin kolom={s} isi={Array(2 * s).fill('g')} />
            <figcaption>{s} × 2 = {2 * s} ubin saja</figcaption>
          </figure>
        )}
      </div>
      <p className="psa-hasil" aria-live="polite">
        Persegi bersisi {s} butuh <mark>{s}² = {s * s}</mark> ubin. Itulah luasnya: sisi × sisi.
        {banding && s > 2 && <> Bukan {s} × 2 = {2 * s}: kuadrat artinya dikali <strong>dirinya sendiri</strong>.</>}
        {banding && s === 2 && <> Kebetulan 2² = 2 × 2 = 4 sama dengan 2 × 2. Coba sisi 3!</>}
      </p>
      <p className="psa-deret">
        Bilangan kuadrat:{' '}
        {Array.from({ length: 12 }, (_, i) => (i + 1) ** 2).map((q, i) => (
          <span key={q} className={i + 1 === s ? 'chip' : 'psa-q'} style={i + 1 === s ? { ['--warna' as string]: 'var(--stabilo)' } : undefined}>{q}</span>
        ))}
      </p>
    </>
  );
}

function ModeAkar({ n0, taksir }: { n0: number; taksir: boolean }) {
  const [n, setN] = useState(n0);
  const [tebak, setTebak] = useState<number | null>(null); // dalam persepuluhan, mis. 44 = 4,4
  const [lihat, setLihat] = useState(false);
  const k = Math.floor(Math.sqrt(n));
  const sisa = n - k * k;
  const sempurna = sisa === 0;
  const akar = Math.sqrt(n);

  // Isi kisi (k+1)×(k+1): k×k persegi, sisa ubin mengisi kolom kanan lalu baris bawah, sisanya kosong.
  const kolom = sempurna ? k : k + 1;
  const isi: ('k' | 's' | 'x')[] = [];
  const urutanSisa: string[] = [];
  for (let j = 0; j < k; j++) urutanSisa.push(`${k},${j}`);
  for (let i = 0; i <= k; i++) urutanSisa.push(`${i},${k}`);
  const sisaSet = new Set(urutanSisa.slice(0, sisa));
  for (let j = 0; j < kolom; j++)
    for (let i = 0; i < kolom; i++) {
      if (i < k && j < k) isi.push('k');
      else isi.push(sisaSet.has(`${i},${j}`) ? 's' : 'x');
    }

  const ubahN = (x: number) => {
    setN(x);
    setTebak(null);
    setLihat(false);
  };
  const t = tebak ?? k * 10;
  const nilaiTebak = t / 10;
  const kuadratTebak = nilaiTebak * nilaiTebak;
  const terdekat = Math.round(akar * 10);

  return (
    <>
      <div className="psa-kontrol">
        <Stepper label="ubin" labelLengkap="banyak ubin" nilai={n} ubah={ubahN} min={1} maks={taksir ? 150 : 144} />
      </div>
      <Ubin kolom={kolom} isi={isi} />
      <p className="psa-hasil" aria-live="polite">
        {sempurna ? (
          <>
            {n} ubin pas jadi persegi {k} × {k}. Jadi <mark>√{n} = {k}</mark>, karena {k} × {k} = {n}.
          </>
        ) : (
          <>
            {n} ubin <strong>tidak</strong> bisa jadi persegi penuh. Persegi terbesar: {k} × {k} = {k * k}, <span className="salah">sisa {sisa} ubin</span>
            {' '}(masih kurang {(k + 1) ** 2 - n} untuk persegi {k + 1} × {k + 1}). Jadi √{n} ada <strong>di antara {k} dan {k + 1}</strong>.
          </>
        )}
      </p>

      {taksir && !sempurna && (
        <div className="psa-taksir">
          <GarisBilangan k={k} tebak={nilaiTebak} akar={lihat ? akar : null} />
          <div className="psa-kontrol">
            <button className="btn kecil" onClick={() => setTebak(Math.max(k * 10, t - 1))} disabled={t <= k * 10} aria-label="Kurangi tebakan 0,1">− 0,1</button>
            <span className="psa-tebak">tebakan: <strong>{formatDesimal(nilaiTebak, 1)}</strong></span>
            <button className="btn kecil" onClick={() => setTebak(Math.min(k * 10 + 10, t + 1))} disabled={t >= k * 10 + 10} aria-label="Tambah tebakan 0,1">+ 0,1</button>
            <button className="btn kecil" onClick={() => setLihat(true)}>Tunjukkan √{n}</button>
          </div>
          <p className="psa-hasil" aria-live="polite">
            Cek: {formatDesimal(nilaiTebak, 1)} × {formatDesimal(nilaiTebak, 1)} = {formatDesimal(kuadratTebak, 2)}.{' '}
            {t === terdekat ? (
              <span className="benar">Paling dekat ke {n}! Tebakanmu bagus.</span>
            ) : kuadratTebak < n ? (
              <span>Masih kurang dari {n}, naikkan sedikit.</span>
            ) : (
              <span>Sudah lebih dari {n}, turunkan sedikit.</span>
            )}
          </p>
          <p className="pudar psa-trik">
            Trik cepat: dari {k}² = {k * k} ke {k + 1}² = {(k + 1) ** 2} ada {2 * k + 1} langkah, dan {n} sudah {sisa} langkah. Jadi √{n} ≈ {k} + {sisa}/{2 * k + 1} ≈{' '}
            {formatDesimal(k + sisa / (2 * k + 1), 2)}.
            {lihat && <> Nilai sebenarnya: √{n} ≈ <strong>{formatDesimal(akar, 3)}</strong>.</>}
          </p>
        </div>
      )}
    </>
  );
}

function GarisBilangan({ k, tebak, akar }: { k: number; tebak: number; akar: number | null }) {
  const L = 300;
  const x = (v: number) => 20 + (v - k) * L;
  return (
    <div className="psa-garis">
      <svg viewBox="0 0 340 74" width="340" style={{ maxWidth: '100%', height: 'auto' }} role="img" aria-label={`Garis bilangan dari ${k} sampai ${k + 1}, tebakan ${formatDesimal(tebak, 1)}`}>
        <line x1={20} y1={40} x2={320} y2={40} className="psa-sumbu" />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <line x1={20 + i * 30} y1={i % 5 === 0 ? 30 : 34} x2={20 + i * 30} y2={i % 5 === 0 ? 50 : 46} className="psa-sumbu" />
            {i % 5 === 0 && <text x={20 + i * 30} y={66} className="psa-label">{formatDesimal(k + i / 10, 1)}</text>}
          </g>
        ))}
        <path d={`M ${x(tebak)} 30 l -7 -12 h 14 z`} className="psa-penanda" />
        {akar !== null && <circle cx={x(akar)} cy={40} r={6} className="psa-akar" />}
      </svg>
    </div>
  );
}

const CSS = `
.psa-kontrol{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:14px}
.psa-kontrol .btn.kecil{min-height:44px}
.psa-ubin{display:grid;gap:2px;width:max-content;max-width:100%}
.psa-ubin i{display:block;box-sizing:border-box;border-radius:3px;border:1.5px solid var(--tinta)}
.psa-ubin i[data-t=k]{background:var(--bab-akar)}
.psa-ubin i[data-t=s]{background:var(--pulpen)}
.psa-ubin i[data-t=x]{border:1.5px dashed var(--pudar);background:transparent}
.psa-ubin i[data-t=g]{background:var(--bab-faktor)}
.psa-baris{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
.psa-fig{margin:0}
.psa-fig figcaption{font:700 18px var(--tulisan);margin-top:6px}
.psa-hasil{margin:14px 0 6px;font-size:18px}
.psa-deret{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:15px}
.psa-q{padding:2px 6px;color:var(--pudar)}
.psa-taksir{margin-top:12px;padding-top:12px;border-top:2px dashed var(--kotak)}
.psa-tebak{font-size:18px}
.psa-garis{overflow-x:auto}
.psa-sumbu{stroke:var(--tinta);stroke-width:2}
.psa-label{fill:var(--tinta);font:700 14px var(--huruf);text-anchor:middle}
.psa-penanda{fill:var(--pulpen)}
.psa-akar{fill:var(--benar);stroke:var(--sel);stroke-width:2}
.psa-trik{font-size:15px}
`;
