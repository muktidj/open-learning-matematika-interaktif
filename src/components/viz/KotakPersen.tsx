import { useRef, useState, type PointerEvent as PE } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { sederhanakan } from '~/lib/matematika.ts';
import { formatAngka, formatRupiah } from '~/lib/desimal-persen.ts';

interface Props {
  /** Banyak kotak yang diwarnai di awal (0–100). */
  n?: number;
  /** 'warna' = makna persen; 'harga' = grid mewakili sebuah harga, tiap kotak 1%. */
  mode?: 'warna' | 'harga';
  /** Harga yang diwakili grid pada mode 'harga'. */
  harga?: number;
  /** Tampilkan tombol untuk berganti mode. */
  gantiMode?: boolean;
}

/** Grid 10×10: satu kotak = 1 per seratus = 1%. Klik atau geser untuk mewarnai. */
export default function KotakPersen({ n: n0 = 37, mode: m0 = 'warna', harga: h0 = 80000, gantiMode = false }: Props) {
  const [n, setN] = useState(n0);
  const [mode, setMode] = useState(m0);
  const [harga, setHarga] = useState(h0);
  const tekan = useRef(false);
  const selTerakhir = useRef(0);
  const grid = useRef<HTMLDivElement>(null);

  const jepit = (x: number) => Math.min(100, Math.max(0, x));
  const sel = (e: PE<HTMLDivElement>) => {
    const r = grid.current!.getBoundingClientRect();
    const kol = Math.min(9, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 10)));
    const bar = Math.min(9, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 10)));
    return bar * 10 + kol + 1;
  };

  const p = sederhanakan({ a: n, b: 100 });
  const satuKotak = harga / 100;
  const bagian = (harga * n) / 100;
  const baris = Math.floor(n / 10);
  const sisa = n % 10;

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="kp-kontrol">
        <Stepper label="persen" labelLengkap="banyak kotak berwarna (persen)" nilai={n} ubah={setN} min={0} maks={100} />
        {mode === 'harga' && <Stepper label="harga (Rp)" labelLengkap="harga dalam rupiah" nilai={harga} ubah={setHarga} min={10000} maks={2000000} langkah={10000} />}
        {gantiMode && (
          <span className="kp-mode" role="group" aria-label="Mode">
            <button className="btn kecil" aria-pressed={mode === 'warna'} onClick={() => setMode('warna')}>Per seratus</button>
            <button className="btn kecil" aria-pressed={mode === 'harga'} onClick={() => setMode('harga')}>Persen dari harga</button>
          </span>
        )}
      </div>

      <div className="kp-tata">
        <div
          ref={grid}
          className="kp-grid"
          role="slider"
          tabIndex={0}
          aria-label="Kotak persen 10 kali 10"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={n}
          aria-valuetext={`${n} dari 100 kotak, ${n} persen`}
          onPointerDown={(e) => {
            tekan.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            const k = sel(e);
            selTerakhir.current = k;
            setN(k === n ? k - 1 : k);
          }}
          onPointerMove={(e) => {
            if (!tekan.current) return;
            const k = sel(e);
            if (k === selTerakhir.current) return; // masih di kotak yang sama
            selTerakhir.current = k;
            setN(k);
          }}
          onPointerUp={() => (tekan.current = false)}
          onPointerCancel={() => (tekan.current = false)}
          onKeyDown={(e) => {
            const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
            if (d) setN((x) => jepit(x + d));
            else if (e.key === 'Home') setN(0);
            else if (e.key === 'End') setN(100);
            else return;
            e.preventDefault();
          }}
        >
          {Array.from({ length: 100 }, (_, i) => (
            <i key={i} data-isi={i < n || undefined} data-baris-penuh={i < baris * 10 || undefined} aria-hidden />
          ))}
        </div>

        <div className="kp-hasil" aria-live="polite">
          <p className="kp-besar">
            <mark>{n}%</mark>
          </p>
          <p>
            = {n} dari 100 kotak
            <br />= {n}/100{p.b !== 100 && <> = {p.a}/{p.b}</>}
            <br />= {formatAngka(n / 100)}
          </p>
          <p className="pudar">
            {baris} baris penuh ({baris * 10}%){sisa ? ` + ${sisa} kotak (${sisa}%)` : ''}
          </p>
          {mode === 'harga' && (
            <p className="kp-uang">
              Grid = <strong>{formatRupiah(harga)}</strong>. Satu kotak = 1% = <strong>{formatRupiah(satuKotak)}</strong>.
              <br />
              {n}% dari {formatRupiah(harga)} = {n} × {formatRupiah(satuKotak)} = <mark>{formatRupiah(bagian)}</mark>
            </p>
          )}
        </div>
      </div>
      <p className="pudar kp-tips">Klik atau geser di kotak untuk mewarnai. Dengan keyboard: panah (±1), Page Up/Down (±10).</p>
    </div>
  );
}

const CSS = `
.kp-kontrol{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-bottom:16px}
.kp-kontrol .stepper input{width:110px}
.kp-mode{display:inline-flex;flex-wrap:wrap;gap:8px}
.kp-tata{display:flex;flex-wrap:wrap;gap:20px 32px;align-items:flex-start}
.kp-grid{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;width:min(100%,320px);aspect-ratio:1;padding:3px;
  border:3px solid var(--tinta);border-radius:6px;background:var(--kotak);touch-action:none;cursor:pointer;user-select:none}
.kp-grid i{background:var(--sel);border-radius:2px;transition:background .12s}
.kp-grid i[data-isi]{background:var(--bab-desimal-persen)}
.kp-grid i[data-baris-penuh]{background:color-mix(in srgb,var(--bab-desimal-persen) 70%,var(--pulpen))}
.kp-hasil{flex:1 1 220px;font-size:19px}
.kp-hasil p{margin:0 0 10px}
.kp-besar{font:700 54px/1 var(--tulisan)}
.kp-uang{padding:10px 12px;border:2px dashed var(--tinta);border-radius:8px}
.kp-tips{font-size:14px;margin:12px 0 0}
`;
