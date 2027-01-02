import { useState } from 'react';
import { bacaNapier, digitDari, namaTempat } from '~/lib/kisi-napier.ts';

interface Props {
  /** Bilangan yang disusun dari tulang-tulang, mis. 472. */
  angka?: number;
  /** Baris pengali yang dibaca (1–9). */
  baris?: number;
  /** Banyak tulang maksimum. */
  maksTulang?: number;
}

const C = 46;

/**
 * Tulang Napier: pilih batang angka 0–9 untuk menyusun bilangan, pilih baris pengali,
 * lalu baca baris itu dengan menjumlah per diagonal (sama seperti satu baris kisi).
 */
export default function TulangNapier({ angka = 472, baris: baris0 = 6, maksTulang = 5 }: Props) {
  const [tulang, setTulang] = useState<number[]>(digitDari(angka).slice(0, maksTulang));
  const [baris, setBaris] = useState(baris0);

  const m = tulang.length;
  const bilangan = Number(tulang.join('')) || 0;
  const baca = m ? bacaNapier(tulang, baris) : null;

  const KIRI = C * 1.1; // tulang indeks
  const ATAS = C * 0.9;
  const W = KIRI + Math.max(m, 1) * C + 8;
  const H = ATAS + 9 * C + 8;

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>

      <p className="tn-judul">1. Klik tulang untuk menyusun bilangan:</p>
      <div className="tn-pilih" role="group" aria-label="Pilih tulang angka">
        {Array.from({ length: 10 }, (_, d) => (
          <button key={d} className="btn tn-btn" onClick={() => setTulang((t) => (t.length >= maksTulang ? t : [...t, d]))} disabled={m >= maksTulang} aria-label={`Tambah tulang ${d}`}>
            {d}
          </button>
        ))}
        <button className="btn" onClick={() => setTulang((t) => t.slice(0, -1))} disabled={!m}>⌫ Lepas</button>
        <button className="btn" onClick={() => setTulang([])} disabled={!m}>Kosongkan</button>
      </div>

      <p className="tn-judul">2. Pilih baris pengali:</p>
      <div className="tn-pilih" role="group" aria-label="Pilih baris pengali">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((r) => (
          <button key={r} className="btn tn-btn" aria-pressed={r === baris} onClick={() => setBaris(r)} aria-label={`Baris ${r}`}>
            {r}
          </button>
        ))}
      </div>

      <div className="tn-isi">
        <div className="tn-gulir">
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden className="tn-svg">
            {/* Tulang indeks */}
            <text x={KIRI / 2} y={ATAS * 0.55} className="tn-kepala pudar-svg">×</text>
            {Array.from({ length: 9 }, (_, i) => (
              <g key={`idx${i}`} onClick={() => setBaris(i + 1)} className="tn-klik">
                <rect x={4} y={ATAS + i * C} width={KIRI - 8} height={C} className={`tn-indeks ${i + 1 === baris ? 'nyala' : ''}`} />
                <text x={KIRI / 2} y={ATAS + (i + 0.55) * C} className={`tn-kepala kecil ${i + 1 === baris ? 'gelap' : ''}`}>{i + 1}</text>
              </g>
            ))}
            {/* Tulang-tulang angka */}
            {tulang.map((d, j) => {
              const x = KIRI + j * C;
              return (
                <g key={`t${j}`}>
                  <rect x={x + 2} y={4} width={C - 4} height={ATAS - 8} rx={8} className="tn-tutup" />
                  <text x={x + C / 2} y={ATAS * 0.55} className="tn-kepala">{d}</text>
                  {Array.from({ length: 9 }, (_, i) => {
                    const r = i + 1;
                    const y = ATAS + i * C;
                    const p = d * r;
                    const nyala = r === baris;
                    return (
                      <g key={r} onClick={() => setBaris(r)} className="tn-klik">
                        <rect x={x} y={y} width={C} height={C} className={`tn-sel ${nyala ? 'nyala' : ''}`} />
                        <line x1={x + C} y1={y} x2={x} y2={y + C} className="tn-diag" />
                        <text x={x + C * 0.3} y={y + C * 0.38} className={`tn-angka ${nyala ? 'gelap' : ''}`}>{Math.floor(p / 10)}</text>
                        <text x={x + C * 0.7} y={y + C * 0.78} className={`tn-angka ${nyala ? 'gelap' : ''}`}>{p % 10}</text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {!m && <text x={KIRI + C / 2 + 4} y={ATAS + 2 * C} className="tn-angka" style={{ textAnchor: 'start' }}>?</text>}
          </svg>
        </div>

        <div className="tn-baca" aria-live="polite">
          {baca ? (
            <>
              <p className="tn-judul">3. Baca baris {baris}, jumlahkan per diagonal (dari kanan):</p>
              <div className="tn-gulir">
                <svg viewBox={`0 0 ${(m + 1) * C + 8} ${C * 2.1}`} width={(m + 1) * C + 8} height={C * 2.1} aria-hidden>
                  {baca.kotak.map(([pu, sa], j) => {
                    const x = C + j * C;
                    return (
                      <g key={j}>
                        <rect x={x} y={4} width={C} height={C} className="tn-sel nyala" />
                        <line x1={x + C} y1={4} x2={x} y2={4 + C} className="tn-diag" />
                        <line x1={x} y1={4 + C} x2={x - C * 0.5} y2={4 + C * 1.5} className="tn-diag luar" />
                        <text x={x + C * 0.3} y={4 + C * 0.38} className="tn-angka gelap">{pu}</text>
                        <text x={x + C * 0.7} y={4 + C * 0.78} className="tn-angka gelap">{sa}</text>
                      </g>
                    );
                  })}
                  {baca.diagonal.map((dg) => {
                    if (dg.k === m && dg.ditulis === 0) return null;
                    const x = C + (m - 1 - dg.k) * C + C * 0.2;
                    return <text key={dg.k} x={x} y={C * 1.6} className="tn-hasil">{dg.ditulis}</text>;
                  })}
                </svg>
              </div>
              <ol className="tn-langkah">
                {baca.diagonal.map((dg) => {
                  if (dg.k === m && dg.jumlah === 0) return null;
                  const isi = [...dg.angka, ...(dg.simpananMasuk ? [dg.simpananMasuk] : [])];
                  return (
                    <li key={dg.k}>
                      {namaTempat(dg.k)}: {isi.join(' + ')}{dg.simpananMasuk ? ' (simpanan)' : ''} = {dg.jumlah}
                      {dg.simpananKeluar ? <> → tulis {dg.ditulis}, simpan {dg.simpananKeluar}</> : null}
                    </li>
                  );
                })}
              </ol>
              <p className="tn-hasil-teks">
                <mark>{bilangan} × {baris} = {baca.hasil}</mark>
              </p>
              <p className="pudar tn-catat">
                Baris yang menyala ini sama persis dengan kisi {bilangan} × {baris}: satu baris sel berdiagonal, dijumlah per diagonal.
              </p>
            </>
          ) : (
            <p>Belum ada tulang. Klik angka di atas untuk mulai menyusun bilangan.</p>
          )}
        </div>
      </div>
    </div>
  );
}

const CSS = `
.tn-judul{font-weight:700;margin:8px 0 6px}
.tn-pilih{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.tn-btn{min-width:44px;padding:0 10px;font:700 20px var(--tulisan)}
.tn-isi{display:flex;flex-wrap:wrap;gap:16px 28px;align-items:flex-start;margin-top:12px}
.tn-gulir{overflow-x:auto;max-width:100%}
.tn-svg{display:block}
.tn-baca{flex:1 1 260px;min-width:0}
.tn-klik{cursor:pointer}
.tn-tutup{fill:var(--kotak);stroke:var(--tinta);stroke-width:2}
.tn-indeks{fill:var(--sel);stroke:var(--pudar);stroke-width:1.5}
.tn-indeks.nyala,.tn-sel.nyala{fill:var(--stabilo)}
.tn-sel{fill:var(--sel);stroke:var(--tinta);stroke-width:2;transition:fill .2s}
.tn-diag{stroke:var(--tinta);stroke-width:1.2}
.tn-diag.luar{stroke-dasharray:4 4;stroke:var(--pudar)}
.tn-kepala{font:700 24px var(--tulisan);fill:var(--tinta);text-anchor:middle;dominant-baseline:middle}
.tn-kepala.kecil{font-size:18px}
.tn-kepala.gelap,.tn-angka.gelap{fill:#1f3c88}
.pudar-svg{fill:var(--pudar)}
.tn-angka{font:700 16px var(--tulisan);fill:var(--tinta);text-anchor:middle;dominant-baseline:middle}
.tn-hasil{font:700 26px var(--tulisan);fill:var(--pulpen);text-anchor:middle;dominant-baseline:middle}
.tn-langkah{margin:8px 0;padding-left:1.4em;font-size:16px}
.tn-hasil-teks{font:700 24px var(--tulisan);margin:8px 0}
.tn-catat{font-size:15px;margin:0}
`;
