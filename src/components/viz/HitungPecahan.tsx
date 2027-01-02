import { useState, type ReactNode } from 'react';
import Stepper from '../ui/Stepper.tsx';
import { fpb, kpk } from '~/lib/matematika.ts';
import { hitungMentah, keCampuran, teksCampuran, teksPecahan, type Operasi } from '~/lib/pecahan.ts';
import { Batang, CSS_PECAHAN, Panah, TulisPecahan } from './BatangPecahan.tsx';

interface Props {
  op?: Operasi;
  a?: number;
  b?: number;
  c?: number;
  d?: number;
  /** Tampilkan tombol untuk berganti operasi. */
  pilihOp?: boolean;
  /** Tampilkan semua langkah sejak awal (tanpa menekan ▶). */
  semua?: boolean;
}

const W1 = 'var(--stabilo)';
const W2 = 'var(--bab-desimal-persen)';
const W3 = 'var(--bab-dasar)';
const NAMA_OP: Record<Operasi, string> = { '+': 'tambah', '−': 'kurang', '×': 'kali', '÷': 'bagi' };

interface Langkah {
  judul: string;
  isi: ReactNode;
}

/** Operasi + − × ÷ pecahan, langkah demi langkah dengan gambar. */
export default function HitungPecahan({ op: op0 = '+', a: a0 = 1, b: b0 = 2, c: c0 = 1, d: d0 = 3, pilihOp = true, semua = false }: Props) {
  const [op, setOp] = useState<Operasi>(op0);
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const [c, setC] = useState(c0);
  const [d, setD] = useState(d0);
  const [keAsli, setKe] = useState(semua ? 99 : 0);

  const maksAtas = (q: number) => Math.max(2 * q, 6);
  const reset = (f: () => void) => {
    f();
    setKe(0);
  };

  const negatif = op === '−' && a * d < c * b;
  const nolBagi = op === '÷' && c === 0;
  const mentah = negatif || nolBagi ? null : hitungMentah(op, a, b, c, d);
  const langkah = susunLangkah(op, a, b, c, d, mentah);
  const terakhir = langkah.length - 1;
  const ke = Math.min(keAsli, terakhir);
  const hasilTeks = mentah ? teksCampuran(mentah.a / (fpb(mentah.a, mentah.b) || 1), mentah.b / (fpb(mentah.a, mentah.b) || 1)) : '';

  return (
    <div className="panel-viz">
      <span className="label-viz">Coba sendiri</span>
      <style>{CSS_PECAHAN + CSS}</style>
      {pilihOp && (
        <div className="hp-op" role="group" aria-label="Pilih operasi">
          {(['+', '−', '×', '÷'] as Operasi[]).map((o) => (
            <button key={o} className="btn" aria-pressed={op === o} aria-label={NAMA_OP[o]} onClick={() => reset(() => setOp(o))}>
              {o}
            </button>
          ))}
        </div>
      )}
      <div className="hp-kontrol">
        <div className="hp-grup" style={{ ['--w' as string]: W1 }}>
          <Stepper label="atas" labelLengkap="pembilang pecahan pertama" nilai={a} ubah={(x) => reset(() => setA(x))} min={0} maks={maksAtas(b)} />
          <Stepper label="bawah" labelLengkap="penyebut pecahan pertama" nilai={b} ubah={(x) => reset(() => { setB(x); setA((v) => Math.min(v, maksAtas(x))); })} min={1} maks={12} />
        </div>
        <div className="hp-grup" style={{ ['--w' as string]: W2 }}>
          <Stepper label="atas" labelLengkap="pembilang pecahan kedua" nilai={c} ubah={(x) => reset(() => setC(x))} min={op === '÷' ? 1 : 0} maks={maksAtas(d)} />
          <Stepper label="bawah" labelLengkap="penyebut pecahan kedua" nilai={d} ubah={(x) => reset(() => { setD(x); setC((v) => Math.min(v, maksAtas(x))); })} min={1} maks={12} />
        </div>
      </div>

      <p className="hp-soal" aria-live="polite">
        <TulisPecahan a={a} b={b} warna={W1} besar />
        <span className="hp-tanda">{op}</span>
        <TulisPecahan a={c} b={d} warna={W2} besar />
        <span className="hp-tanda">=</span>
        {ke >= terakhir && mentah ? <strong className="hp-hasil">{hasilTeks}</strong> : <span className="hp-tanda pudar">?</span>}
      </p>

      {negatif ? (
        <p className="salah">Hasilnya akan kurang dari nol, karena {a}/{b} lebih kecil dari {c}/{d}. Bilangan negatif belum kita bahas di sini, jadi coba tukar angkanya.</p>
      ) : nolBagi ? (
        <p className="salah">Tidak bisa membagi dengan 0. Ubah pembilang kedua.</p>
      ) : (
        <>
          <ol className="hp-langkah">
            {langkah.slice(0, ke + 1).map((l, i) => (
              <li key={`${op}-${i}`}>
                <h4>{l.judul}</h4>
                {l.isi}
              </li>
            ))}
          </ol>
          <div className="hp-aksi">
            {ke < terakhir && <button className="btn utama" onClick={() => setKe(ke + 1)}>▶ Langkah berikutnya</button>}
            {ke < terakhir && <button className="btn" onClick={() => setKe(terakhir)}>Tampilkan semua</button>}
            {ke > 0 && <button className="btn kecil" onClick={() => setKe(0)}>↺ Mulai lagi</button>}
          </div>
        </>
      )}
    </div>
  );
}

/** Langkah terakhir yang sama untuk semua operasi: sederhanakan memakai FPB. */
function langkahSederhana(n: number, m: number): Langkah {
  const g = fpb(n, m) || 1;
  const s = { a: n / g, b: m / g };
  const camp = keCampuran(s.a, s.b);
  return {
    judul: 'Sederhanakan dengan FPB',
    isi: (
      <>
        <p className="hp-baris">
          {g > 1 ? (
            <>
              <TulisPecahan a={n} b={m} />
              <Panah teks={`÷${g}`} />
              <TulisPecahan a={s.a} b={s.b} warna={W1} />
            </>
          ) : (
            <TulisPecahan a={n} b={m} warna={W1} />
          )}
          {camp.bulat > 0 && camp.sisa > 0 && <span className="hp-tanda">= {teksCampuran(s.a, s.b)}</span>}
          {s.b === 1 && <span className="hp-tanda">= {s.a}</span>}
        </p>
        <p>
          {n === 0 ? (
            'Hasilnya nol.'
          ) : g > 1 ? (
            <>
              <a href="/unit/fpb/">FPB</a>({n}, {m}) = <span className="lingkar">{g}</span>. Bagi atas dan bawah dengan {g} sekali jalan, langsung paling sederhana.
            </>
          ) : (
            <>
              <a href="/unit/fpb/">FPB</a>({n}, {m}) = 1, jadi {teksPecahan(n, m)} sudah paling sederhana.
            </>
          )}
          {camp.bulat > 0 && camp.sisa > 0 && <> Lebih dari satu utuh, jadi boleh ditulis sebagai pecahan campuran {teksCampuran(s.a, s.b)}.</>}
        </p>
      </>
    ),
  };
}

function susunLangkah(op: Operasi, a: number, b: number, c: number, d: number, mentah: { a: number; b: number } | null): Langkah[] {
  if (!mentah) return [];
  if (op === '+' || op === '−') {
    const L = kpk(b, d);
    const [m1, m2] = [L / b, L / d];
    const [A, C] = [a * m1, c * m2];
    const utuh = Math.max(1, Math.ceil(a / b), Math.ceil(c / d), Math.ceil((A + (op === '+' ? C : 0)) / L));
    return [
      {
        judul: 'Lihat potongannya',
        isi: (
          <>
            <div className="hp-gambar">
              <Batang a={a} b={b} utuh={utuh} warna={W1} />
              <Batang a={c} b={d} utuh={utuh} warna={W2} />
            </div>
            <p>
              {b === d
                ? `Penyebutnya sudah sama (${b}), potongannya sama besar.`
                : `Potongan per ${b} dan per ${d} tidak sama besar. Menjumlah atau mengurang potongan beda ukuran itu seperti menjumlah apel dan semangka. Jangan langsung ${op === '+' ? 'menjumlahkan' : 'mengurangkan'} atas dengan atas, bawah dengan bawah!`}
            </p>
          </>
        ),
      },
      {
        judul: 'Samakan penyebut dengan KPK',
        isi: (
          <>
            <p className="hp-baris">
              <TulisPecahan a={a} b={b} warna={W1} />
              <Panah teks={`×${m1}`} />
              <TulisPecahan a={A} b={L} warna={W1} />
              <span className="hp-jeda" />
              <TulisPecahan a={c} b={d} warna={W2} />
              <Panah teks={`×${m2}`} />
              <TulisPecahan a={C} b={L} warna={W2} />
            </p>
            <div className="hp-gambar">
              <Batang a={A} b={L} utuh={utuh} tebalTiap={m1} warna={W1} />
              <Batang a={C} b={L} utuh={utuh} tebalTiap={m2} warna={W2} />
            </div>
            <p>
              <a href="/unit/kpk/">KPK</a>({b}, {d}) = <mark>{L}</mark>. Sekarang semua potongan berukuran 1/{L}.
            </p>
          </>
        ),
      },
      op === '+'
        ? {
            judul: 'Gabungkan potongannya',
            isi: (
              <>
                <div className="hp-gambar">
                  <Batang a={A} a2={C} b={L} utuh={utuh} warna={W1} warna2={W2} />
                </div>
                <p>
                  {A}/{L} + {C}/{L} = <strong>{A + C}/{L}</strong>. Yang dijumlah hanya <em>banyak potongan</em> ({A} + {C} = {A + C}). Ukuran potongan tetap 1/{L}, jadi penyebutnya tetap {L}.
                </p>
              </>
            ),
          }
        : {
            judul: 'Ambil potongannya',
            isi: (
              <>
                <div className="hp-gambar">
                  <Batang a={A} coret={C} b={L} utuh={utuh} warna={W1} />
                </div>
                <p>
                  Dari {A} potong, {C} potong diambil (dicoret merah): {A}/{L} − {C}/{L} = <strong>{A - C}/{L}</strong>. Penyebutnya tetap {L}, karena ukuran potongannya tidak berubah.
                </p>
              </>
            ),
          },
      langkahSederhana(mentah.a, mentah.b),
    ];
  }

  if (op === '×') {
    return [
      {
        judul: `Artinya: ${a}/${b} dari ${c}/${d}`,
        isi: (
          <>
            <ModelLuas a={a} b={b} c={c} d={d} tahap={1} />
            <p>Mulai dari {c}/{d}: persegi dibagi {d} kolom, {c} kolom diwarnai.</p>
          </>
        ),
      },
      {
        judul: `Ambil ${a}/${b} bagiannya`,
        isi: (
          <>
            <ModelLuas a={a} b={b} c={c} d={d} tahap={2} />
            <p>
              Sekarang potong mendatar jadi {b} baris dan warnai {a} baris. Kotak yang kena <strong>dua warna</strong> adalah {a}/{b} dari {c}/{d}.
            </p>
          </>
        ),
      },
      {
        judul: 'Hitung kotak kecilnya',
        isi: (
          <>
            <p className="hp-baris">
              <TulisPecahan a={a} b={b} warna={W1} />
              <span className="hp-tanda">×</span>
              <TulisPecahan a={c} b={d} warna={W2} />
              <span className="hp-tanda">=</span>
              <TulisPecahan a={`${a} × ${c}`} b={`${b} × ${d}`} />
              <span className="hp-tanda">=</span>
              <TulisPecahan a={mentah.a} b={mentah.b} />
            </p>
            <p>
              Kotak dua warna: {a} × {c} = {a * c}. Satu persegi utuh berisi {b} × {d} = {b * d} kotak kecil. Itulah sebabnya: <strong>atas kali atas, bawah kali bawah</strong>.
              {a < b && c > 0 && <> Perhatikan: hasilnya <em>lebih kecil</em> dari {c}/{d}, karena kita hanya mengambil sebagian darinya. Kali dengan pecahan kurang dari 1 justru memperkecil!</>}
            </p>
          </>
        ),
      },
      langkahSederhana(mentah.a, mentah.b),
    ];
  }

  // ÷
  return [
    {
      judul: `Artinya: ada berapa ${c}/${d} di dalam ${a}/${b}?`,
      isi: (
        <>
          <MuatPotongan a={a} b={b} c={c} d={d} tahap={1} />
          <p>
            Bayangkan {a}/{b} liter es teh dituang ke gelas yang masing-masing berisi {c}/{d} liter. Berapa gelas yang terisi?
          </p>
        </>
      ),
    },
    {
      judul: `Tata potongan ${c}/${d} di sepanjang ${a}/${b}`,
      isi: (
        <>
          <MuatPotongan a={a} b={b} c={c} d={d} tahap={2} />
          <p>
            {(() => {
              const pas = Math.floor((a * d) / (b * c));
              const sisa = (a * d) % (b * c);
              return sisa === 0
                ? `Pas ${pas} potong.`
                : `Muat ${pas} potong penuh, ditambah ${teksPecahan(sisa / fpb(sisa, b * c), (b * c) / fpb(sisa, b * c))} dari satu potong lagi.`;
            })()}
            {c < d && a > 0 && <> Hasilnya <em>lebih besar</em> dari {a}/{b}: membagi dengan potongan kecil menghasilkan banyak potongan. Bagi dengan pecahan kurang dari 1 justru memperbesar!</>}
          </p>
        </>
      ),
    },
    {
      judul: 'Cara cepat: balik lalu kali',
      isi: (
        <>
          <p className="hp-baris">
            <TulisPecahan a={a} b={b} warna={W1} />
            <span className="hp-tanda">÷</span>
            <TulisPecahan a={c} b={d} warna={W2} />
            <span className="hp-tanda">=</span>
            <TulisPecahan a={a} b={b} warna={W1} />
            <span className="hp-tanda">×</span>
            <span className="lingkar hp-balik">
              <TulisPecahan a={d} b={c} />
            </span>
            <span className="hp-tanda">=</span>
            <TulisPecahan a={mentah.a} b={mentah.b} />
          </p>
          <p>
            Pecahan pembagi dibalik ({c}/{d} jadi {d}/{c}), lalu dikali. Kenapa? Satu utuh memuat {d}/{c} potong {c}/{d}, jadi {a}/{b} utuh memuat {a}/{b} × {d}/{c} potong.
          </p>
        </>
      ),
    },
    langkahSederhana(mentah.a, mentah.b),
  ];
}

/** Model luas perkalian: kolom = c/d, baris = a/b, irisan = hasil. */
function ModelLuas({ a, b, c, d, tahap }: { a: number; b: number; c: number; d: number; tahap: 1 | 2 }) {
  const U = 180;
  const nx = Math.max(1, Math.ceil(c / d));
  const ny = Math.max(1, Math.ceil(a / b));
  const [cw, rh] = [U / d, U / b];
  const W = nx * U;
  const H = ny * U;
  return (
    <div className="hp-luas">
      <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} style={{ maxWidth: Math.min(360, 180 * nx) }} aria-hidden>
        <rect x={0} y={0} width={c * cw} height={H} className="hp-kolom" />
        {tahap === 2 && <rect x={0} y={0} width={W} height={a * rh} className="hp-barisw" />}
        {tahap === 2 && <rect x={0} y={0} width={c * cw} height={a * rh} className="hp-irisan" />}
        {Array.from({ length: nx * d + 1 }, (_, j) => (
          <line key={`v${j}`} x1={j * cw} x2={j * cw} y1={0} y2={H} className={j % d === 0 ? 'hp-tebal' : 'hp-tipis'} />
        ))}
        {tahap === 2 &&
          Array.from({ length: ny * b + 1 }, (_, i) => <line key={`h${i}`} x1={0} x2={W} y1={i * rh} y2={i * rh} className={i % b === 0 ? 'hp-tebal' : 'hp-tipis'} />)}
        {Array.from({ length: ny + 1 }, (_, i) => <line key={`H${i}`} x1={0} x2={W} y1={i * U} y2={i * U} className="hp-tebal" />)}
      </svg>
      <span className="sr-only">
        {tahap === 1
          ? `Persegi dibagi ${d} kolom per utuh, ${c} kolom diwarnai.`
          : `Persegi dibagi ${d} kolom dan ${b} baris per utuh. ${a * c} kotak kecil kena dua warna, dari ${b * d} kotak dalam satu utuh.`}
      </span>
    </div>
  );
}

/** Potongan c/d ditata di sepanjang a/b untuk pembagian. */
function MuatPotongan({ a, b, c, d, tahap }: { a: number; b: number; c: number; d: number; tahap: 1 | 2 }) {
  const total = a / b;
  const potong = c / d;
  const n = Math.max(1, Math.ceil(Math.max(total, potong)));
  const W = 600;
  const x = (v: number) => (v / n) * W;
  const banyak = Math.ceil((a * d) / (b * c) - 1e-9);
  const terlalu = banyak > 40;
  return (
    <div className="hp-muat">
      <svg viewBox={`-4 -30 ${W + 8} 144`} aria-hidden>
        <rect x={0} y={0} width={x(total)} height={44} className="hp-isi1" />
        {Array.from({ length: n * b + 1 }, (_, i) => (
          <line key={i} x1={x(i / b)} x2={x(i / b)} y1={0} y2={44} className={i % b === 0 ? 'hp-tebal' : 'hp-tipis'} />
        ))}
        <rect x={0} y={0} width={W} height={44} className="hp-bingkai" />
        {tahap === 1 && <rect x={0} y={62} width={x(potong)} height={44} className="hp-isi2" />}
        {tahap === 1 && <text x={x(potong) / 2} y={92} textAnchor="middle" className="hp-angka">{c}/{d}</text>}
        {tahap === 2 &&
          !terlalu &&
          Array.from({ length: banyak }, (_, k) => {
            const x0 = x(k * potong);
            const lebar = x(potong);
            const isi = Math.min(lebar, x(total) - x0);
            return (
              <g key={k}>
                <rect x={x0} y={62} width={lebar} height={44} className="hp-garis-potong" />
                <rect x={x0} y={62} width={Math.max(0, isi)} height={44} className={k % 2 ? 'hp-isi2' : 'hp-isi3'} />
                {lebar > 22 && <text x={x0 + lebar / 2} y={92} textAnchor="middle" className="hp-angka">{k + 1}</text>}
              </g>
            );
          })}
        {Array.from({ length: n + 1 }, (_, i) => (
          <text key={`t${i}`} x={x(i)} y={-8} textAnchor="middle" className="hp-angka kecil">{i}</text>
        ))}
      </svg>
      {tahap === 2 && terlalu && <p className="pudar">Potongannya terlalu banyak untuk digambar ({banyak} potong). Pakai cara cepat di langkah berikutnya.</p>}
    </div>
  );
}

const CSS = `
.hp-op{display:flex;gap:8px;margin-bottom:12px}
.hp-op .btn{width:52px;font-size:24px}
.hp-kontrol{display:flex;flex-wrap:wrap;gap:12px 20px;margin-bottom:12px}
.hp-grup{display:flex;flex-wrap:wrap;gap:8px 16px;padding:6px 10px;border-left:8px solid var(--w);border-radius:6px}
.hp-soal{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 12px}
.hp-tanda{font:700 28px var(--tulisan);margin:0 4px}
.hp-hasil{font:700 32px var(--tulisan);background:linear-gradient(100deg,transparent 2%,var(--stabilo) 4% 96%,transparent 98%);color:#1f3c88;padding:0 .3em}
.hp-langkah{margin:0;padding-left:28px}
.hp-langkah li{margin:0 0 16px;padding:10px 0 0;border-top:2px dashed var(--kotak)}
.hp-langkah li::marker{font:700 22px var(--tulisan);color:var(--pulpen)}
.hp-langkah h4{margin:0 0 8px;font:700 21px var(--tulisan)}
.hp-langkah p{margin:8px 0}
.hp-baris{display:flex;flex-wrap:wrap;align-items:center;gap:2px}
.hp-jeda{width:24px}
.hp-balik{display:inline-flex;padding:2px}
.hp-gambar{display:grid;gap:8px;overflow-x:auto}
.hp-aksi{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.hp-luas svg{display:block;width:100%;height:auto}
.hp-kolom{fill:var(--bab-desimal-persen);opacity:.75}
.hp-barisw{fill:var(--bab-dasar);opacity:.6}
.hp-irisan{fill:var(--stabilo);stroke:var(--pulpen);stroke-width:4}
.hp-tebal{stroke:var(--tinta);stroke-width:3}
.hp-tipis{stroke:var(--tinta);stroke-width:1;stroke-dasharray:4 3}
.hp-muat{overflow-x:auto}
.hp-muat svg{display:block;width:100%;min-width:420px;height:auto}
.hp-isi1{fill:var(--stabilo)}
.hp-isi2{fill:var(--bab-desimal-persen)}
.hp-isi3{fill:var(--bab-dasar)}
.hp-bingkai,.hp-garis-potong{fill:none;stroke:var(--tinta);stroke-width:2.5}
.hp-garis-potong{stroke-dasharray:6 4}
.hp-angka{font:700 22px var(--tulisan);fill:var(--tinta)}
.hp-angka.kecil{fill:var(--tinta);font-size:18px}
`;
