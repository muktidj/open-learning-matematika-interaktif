import { useEffect, useRef, useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { rayakan } from '../ui/rayakan.ts';
import { kali11, kali5, kali9Jari, nikhilam, ribuan } from '~/lib/dasar-mesir.ts';

type Trik = 'dekat-sepuluh' | 'kali-5' | 'kali-9' | 'kali-11';

interface Props {
  trik?: Trik;
  /** Bilangan pertama (dekat-sepuluh) atau bilangan yang dikali (kali-5, kali-9, kali-11). */
  a?: number;
  /** Bilangan kedua (khusus dekat-sepuluh). */
  b?: number;
}

/** Langkah-langkah trik hitung cepat dengan angka yang bisa diubah, plus alasan kenapa trik itu benar. */
export default function TrikHitung({ trik = 'dekat-sepuluh', a, b }: Props) {
  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS}</style>
      {trik === 'dekat-sepuluh' && <DekatSepuluh a0={a ?? 97} b0={b ?? 96} />}
      {trik === 'kali-5' && <Kali5 n0={a ?? 48} />}
      {trik === 'kali-9' && <Kali9 n0={a ?? 7} />}
      {trik === 'kali-11' && <Kali11 n0={a ?? 23} />}
    </div>
  );
}

interface Langkah {
  judul: string;
  isi: ReactNode;
}

/** Daftar langkah yang bisa dibuka satu per satu. `kunci` berubah → semua langkah tampil lagi. */
function DaftarLangkah({ langkah, kunci }: { langkah: Langkah[]; kunci: string }) {
  const [tampil, setTampil] = useState(langkah.length);
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => setTampil(langkah.length), [kunci, langkah.length]);
  const lanjut = () => {
    const baru = Math.min(langkah.length, tampil + 1);
    setTampil(baru);
    if (baru === langkah.length) rayakan(ref.current, 18);
  };
  return (
    <>
      <div className="th-kontrol">
        <button className="btn" onClick={() => setTampil(1)}>▶ Dari langkah 1</button>
        <button className="btn utama" onClick={lanjut} disabled={tampil >= langkah.length}>Langkah berikutnya →</button>
      </div>
      <ol className="th-langkah" ref={ref} aria-live="polite">
        {langkah.slice(0, tampil).map((l, i) => (
          <li key={`${kunci}-${i}`}>
            <span className="th-no" aria-hidden>{i + 1}</span>
            <div>
              <strong>{l.judul}</strong>
              <div className="th-isi">{l.isi}</div>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

const tanda = (x: number) => (x >= 0 ? `+${x}` : `−${-x}`);

// ---------------------------------------------------------------- dekat 10 / 100 (Nikhilam)
function DekatSepuluh({ a0, b0 }: { a0: number; b0: number }) {
  const [basis, setBasis] = useState<10 | 100>(a0 > 30 ? 100 : 10);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const t = nikhilam(a, b, basis);
  const [min, maks] = basis === 10 ? [5, 15] : [85, 115];
  const gantiBasis = (B: 10 | 100) => {
    setBasis(B);
    setA(B === 10 ? 8 : 97);
    setB(B === 10 ? 7 : 96);
  };

  const langkah: Langkah[] = [
    {
      judul: `Lihat selisihnya dari ${basis}`,
      isi: <>{a} = {basis} <b className="th-sel">{tanda(t.da)}</b> &nbsp;dan&nbsp; {b} = {basis} <b className="th-sel">{tanda(t.db)}</b></>,
    },
    {
      judul: 'Hitung silang',
      isi: (
        <>
          {a} {tanda(t.db)} = <mark>{t.kiri}</mark> <span className="pudar">(atau {b} {tanda(t.da)} = {t.kiri}, selalu sama!)</span>
        </>
      ),
    },
    {
      judul: 'Kalikan kedua selisih',
      isi: <>({tanda(t.da)}) × ({tanda(t.db)}) = <mark>{t.kanan}</mark></>,
    },
    {
      judul: 'Gabungkan',
      isi: t.bisaTempel ? (
        <>
          Tulis berdampingan: <span className="th-besar">{t.kiri}<span className="th-garis">|</span>{t.kananTeks}</span> = <span className="lingkar">{ribuan(t.hasil)}</span>
          {basis === 100 && t.kanan < 10 && <div className="pudar">Basis 100 punya dua nol, jadi bagian kanan harus dua angka: {t.kanan} ditulis {t.kananTeks}.</div>}
        </>
      ) : (
        <>
          Bagian kanan tidak muat di {basis === 10 ? 'satu' : 'dua'} angka, jadi jumlahkan saja: {t.kiri} × {basis} {t.kanan >= 0 ? '+' : '−'} {Math.abs(t.kanan)} ={' '}
          <span className="lingkar">{ribuan(t.hasil)}</span>
        </>
      ),
    },
  ];

  return (
    <>
      <div className="th-kontrol" role="group" aria-label="Pilih basis">
        <button className="btn kecil" aria-pressed={basis === 10} onClick={() => gantiBasis(10)}>Dekat 10</button>
        <button className="btn kecil" aria-pressed={basis === 100} onClick={() => gantiBasis(100)}>Dekat 100</button>
      </div>
      <div className="th-kontrol">
        <Stepper label="a" labelLengkap="bilangan pertama" nilai={a} ubah={setA} min={min} maks={maks} />
        <span className="th-op" aria-hidden>×</span>
        <Stepper label="b" labelLengkap="bilangan kedua" nilai={b} ubah={setB} min={min} maks={maks} />
      </div>
      <DaftarLangkah langkah={langkah} kunci={`${basis}-${a}-${b}`} />
      <details className="th-kenapa">
        <summary>Kenapa trik ini benar? Lihat gambarnya</summary>
        {basis === 10 ? <GambarNikhilam a={a} b={b} /> : (
          <p>
            Sama seperti basis 10, hanya kotaknya 100 × 100. Dalam bahasa aljabar:
            ({basis} {tanda(t.da)}) × ({basis} {tanda(t.db)}) = {basis} × ({basis} {tanda(t.da)} {tanda(t.db)}) + ({tanda(t.da)}) × ({tanda(t.db)})
            = {basis} × {t.kiri} + {t.kanan} = {ribuan(t.hasil)}. Pilih "Dekat 10" untuk melihat gambarnya kotak demi kotak.
          </p>
        )}
      </details>
    </>
  );
}

/** Gambar luas untuk basis 10: kenapa a × b = (a + selisih b) × 10 + selisih a × selisih b. */
function GambarNikhilam({ a, b }: { a: number; b: number }) {
  const da = a - 10;
  const db = b - 10;
  const bawah = da <= 0 && db <= 0;
  const atas = da >= 0 && db >= 0;
  const t = nikhilam(a, b, 10);
  if (!bawah && !atas) {
    return (
      <p>
        Kalau satu bilangan di atas 10 dan satunya di bawah, hasil kali selisihnya negatif ({tanda(da)} × {tanda(db)} = {t.kanan}).
        Triknya tetap jalan: {t.kiri} × 10 {t.kanan < 0 ? '−' : '+'} {Math.abs(t.kanan)} = {t.hasil}. Untuk gambarnya, pilih dua bilangan yang
        sama-sama di bawah 10 atau sama-sama di atas 10.
      </p>
    );
  }
  const X = Math.max(a, 10);
  const Y = Math.max(b, 10);
  const u = 20;
  const jenis = (x: number, y: number) => {
    if (bawah) {
      if (x < a && y < b) return 'hasil';
      if (x >= a && y >= b) return 'pojok';
      return 'buang';
    }
    if (x < 10 && y < 10) return 'inti';
    if (x >= 10 && y >= 10) return 'pojok';
    return 'pita';
  };
  const sel = [];
  for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) sel.push(<rect key={`${x}-${y}`} x={x * u + 1} y={y * u + 1} width={u - 2} height={u - 2} rx={3} className={`th-sel-${jenis(x, y)}`} />);

  return (
    <div className="th-gambar">
      <svg viewBox={`0 0 ${X * u + 2} ${Y * u + 2}`} style={{ width: '100%', maxWidth: X * u + 2 }} aria-hidden>
        {sel}
        <rect x={1} y={1} width={10 * u} height={10 * u} className="th-bingkai" />
      </svg>
      {bawah ? (
        <ul className="th-legenda">
          <li><i className="th-sel-hasil" /> {a} × {b} = {a * b} kotak, yang kita cari.</li>
          <li><i className="th-sel-buang" /> Mulai dari persegi 10 × 10 = 100. Buang pita kanan 10 × {-da} dan pita bawah 10 × {-db}: tinggal {10 + da + db} × 10 = {t.kiri * 10}. Itulah langkah "silang"!</li>
          <li><i className="th-sel-pojok" /> Tapi pojok {-da} × {-db} = {t.kanan} kotak terbuang dua kali, jadi kembalikan: {t.kiri * 10} + {t.kanan} = <strong>{t.hasil}</strong>.</li>
        </ul>
      ) : (
        <ul className="th-legenda">
          <li><i className="th-sel-inti" /> Persegi 10 × 10 = 100.</li>
          <li><i className="th-sel-pita" /> Dua pita: 10 × {da} dan 10 × {db}. Persegi + pita = ({10 + da + db}) × 10 = {t.kiri * 10}. Itulah langkah "silang"!</li>
          <li><i className="th-sel-pojok" /> Pojok {da} × {db} = {t.kanan}. Total {t.kiri * 10} + {t.kanan} = <strong>{t.hasil}</strong>.</li>
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- ×5
function Kali5({ n0 }: { n0: number }) {
  const [n, setN] = useState(n0);
  const t = kali5(n);
  const langkah: Langkah[] = [
    { judul: 'Kalikan 10 (tambah satu nol)', isi: <>{n} × 10 = <mark>{ribuan(t.kaliSepuluh)}</mark></> },
    {
      judul: 'Bagi dua',
      isi: (
        <>
          {ribuan(t.kaliSepuluh)} ÷ 2 = <span className="lingkar">{ribuan(t.hasil)}</span>
          {n % 2 === 1 && <div className="pudar">{n} ganjil, jadi hasilnya selalu berakhir 5.</div>}
        </>
      ),
    },
  ];
  return (
    <>
      <div className="th-kontrol">
        <Stepper label="n" labelLengkap="bilangan yang dikali 5" nilai={n} ubah={setN} min={1} maks={999} />
        <span className="th-op" aria-hidden>× 5</span>
      </div>
      <DaftarLangkah langkah={langkah} kunci={String(n)} />
      <details className="th-kenapa">
        <summary>Kenapa trik ini benar?</summary>
        <p>
          5 adalah setengah dari 10. Bayangkan {n} lembar uang Rp5.000: nilainya sama dengan {n} lembar Rp10.000 yang dibelah dua.
          Jadi {n} × 5 = ({n} × 10) ÷ 2 = {ribuan(t.hasil)}.
        </p>
      </details>
    </>
  );
}

// ---------------------------------------------------------------- ×9 (jari)
function Kali9({ n0 }: { n0: number }) {
  const [n, setN] = useState(n0);
  const t = kali9Jari(n);
  const langkah: Langkah[] = [
    { judul: `Lipat jari ke-${n}`, isi: <>Hitung dari jari paling kiri. Ketuk jari pada gambar untuk melipatnya.</> },
    { judul: 'Jari di kiri lipatan = puluhan', isi: <>{t.kiri} jari → <mark>{t.kiri}</mark> puluhan</> },
    { judul: 'Jari di kanan lipatan = satuan', isi: <>{t.kanan} jari → <mark>{t.kanan}</mark> satuan</> },
    { judul: 'Baca hasilnya', isi: <>9 × {n} = <span className="lingkar">{t.hasil}</span></> },
  ];
  return (
    <>
      <div className="th-kontrol">
        <span className="th-op" aria-hidden>9 ×</span>
        <Stepper label="n" labelLengkap="bilangan yang dikali 9" nilai={n} ubah={setN} min={1} maks={10} />
      </div>
      <div className="th-tangan" role="group" aria-label="Sepuluh jari, ketuk untuk melipat">
        {Array.from({ length: 10 }, (_, i) => {
          const ke = i + 1;
          const posisi = ke < n ? 'kiri' : ke > n ? 'kanan' : 'lipat';
          return (
            <button
              key={ke}
              className="th-jari"
              data-p={posisi}
              aria-pressed={ke === n}
              aria-label={`Jari ke-${ke}${ke === n ? ', dilipat' : ''}`}
              onClick={() => setN(ke)}
              style={{ marginLeft: ke === 6 ? 22 : undefined }}
            >
              <span aria-hidden>{ke}</span>
            </button>
          );
        })}
      </div>
      <p className="th-baca" aria-hidden>
        <span className="th-kiri">{t.kiri} jari</span> | <span className="th-kanan">{t.kanan} jari</span>
      </p>
      <DaftarLangkah langkah={langkah} kunci={String(n)} />
      <details className="th-kenapa">
        <summary>Kenapa trik ini benar?</summary>
        <p>
          9 × {n} = 10 × {n} − {n} = {10 * n} − {n} = {t.hasil}. Mengurangi {n} dari {n} puluhan sama dengan mengambil 1 puluhan
          (sisa {n - 1} puluhan, itu jari di kiri) lalu menukar 10 dengan 10 − {n} = {10 - n} satuan (jari di kanan).
          Perhatikan juga: {t.kiri} + {t.kanan} = 9, selalu!
        </p>
      </details>
    </>
  );
}

// ---------------------------------------------------------------- ×11
function Kali11({ n0 }: { n0: number }) {
  const [n, setN] = useState(n0);
  const t = kali11(n);
  const langkah: Langkah[] = [
    { judul: 'Renggangkan kedua angkanya', isi: <span className="th-besar">{t.puluhan} <span className="th-celah">_</span> {t.satuan}</span> },
    { judul: 'Jumlahkan kedua angka', isi: <>{t.puluhan} + {t.satuan} = <mark>{t.jumlah}</mark></> },
    t.simpan
      ? {
          judul: 'Jumlahnya dua angka? Simpan 1 ke depan',
          isi: (
            <>
              Tulis <b>{t.tengah}</b> di tengah, lalu tambahkan 1 ke angka depan: {t.puluhan} + 1 = <mark>{t.depan}</mark>
              <div className="pudar">Jangan ditulis {t.tanpaSimpan}, ya!</div>
            </>
          ),
        }
      : { judul: 'Sisipkan di tengah', isi: <span className="th-besar">{t.puluhan} <b className="th-sisip">{t.jumlah}</b> {t.satuan}</span> },
    { judul: 'Hasilnya', isi: <>{n} × 11 = <span className="lingkar">{t.hasil}</span></> },
  ];
  return (
    <>
      <div className="th-kontrol">
        <Stepper label="n" labelLengkap="bilangan dua angka yang dikali 11" nilai={n} ubah={setN} min={10} maks={99} />
        <span className="th-op" aria-hidden>× 11</span>
      </div>
      <DaftarLangkah langkah={langkah} kunci={String(n)} />
      <details className="th-kenapa">
        <summary>Kenapa trik ini benar?</summary>
        <p>11 × {n} = 10 × {n} + {n}. Kalau ditulis bersusun, angka-angkanya bergeser satu tempat sehingga di tengah kedua angka dijumlah:</p>
        <table className="th-susun" aria-label={`${n * 10} ditambah ${n} sama dengan ${t.hasil}`}>
          <tbody>
            <tr><td /><td>{t.puluhan}</td><td>{t.satuan}</td><td className="pudar">0</td></tr>
            <tr><td>+</td><td /><td>{t.puluhan}</td><td>{t.satuan}</td></tr>
            <tr className="th-total"><td /><td>{t.depan}</td><td className="th-tengah">{t.tengah}</td><td>{t.satuan}</td></tr>
          </tbody>
        </table>
        {t.simpan === 1 && <p className="pudar">Kolom tengah {t.puluhan} + {t.satuan} = {t.jumlah}: tulis {t.tengah}, simpan 1 ke kolom kiri.</p>}
      </details>
    </>
  );
}

const CSS = `
.th-kontrol{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-bottom:12px}
.th-op{font:700 30px var(--tulisan)}
.th-langkah{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:10px}
.th-langkah li{display:flex;gap:12px;align-items:flex-start;max-width:none;animation:th-masuk .3s ease-out both}
@keyframes th-masuk{from{opacity:0;transform:translateX(-12px)}}
.th-no{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--tinta);color:var(--kertas);font:700 18px var(--tulisan)}
.th-isi{font-size:20px;margin-top:2px;overflow-wrap:anywhere}
.th-sel{color:var(--pulpen)}
.th-besar{font:700 30px var(--tulisan);letter-spacing:2px}
.th-garis{color:var(--pulpen);margin:0 4px}
.th-celah{color:var(--pudar)}
.th-sisip{color:var(--pulpen)}
.th-kenapa{margin-top:16px;border-top:2px dashed var(--kotak);padding-top:10px}
.th-kenapa summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
.th-gambar{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
.th-gambar svg{flex:0 1 auto;height:auto}
.th-sel-hasil,.th-sel-inti{fill:color-mix(in srgb,var(--bab-cara-hitung) 75%,var(--sel));background:color-mix(in srgb,var(--bab-cara-hitung) 75%,var(--sel))}
.th-sel-pita{fill:color-mix(in srgb,var(--bab-dasar) 70%,var(--sel));background:color-mix(in srgb,var(--bab-dasar) 70%,var(--sel))}
.th-sel-buang{fill:var(--kotak);background:var(--kotak)}
.th-sel-pojok{fill:color-mix(in srgb,var(--pulpen) 55%,var(--sel));background:color-mix(in srgb,var(--pulpen) 55%,var(--sel))}
.th-bingkai{fill:none;stroke:var(--tinta);stroke-width:2;stroke-dasharray:6 4}
.th-legenda{list-style:none;padding:0;margin:0;flex:1 1 220px;display:grid;gap:8px}
.th-legenda i{display:inline-block;width:16px;height:16px;border-radius:3px;border:1px solid var(--tinta);vertical-align:-2px;margin-right:4px}
.th-tangan{display:flex;align-items:flex-end;gap:4px;overflow-x:auto;padding:8px 2px}
.th-jari{flex:none;width:30px;height:96px;min-height:44px;border:2px solid var(--tinta);border-radius:15px 15px 6px 6px;background:color-mix(in srgb,var(--bab-cara-hitung) 45%,var(--sel));cursor:pointer;display:flex;align-items:flex-start;justify-content:center;padding-top:6px;font:700 14px var(--huruf);color:var(--tinta);transition:height .25s}
.th-jari[data-p=kiri]{background:color-mix(in srgb,var(--bab-dasar) 60%,var(--sel))}
.th-jari[data-p=kanan]{background:color-mix(in srgb,var(--bab-faktor) 60%,var(--sel))}
.th-jari[data-p=lipat]{height:44px;background:var(--kotak);border-style:dashed}
.th-jari:nth-child(1),.th-jari:nth-child(10){height:70px}
.th-jari:nth-child(5),.th-jari:nth-child(6){height:60px}
.th-jari[data-p=lipat]:nth-child(n){height:44px}
.th-baca{font:700 20px var(--tulisan);margin:4px 0 12px}
.th-kiri{color:var(--tinta)}
.th-kanan{color:var(--benar)}
.th-susun{font:700 28px var(--tulisan);margin:8px 0}
.th-susun td{width:36px;text-align:center;padding:0 4px}
.th-total td{border-top:2px solid var(--tinta)}
.th-tengah{color:var(--pulpen)}
`;
