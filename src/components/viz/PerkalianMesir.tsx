import { useEffect, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { pembagianMesir, perkalianMesir, ribuan, type BarisGanda } from '~/lib/dasar-mesir.ts';

interface Props {
  /** "kali": a × b. "bagi": a ÷ b (a = yang dibagi, b = pembagi). */
  mode?: 'kali' | 'bagi';
  a?: number;
  b?: number;
  /** Batas stepper a. */
  maksA?: number;
  /** Batas stepper b. */
  maksB?: number;
}

/**
 * Tabel menggandakan cara Mesir kuno. Kolom kiri 1, 2, 4, 8, …; kolom kanan b, 2b, 4b, …
 * Mode kali: centang baris yang kirinya berjumlah a → jumlah kanan = a × b.
 * Mode bagi: centang baris yang kanannya berjumlah sedekat mungkin dengan a → jumlah kiri = hasil bagi.
 */
export default function PerkalianMesir({ mode = 'kali', a: a0, b: b0, maksA, maksB = 50 }: Props) {
  const bagi = mode === 'bagi';
  const [a, setA] = useState(a0 ?? (bagi ? 91 : 13));
  const [b, setB] = useState(b0 ?? (bagi ? 7 : 12));
  const baris: BarisGanda[] = bagi ? pembagianMesir(a, b).baris : perkalianMesir(a, b).baris;
  const kunci = bagi ? pembagianMesir(a, b).dicentang : perkalianMesir(a, b).dicentang;
  const [centang, setCentang] = useState<boolean[]>(() => baris.map(() => false));
  const [tampil, setTampil] = useState(baris.length); // banyak baris yang sudah digandakan
  const [main, setMain] = useState<null | 'gandakan' | 'pilih'>(null);

  useEffect(() => {
    setCentang(baris.map(() => false));
    setTampil(baris.length);
    setMain(null);
  }, [a, b, mode]);

  // Animasi: gandakan satu baris per langkah, lalu (opsional) centang otomatis dari bawah.
  useEffect(() => {
    if (!main) return;
    const t = setTimeout(() => {
      if (tampil < baris.length) return setTampil((x) => x + 1);
      if (main === 'pilih') {
        // centang baris kunci berikutnya, dari yang terbesar
        for (let i = baris.length - 1; i >= 0; i--) {
          if (kunci[i] && !centang[i]) return setCentang((c) => c.map((v, j) => (j === i ? true : v)));
        }
      }
      setMain(null);
    }, 600);
    return () => clearTimeout(t);
  }, [main, tampil, centang, baris.length]);

  const jumlahKiri = baris.reduce((s, r, i) => (centang[i] ? s + r.kiri : s), 0);
  const jumlahKanan = baris.reduce((s, r, i) => (centang[i] ? s + r.kanan : s), 0);
  const ada = centang.some(Boolean);
  const pilihKiri = baris.filter((_, i) => centang[i]).map((r) => r.kiri);
  const pilihKanan = baris.filter((_, i) => centang[i]).map((r) => ribuan(r.kanan));

  let status: ReactNode;
  let beres = false;
  if (!bagi) {
    if (!ada) status = <>Centang baris yang angka kirinya berjumlah <strong>{a}</strong>.</>;
    else if (jumlahKiri < a) status = <>Kiri: {pilihKiri.join(' + ')} = {jumlahKiri}. Masih kurang {a - jumlahKiri}.</>;
    else if (jumlahKiri > a) status = <span className="salah">Kiri: {pilihKiri.join(' + ')} = {jumlahKiri}. Kebanyakan {jumlahKiri - a}! Lepas salah satu centang.</span>;
    else {
      beres = true;
      status = (
        <>
          Kiri: {pilihKiri.join(' + ')} = {a} ✓<br />
          Kanan: {pilihKanan.join(' + ')} = <mark>{ribuan(jumlahKanan)}</mark>. Jadi {a} × {b} = {ribuan(jumlahKanan)}.
        </>
      );
    }
  } else {
    const sisa = a - jumlahKanan;
    if (!ada) status = <>Centang baris yang angka kanannya berjumlah sedekat mungkin dengan <strong>{a}</strong>, tanpa melewatinya.</>;
    else if (sisa < 0) status = <span className="salah">Kanan: {pilihKanan.join(' + ')} = {jumlahKanan}. Melewati {a}! Lepas salah satu centang.</span>;
    else if (sisa >= b) status = <>Kanan: {pilihKanan.join(' + ')} = {jumlahKanan}. Masih tersisa {sisa}, cukup untuk satu {b} lagi. Coba centang baris lain.</>;
    else {
      beres = true;
      status = (
        <>
          Kanan: {pilihKanan.join(' + ')} = {jumlahKanan}{sisa > 0 ? `, sisa ${a} − ${jumlahKanan} = ${sisa}` : ` = ${a} ✓`}<br />
          Kiri: {pilihKiri.join(' + ')} = <mark>{jumlahKiri}</mark>. Jadi {a} ÷ {b} = {jumlahKiri}{sisa > 0 ? ` sisa ${sisa}` : ''}.
        </>
      );
    }
  }

  const biner = baris.slice().reverse().map((_, i) => (centang[baris.length - 1 - i] ? '1' : '0')).join('');

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      <div className="pm-kontrol">
        <Stepper label={bagi ? 'dibagi' : 'kali'} labelLengkap={bagi ? 'bilangan yang dibagi' : 'bilangan pertama'} nilai={a} ubah={setA} min={1} maks={maksA ?? (bagi ? 300 : 99)} />
        <span className="pm-op" aria-hidden>{bagi ? '÷' : '×'}</span>
        <Stepper label={bagi ? 'pembagi' : 'dengan'} labelLengkap={bagi ? 'pembagi' : 'bilangan kedua'} nilai={b} ubah={setB} min={1} maks={maksB} />
      </div>
      <div className="pm-kontrol">
        <button className="btn" onClick={() => { setCentang(baris.map(() => false)); setTampil(1); setMain('gandakan'); }}>▶ Gandakan dari awal</button>
        <button className="btn" onClick={() => { setCentang(baris.map(() => false)); setMain('pilih'); }}>Pilih otomatis</button>
        <button className="btn kecil" onClick={() => { setMain(null); setCentang(baris.map(() => false)); }}>Hapus centang</button>
      </div>

      <div className="pm-tabel-wadah">
        <table className="pm-tabel">
          <caption className="sr-only">Tabel menggandakan untuk {a} {bagi ? '÷' : '×'} {b}</caption>
          <thead>
            <tr><th scope="col">pilih</th><th scope="col">kiri</th><th scope="col">kanan</th></tr>
          </thead>
          <tbody>
            {baris.map((r, i) => {
              const tampak = i < tampil;
              return (
                <tr key={r.kiri} data-c={centang[i] || undefined} data-tampak={tampak || undefined}>
                  <td>
                    <button
                      className="pm-centang"
                      aria-pressed={centang[i]}
                      aria-label={`Baris ${r.kiri} dan ${r.kanan}`}
                      disabled={!tampak}
                      onClick={() => setCentang((c) => c.map((v, j) => (j === i ? !v : v)))}
                    >
                      {centang[i] ? '✓' : ''}
                    </button>
                  </td>
                  <td>{tampak ? r.kiri : ''}</td>
                  <td>{tampak ? ribuan(r.kanan) : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="pm-gandakan pudar" aria-hidden>
          ↓ tiap baris = baris di atasnya × 2
        </p>
      </div>

      <p className="pm-hasil" aria-live="polite">{status}</p>
      {beres && !bagi && baris.length > 1 && (
        <p className="pm-biner">
          Baca centangnya dari baris paling bawah ke atas (✓ = 1, kosong = 0): <code>{biner}</code>. Itu {a} dalam{' '}
          <strong>bilangan biner</strong>, bahasa yang dipakai komputer!
        </p>
      )}
    </div>
  );
}

const CSS = `
.pm-kontrol{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-bottom:12px}
.pm-op{font:700 32px var(--tulisan)}
.pm-tabel-wadah{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:flex-end;overflow-x:auto}
.pm-tabel{font:700 24px var(--tulisan);text-align:right}
.pm-tabel th{font:600 14px var(--huruf);color:var(--pudar);padding:2px 12px;text-align:right}
.pm-tabel td{padding:2px 16px;border-bottom:2px dashed var(--kotak);min-width:72px}
.pm-tabel td:first-child{min-width:0;padding:4px 8px}
.pm-tabel tr[data-tampak] td:not(:first-child){animation:pm-muncul .35s ease-out both}
@keyframes pm-muncul{from{opacity:0;transform:translateY(-10px)}}
.pm-tabel tr[data-c] td:not(:first-child){background:linear-gradient(100deg,transparent 2%,var(--stabilo) 4% 96%,transparent 98%);color:#1f3c88}
.pm-centang{width:44px;height:44px;border:2px solid var(--tinta);border-radius:8px;background:var(--sel);color:var(--benar);font:700 26px var(--huruf);cursor:pointer}
.pm-centang:disabled{opacity:.3;cursor:default}
.pm-centang[aria-pressed=true]{border-color:var(--benar)}
.pm-gandakan{font-size:14px;margin:0}
.pm-hasil{font-size:19px;margin:12px 0 0;min-height:2.6em}
.pm-biner code{font:700 22px var(--tulisan);letter-spacing:3px;color:var(--pulpen)}
`;
