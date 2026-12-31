import { useId, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { bacaBilangan, sederhanakan } from '~/lib/matematika.ts';
import { bagiPanjang, desimalKePecahan, formatAngka } from '~/lib/desimal-persen.ts';

interface Props {
  /** Pembilang awal. */
  a?: number;
  /** Penyebut awal. */
  b?: number;
  /** Pecahan pilihan cepat, mis. ['1/2', '1/3']. */
  pilihan?: string[];
  /** 2 = hanya baju pecahan dan desimal (sebelum mengenal persen). */
  baju?: 2 | 3;
}

const PILIHAN = ['1/2', '1/4', '3/4', '1/5', '3/8', '7/10', '1/3', '2/3', '1/6', '1/7'];

/** Ubah teks "3/4", "0,75", atau "75%" menjadi pecahan (0 sampai 1). null bila tidak bisa. */
function bacaBaju(teks: string): { a: number; b: number } | null {
  const t = teks.trim().replace(/\s+/g, '');
  if (bacaBilangan(t) === null) return null;
  let p: { a: number; b: number };
  try {
    const pec = t.match(/^(\d+)\/(\d+)$/);
    if (pec) p = { a: Number(pec[1]), b: Number(pec[2]) };
    else if (t.endsWith('%')) {
      const q = desimalKePecahan(t.slice(0, -1));
      p = sederhanakan({ a: q.a, b: q.b * 100 });
    } else p = desimalKePecahan(t);
  } catch {
    return null;
  }
  if (p.b <= 0 || p.a < 0 || p.a > p.b || p.b > 1000) return null;
  return p;
}

function Baju({ judul, isi, warna, catatan }: { judul: string; isi: ReactNode; warna: string; catatan?: string }) {
  return (
    <figure className="tb-baju">
      <svg viewBox="0 0 160 140" aria-hidden>
        <path
          d="M40 14 L66 6 Q80 22 94 6 L120 14 L152 40 L132 62 L120 54 L120 134 L40 134 L40 54 L28 62 L8 40 Z"
          style={{ fill: `color-mix(in srgb, ${warna} 55%, var(--sel))` }}
          className="tb-kain"
        />
        <path d="M66 6 Q80 22 94 6" className="tb-kerah" />
      </svg>
      <div className="tb-isi" data-panjang={typeof isi === 'string' && isi.length > 6 ? '' : undefined}>{isi}</div>
      <figcaption>
        {judul}
        {catatan && <small className="pudar"><br />{catatan}</small>}
      </figcaption>
    </figure>
  );
}

/** Satu bilangan, tiga baju: pecahan, desimal, persen selalu bergerak bersama. */
export default function TigaBaju({ a: a0 = 1, b: b0 = 2, pilihan = PILIHAN, baju = 3 }: Props) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [ketik, setKetik] = useState('');
  const [pesan, setPesan] = useState('');
  const idKetik = useId();
  const idGeser = useId();

  const s = sederhanakan({ a, b });
  const x = a / b;
  const h = bagiPanjang(a, b);
  const berhenti = h.ulang === '';
  const nAngka = Math.min(5, Math.max(3, h.depan.length + h.ulang.length + 2));
  const desimalTeks = berhenti
    ? `${h.bulat}${h.depan ? ',' + h.depan : ''}`
    : `${h.bulat},${(h.depan + h.ulang.repeat(8)).slice(0, nAngka)}…`;
  const persenTeks = berhenti ? `${formatAngka(x * 100, 4)}%` : `≈ ${formatAngka(Math.round(x * 1000) / 10, 1)}%`;
  const kunci = `${a}/${b}`;

  const pasang = (pa: number, pb: number) => {
    setA(pa);
    setB(pb);
  };

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="tb-kontrol">
        <Stepper label="pembilang" nilai={a} ubah={(n) => setA(Math.min(n, b))} min={0} maks={b} />
        <Stepper label="penyebut" nilai={b} ubah={(n) => { setB(n); setA(Math.min(a, n)); }} min={1} maks={100} />
      </div>
      <p className="tb-pilih" role="group" aria-label="Pecahan pilihan cepat">
        {pilihan.map((t) => {
          const [pa, pb] = t.split('/').map(Number);
          return (
            <button key={t} className="btn kecil" aria-pressed={a * pb === b * pa} onClick={() => pasang(pa, pb)}>
              {t}
            </button>
          );
        })}
      </p>

      <div className="tb-lemari" key={kunci} aria-hidden>
        <Baju
          judul="Baju pecahan"
          warna="var(--bab-pecahan)"
          catatan={s.a !== a ? `${a}/${b} disederhanakan` : undefined}
          isi={<span className="tb-pecahan"><span>{s.a}</span><span>{s.b}</span></span>}
        />
        <Baju judul="Baju desimal" warna="var(--bab-dasar)" catatan={berhenti ? undefined : `angka ${h.ulang} berulang terus`} isi={desimalTeks} />
 {baju === 3 && <Baju judul="Baju persen" warna="var(--bab-desimal-persen)" catatan={berhenti ? undefined : 'dibulatkan'} isi={persenTeks} />}
      </div>

      <div className="tb-batang" aria-hidden>
        <div style={{ width: `${x * 100}%` }} />
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${(i + 1) * 10}%` }} />)}
      </div>
      <div className="tb-skala" aria-hidden><span>0</span><span>{baju === 3 ? '½ = 0,5 = 50%' : '½ = 0,5'}</span><span>{baju === 3 ? '1 = 100%' : '1'}</span></div>

      <label htmlFor={idGeser} className="tb-label">{baju === 3 ? 'Geser persennya:' : 'Geser bilangannya (per seratus):'}</label>
      <input
        id={idGeser}
        type="range"
        min={0}
        max={100}
        value={Math.round(x * 100)}
        aria-valuetext={baju === 3 ? persenTeks : desimalTeks}
        onChange={(e) => {
          const q = sederhanakan({ a: Number(e.target.value), b: 100 });
          pasang(q.a, q.b);
        }}
        className="tb-geser"
      />

      <form
        className="tb-ketik"
        onSubmit={(e) => {
          e.preventDefault();
          const p = bacaBaju(ketik);
          if (!p) return setPesan('Belum bisa dibaca. Coba tulis seperti 3/4, 0,75, atau 75% (antara 0 dan 1).');
          pasang(p.a, p.b);
          setPesan('');
        }}
      >
        <label htmlFor={idKetik}>Ketik salah satu baju:</label>
        <input id={idKetik} className="masukan" value={ketik} onChange={(e) => setKetik(e.target.value)} placeholder={baju === 3 ? '75%' : '0,75'} autoComplete="off" />
        <button className="btn utama" type="submit">Pakaikan</button>
        {pesan && <span className="salah">{pesan}</span>}
      </form>

      <p className="tb-hasil" aria-live="polite">
        <mark>{s.a}/{s.b} = {desimalTeks}{baju === 3 && <> = {persenTeks.replace('≈ ', '')}</>}</mark>{' '}
        {berhenti ? (
          <>{baju === 3 ? 'Ketiganya' : 'Keduanya'} bilangan yang sama, cuma ganti baju.</>
        ) : (
          <>
            Porogapit {a} : {b} tidak pernah habis: sisanya berputar dan angka <strong>{h.ulang}</strong> muncul lagi dan lagi.
            Desimalnya tidak berhenti{baju === 3 ? ', jadi persennya kita bulatkan (≈ artinya kira-kira)' : ''}.
          </>
        )}
        <br />
        <span className="pudar">
          {s.b === 1
            ? 'Ini bilangan bulat, tidak perlu angka di belakang koma.'
            : berhenti
            ? `Penyebut ${s.b} hanya berfaktor 2 dan 5, jadi bisa diubah ke 10, 100, atau 1000. Desimalnya berhenti.`
            : `Penyebut ${s.b} punya faktor selain 2 dan 5, jadi tidak bisa diubah ke 10, 100, 1000, … Desimalnya berulang.`}
        </span>
      </p>
    </div>
  );
}

const CSS = `
.tb-kontrol{display:flex;flex-wrap:wrap;gap:12px 24px;margin-bottom:10px}
.tb-pilih{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.tb-lemari{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px}
.tb-baju{position:relative;margin:0;width:150px;text-align:center;animation:tb-goyang .45s ease-out}
.tb-baju:nth-child(2){animation-delay:.08s}.tb-baju:nth-child(3){animation-delay:.16s}
@keyframes tb-goyang{0%{transform:rotate(-6deg) scale(.9)}60%{transform:rotate(4deg) scale(1.04)}100%{transform:none}}
.tb-baju svg{width:100%;height:auto;display:block}
.tb-kain{stroke:var(--tinta);stroke-width:3;stroke-linejoin:round}
.tb-kerah{fill:none;stroke:var(--tinta);stroke-width:3}
.tb-isi{position:absolute;top:38%;left:0;right:0;font:700 25px/1.1 var(--tulisan);color:var(--tinta);white-space:nowrap}
.tb-isi[data-panjang]{font-size:19px;top:42%}
.tb-pecahan{display:inline-flex;flex-direction:column;line-height:1}
.tb-pecahan span:first-child{border-bottom:3px solid currentColor;padding:0 6px}
.tb-baju figcaption{font-weight:700;font-size:15px}
.tb-batang{position:relative;height:30px;margin:16px 0 4px;border:3px solid var(--tinta);border-radius:6px;background:var(--sel);overflow:hidden}
.tb-batang div{height:100%;background:var(--bab-desimal-persen);transition:width .3s}
.tb-batang i{position:absolute;top:0;bottom:0;border-left:1px dashed var(--pudar)}
.tb-skala{display:flex;justify-content:space-between;font-size:13px;color:var(--pudar)}
.tb-label{display:block;margin-top:12px;font-weight:700}
.tb-geser{width:100%;height:44px;accent-color:var(--pulpen)}
.tb-ketik{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px}
.tb-hasil{margin:14px 0 0;font-size:18px}
`;
