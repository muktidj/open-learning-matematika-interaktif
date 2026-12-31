import { useEffect, useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { bagiRata } from '~/lib/dasar-mesir.ts';

interface Props {
  /** "kali": titik a baris × b kolom. "bagi": n titik dibagi rata ke k piring. */
  mode?: 'kali' | 'bagi';
  /** Mode kali: banyak baris. */
  a?: number;
  /** Mode kali: banyak titik per baris. */
  b?: number;
  /** Mode bagi: banyak titik. */
  n?: number;
  /** Mode bagi: banyak piring (boleh 0 untuk menunjukkan pembagian dengan 0). */
  k?: number;
  /** Batas atas stepper baris/kolom (mode kali). */
  maks?: number;
}

/**
 * Titik-titik untuk perkalian (baris × kolom, bisa diputar: a × b = b × a)
 * dan pembagian (n titik dibagikan satu per satu ke k piring; sisa ditandai).
 */
export default function ArrayTitik(props: Props) {
  return props.mode === 'bagi' ? <ModeBagi {...props} /> : <ModeKali {...props} />;
}

function ModeKali({ a: a0 = 3, b: b0 = 5, maks = 10 }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [putar, setPutar] = useState(0); // dihitung naik agar animasi berulang tiap klik
  const [sorot, setSorot] = useState(-1); // baris yang sedang dihitung; -1 = tidak menghitung
  const baris = putar % 2 ? b : a;
  const kolom = putar % 2 ? a : b;

  useEffect(() => {
    if (sorot < 0 || sorot >= baris) return;
    const t = setTimeout(() => setSorot((s) => (s + 1 >= baris ? baris : s + 1)), 650);
    return () => clearTimeout(t);
  }, [sorot, baris]);

  const ubahA = (x: number) => { setA(x); setSorot(-1); };
  const ubahB = (x: number) => { setB(x); setSorot(-1); };
  const terhitung = sorot < 0 ? baris : Math.min(sorot + 1, baris);
  const jumlahan = Array(terhitung).fill(kolom);

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="at-kontrol">
        <Stepper label="baris" labelLengkap="banyak baris" nilai={a} ubah={ubahA} min={1} maks={maks} />
        <Stepper label="tiap baris" labelLengkap="titik di tiap baris" nilai={b} ubah={ubahB} min={1} maks={maks} />
      </div>
      <div className="at-kontrol">
        <button className="btn" onClick={() => setSorot(0)}>▶ Hitung per baris</button>
        <button className="btn" onClick={() => { setPutar((p) => p + 1); setSorot(-1); }}>↻ Putar 90°</button>
      </div>
      <div className="at-wadah">
        <div
          key={putar}
          className={`at-grid ${putar ? 'at-putar' : ''}`}
          style={{ gridTemplateColumns: `repeat(${kolom}, 28px)` }}
          aria-hidden
        >
          {Array.from({ length: baris * kolom }, (_, i) => {
            const r = Math.floor(i / kolom);
            const status = sorot < 0 ? '' : r < sorot ? 'sudah' : r === sorot ? 'kini' : '';
            return <i key={i} data-s={status || undefined} />;
          })}
        </div>
      </div>
      <p className="at-hasil" aria-live="polite">
        <strong>{baris}</strong> baris, tiap baris <strong>{kolom}</strong> titik:{' '}
        {jumlahan.length > 0 && jumlahan.length <= 10 ? jumlahan.join(' + ') : `${baris} kali ${kolom}`}
        {terhitung === baris ? (
          <> = <mark>{baris} × {kolom} = {baris * kolom}</mark></>
        ) : (
          <> = {terhitung * kolom} …</>
        )}
      </p>
      {putar > 0 && a !== b && (
        <p className="at-catatan">
          Setelah diputar, susunannya jadi {baris} × {kolom}, tapi titiknya tetap {a * b}. Jadi{' '}
          <span className="lingkar">{a} × {b} = {b} × {a}</span>.
        </p>
      )}
    </div>
  );
}

function ModeBagi({ n: n0 = 12, k: k0 = 3 }: Props) {
  const [n, setN] = useState(n0);
  const [k, setK] = useState(k0);
  const [dibagi, setDibagi] = useState(0); // berapa titik yang sudah dibagikan
  const [main, setMain] = useState(false);
  const r = bagiRata(n, k);
  const bisaDibagi = r ? r.tiap * k : 0;
  const selesai = r !== null && dibagi >= bisaDibagi;

  useEffect(() => {
    if (!main) return;
    if (dibagi >= bisaDibagi) return setMain(false);
    const t = setTimeout(() => setDibagi((d) => d + 1), k > 5 || n > 24 ? 160 : 280);
    return () => clearTimeout(t);
  }, [main, dibagi, bisaDibagi, k, n]);

  const ulang = () => { setDibagi(0); setMain(false); };
  const isiPiring = (p: number) => (k > 0 ? Math.floor(dibagi / k) + (p < dibagi % k ? 1 : 0) : 0);
  const sisaTumpukan = n - dibagi;

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="at-kontrol">
        <Stepper label="kue" labelLengkap="banyak kue" nilai={n} ubah={(x) => { setN(x); ulang(); }} min={0} maks={40} />
        <Stepper label="piring" labelLengkap="banyak piring" nilai={k} ubah={(x) => { setK(x); ulang(); }} min={0} maks={8} />
      </div>
      <div className="at-kontrol">
        <button className="btn" onClick={() => { setDibagi(0); setMain(true); }} disabled={k === 0}>▶ Bagikan satu-satu</button>
        <button className="btn" onClick={() => { setMain(false); setDibagi(bisaDibagi); }} disabled={k === 0}>Langsung bagi</button>
        <button className="btn kecil" onClick={ulang}>Ulangi</button>
      </div>

      <div className="at-tumpuk" aria-hidden>
        <span className="at-sub">Tumpukan:</span>
        {Array.from({ length: sisaTumpukan }, (_, i) => (
          <i key={i} data-sisa={selesai ? true : undefined} />
        ))}
        {sisaTumpukan === 0 && <span className="pudar">habis!</span>}
      </div>

      {k === 0 ? (
        <p className="at-nol">
          Tidak ada piring. Ke mana {n} kue harus dibagikan? Pembagian dengan 0 <strong>tidak bisa</strong> dilakukan:
          {` ${n} ÷ 0`} tidak terdefinisi.
        </p>
      ) : (
        <div className="at-piring-baris" aria-hidden>
          {Array.from({ length: k }, (_, p) => (
            <div key={p} className="at-piring">
              <div className="at-isi">
                {Array.from({ length: isiPiring(p) }, (_, i) => <i key={i} />)}
              </div>
              <span className="at-sub">piring {p + 1}</span>
            </div>
          ))}
        </div>
      )}

      <p className="at-hasil" aria-live="polite">
        {k === 0 ? (
          <>{n} ÷ 0 = <span className="salah">tidak terdefinisi</span></>
        ) : selesai && r ? (
          <>
            {n} kue dibagi ke {k} piring: tiap piring <mark>{r.tiap}</mark>
            {r.sisa > 0 ? <>, <span className="lingkar">sisa {r.sisa}</span>. Ditulis {n} ÷ {k} = {r.tiap} sisa {r.sisa}.</> : <>. Jadi {n} ÷ {k} = {r.tiap}, karena {k} × {r.tiap} = {n}.</>}
          </>
        ) : (
          <>Sudah dibagikan {dibagi} dari {n} kue. Tekan tombol untuk membagikan.</>
        )}
      </p>
    </div>
  );
}

const CSS = `
.at-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-bottom:12px}
.at-wadah{overflow-x:auto;padding:12px 4px;display:flex;justify-content:center;min-height:80px}
.at-grid{display:grid;gap:6px;justify-content:center}
.at-grid i,.at-tumpuk i,.at-isi i{display:block;width:28px;height:28px;border-radius:50%;border:2px solid var(--tinta);background:var(--bab-dasar, var(--stabilo));transition:background .2s,transform .2s}
.at-grid i[data-s=sudah]{background:var(--stabilo)}
.at-grid i[data-s=kini]{background:var(--pulpen);transform:scale(1.12)}
.at-putar{animation:at-putar .5s ease-out both}
@keyframes at-putar{from{transform:rotate(-90deg) scale(.8);opacity:.4}to{transform:none;opacity:1}}
.at-hasil{font-size:19px;margin:12px 0 0}
.at-catatan{margin:6px 0 0}
.at-sub{font-size:14px;color:var(--pudar)}
.at-tumpuk{display:flex;flex-wrap:wrap;gap:4px;align-items:center;min-height:44px;margin:8px 0 12px}
.at-tumpuk i{width:22px;height:22px}
.at-tumpuk i[data-sisa]{background:var(--pulpen);animation:at-denyut 1s ease-in-out 2}
@keyframes at-denyut{50%{transform:scale(1.25)}}
.at-piring-baris{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.at-piring{display:flex;flex-direction:column;align-items:center;gap:4px}
.at-isi{display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;gap:3px;width:88px;min-height:76px;padding:8px;border:2px solid var(--tinta);border-radius:50%/40%;background:var(--sel)}
.at-isi i{width:18px;height:18px;animation:at-masuk .25s ease-out both}
@keyframes at-masuk{from{transform:translateY(-16px);opacity:0}}
.at-nol{padding:12px;border:2px dashed var(--pulpen);border-radius:var(--r)}
`;
