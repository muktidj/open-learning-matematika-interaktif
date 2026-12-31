import { useState } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { kpk } from '~/lib/matematika.ts';
import { bandingkan, samakan, TANDA } from '~/lib/pecahan.ts';
import { Batang, CSS_PECAHAN, Panah, TulisPecahan } from './BatangPecahan.tsx';

interface Props {
  /** Pecahan pertama p/q. */
  p?: number;
  q?: number;
  /** Pecahan kedua r/s. */
  r?: number;
  s?: number;
  cara?: 'kpk' | 'silang';
  /** Tampilkan kalimat perbandingan (<, =, >) setelah penyebut sama. */
  tampilBanding?: boolean;
  /** Tampilkan pilihan cara (KPK / kali silang). */
  pilihCara?: boolean;
}

const W1 = 'var(--stabilo)';
const W2 = 'var(--bab-desimal-persen)';

/** Dua pecahan dipotong ulang sampai potongannya sama besar (cara KPK atau kali silang). */
export default function SamakanPenyebut({ p: p0 = 1, q: q0 = 4, r: r0 = 1, s: s0 = 6, cara: cara0 = 'kpk', tampilBanding = true, pilihCara = true }: Props) {
  const [p, setP] = useState(p0);
  const [q, setQ] = useState(q0);
  const [r, setR] = useState(r0);
  const [s, setS] = useState(s0);
  const [cara, setCara] = useState(cara0);
  const [sudah, setSudah] = useState(false);

  const { penyebut: L, kali1, kali2 } = samakan(q, s, cara);
  const k = kpk(q, s);
  const utuh = Math.max(1, Math.ceil(p / q), Math.ceil(r / s));
  const ulang = (f: () => void) => {
    f();
    setSudah(false);
  };
  const tanda = TANDA[bandingkan(p, q, r, s)];

  const baris = (a: number, b: number, m: number, warna: string, nama: string) => (
    <div className="sp-baris">
      <div className="sp-tulis">
        <TulisPecahan a={a} b={b} warna={warna} />
        {sudah && (
          <>
            <Panah teks={`×${m}`} />
            <TulisPecahan a={a * m} b={b * m} warna={warna} />
          </>
        )}
      </div>
      <div className="sp-gambar">
        <Batang a={sudah ? a * m : a} b={sudah ? b * m : b} utuh={utuh} tebalTiap={sudah ? m : 1} warna={warna} />
      </div>
      <span className="sr-only">
        {nama}: {a}/{b}
        {sudah ? `, dipotong lagi tiap bagian jadi ${m}, menjadi ${a * m}/${b * m}` : ''}.
      </span>
    </div>
  );

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS_PECAHAN + CSS}</style>
      <div className="sp-kontrol">
        <fieldset>
          <legend>Pecahan pertama</legend>
          <Stepper label="atas" labelLengkap="pembilang pecahan pertama" nilai={p} ubah={(x) => ulang(() => setP(x))} min={0} maks={q * 2} />
          <Stepper label="bawah" labelLengkap="penyebut pecahan pertama" nilai={q} ubah={(x) => ulang(() => { setQ(x); setP((v) => Math.min(v, x * 2)); })} min={1} maks={12} />
        </fieldset>
        <fieldset>
          <legend>Pecahan kedua</legend>
          <Stepper label="atas" labelLengkap="pembilang pecahan kedua" nilai={r} ubah={(x) => ulang(() => setR(x))} min={0} maks={s * 2} />
          <Stepper label="bawah" labelLengkap="penyebut pecahan kedua" nilai={s} ubah={(x) => ulang(() => { setS(x); setR((v) => Math.min(v, x * 2)); })} min={1} maks={12} />
        </fieldset>
      </div>
      {pilihCara && (
        <div className="sp-cara" role="group" aria-label="Cara menyamakan penyebut">
          <button className="btn kecil" aria-pressed={cara === 'kpk'} onClick={() => ulang(() => setCara('kpk'))}>Cara KPK</button>
          <button className="btn kecil" aria-pressed={cara === 'silang'} onClick={() => ulang(() => setCara('silang'))}>Cara kali silang</button>
        </div>
      )}

      {baris(p, q, kali1, W1, 'Pecahan pertama')}
      {baris(r, s, kali2, W2, 'Pecahan kedua')}

      <div className="sp-aksi">
        {!sudah ? (
          <button className="btn utama" onClick={() => setSudah(true)}>✂ Potong sampai sama besar</button>
        ) : (
          <button className="btn" onClick={() => setSudah(false)}>↺ Kembali ke potongan awal</button>
        )}
      </div>

      <p className="sp-teks" aria-live="polite">
        {!sudah ? (
          q === s ? (
            <>Penyebutnya sudah sama ({q}): potongannya sudah sama besar.</>
          ) : (
            <>Potongan {p}/{q} dan {r}/{s} belum sama besar (per {q} dan per {s}), jadi belum bisa langsung dibandingkan atau dijumlahkan.</>
          )
        ) : (
          <>
            {cara === 'kpk' ? (
              <>
                <a href="/unit/kpk/">KPK</a>({q}, {s}) = <mark>{L}</mark>, jadi kedua batang dipotong menjadi {L} bagian per utuh.
              </>
            ) : (
              <>
                Kali silang: penyebut baru = {q} × {s} = <mark>{L}</mark>.
                {L !== k && <> Berhasil, tapi lebih besar dari perlu: KPK({q}, {s}) cuma {k}. Nanti hasilnya perlu disederhanakan.</>}
              </>
            )}{' '}
            Pecahan pertama: atas dan bawah dikali <span className="lingkar">{kali1}</span>. Pecahan kedua: atas dan bawah dikali <span className="lingkar">{kali2}</span>.
            {tampilBanding && (
              <>
                <br />
                Sekarang tinggal hitung potongan: {p * kali1}/{L} {TANDA[bandingkan(p * kali1, L, r * kali2, L)]} {r * kali2}/{L}, jadi{' '}
                <strong>
                  {p}/{q} {tanda} {r}/{s}
                </strong>
                .
              </>
            )}
          </>
        )}
      </p>
    </div>
  );
}

const CSS = `
.sp-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;margin-bottom:12px}
.sp-kontrol fieldset{display:flex;flex-wrap:wrap;gap:8px 16px;border:2px solid var(--kotak);border-radius:8px;padding:6px 12px 10px;margin:0}
.sp-kontrol legend{font:700 16px var(--tulisan);padding:0 6px}
.sp-cara{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.sp-baris{display:grid;grid-template-columns:minmax(120px,auto) 1fr;gap:12px;align-items:center;margin:10px 0}
.sp-tulis{display:flex;align-items:center;justify-content:flex-end}
.sp-gambar{overflow-x:auto;padding:2px}
.sp-aksi{margin:12px 0}
.sp-teks{margin:8px 0 0}
@media(max-width:640px){.sp-baris{grid-template-columns:1fr}.sp-tulis{justify-content:flex-start}}
`;
