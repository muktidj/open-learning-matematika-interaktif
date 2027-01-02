import { acakBulat, adalahPrima, bacaBilangan, faktorisasiPrima, fpb, kpk, pilihAcak } from '../matematika.ts';
import {
  bacaCampuran,
  bacaPecahanBiasa,
  bandingkan,
  hitung,
  hitungMentah,
  TANDA,
  teksCampuran,
  teksDesimalTepat,
  teksPecahan,
} from '../pecahan.ts';
import {
  hitung as hitungBanyakCara,
  soalBiasaKeCampuran,
  soalCampuranKeBiasa,
  soalDari,
  soalHitungCampuran,
} from '../arena/pecahan.ts';
import { cocokNilai, cocokPecahanSederhana, cocokTeks, kocok, type Cara, type Pembangkit } from './jenis.ts';

const FORMAT = 'contoh: 3/4';
const FORMAT_CAMPURAN = 'contoh: 1 1/2';
const EPS = 1e-9;

/** true bila masukan bernilai sama dengan p/q. */
const samaDengan = (m: string, p: number, q: number) => {
  const x = bacaBilangan(m);
  return x !== null && Math.abs(x - p / q) < EPS;
};

/** Pembilang dari masukan "x" atau "x/L" (kotak dengan penyebut tetap L). null bila bentuk lain. */
function bacaPembilang(m: string, L: number): number | null {
  const t = m.trim();
  if (/^\d+$/.test(t)) return Number(t);
  const x = bacaPecahanBiasa(t);
  return x && x.b === L ? x.a : null;
}

/** Langkah baku + − × ÷ dua pecahan biasa (dipakai beberapa pembangkit). */
function langkahHitung(op: '+' | '−' | '×' | '÷', a: number, b: number, c: number, d: number): string[] {
  const m = hitungMentah(op, a, b, c, d);
  const h = hitung(op, a, b, c, d);
  const g = fpb(m.a, m.b);
  const L: string[] = [];
  if (op === '+' || op === '−') {
    if (b === d) L.push(`Penyebutnya sudah sama (${b}), langsung ${op === '+' ? 'tambah' : 'kurangi'} pembilangnya: ${a} ${op} ${c} = ${m.a}, jadi ${m.a}/${m.b}.`);
    else {
      L.push(`Samakan penyebut: KPK(${b}, ${d}) = ${m.b}.`);
      const ubah = [b !== m.b ? `${a}/${b} = ${(a * m.b) / b}/${m.b}` : '', d !== m.b ? `${c}/${d} = ${(c * m.b) / d}/${m.b}` : ''].filter(Boolean);
      L.push(`Ubah ke penyebut ${m.b}: ${ubah.join(' dan ')}.`);
      L.push(`${op === '+' ? 'Tambah' : 'Kurangi'} pembilangnya: ${(a * m.b) / b} ${op} ${(c * m.b) / d} = ${m.a}, jadi ${m.a}/${m.b}.`);
    }
  } else if (op === '×') {
    L.push(`Atas × atas: ${a} × ${c} = ${a * c}. Bawah × bawah: ${b} × ${d} = ${b * d}.`);
    L.push(`Hasilnya ${m.a}/${m.b}.`);
  } else {
    L.push(`Membagi = mengali dengan kebalikan pembagi: ${c}/${d} dibalik jadi ${d}/${c}.`);
    L.push(`${a}/${b} × ${d}/${c} = ${a * d}/${b * c}.`);
  }
  if (g > 1) L.push(`Sederhanakan, bagi atas dan bawah dengan FPB ${g}: ${teksPecahan(h.a, h.b)}.`);
  if (h.a > h.b && h.b > 1) L.push(`Sebagai pecahan campuran: ${h.a} ÷ ${h.b} = ${Math.floor(h.a / h.b)} sisa ${h.a % h.b}, jadi ${teksCampuran(h.a, h.b)}.`);
  return L;
}

const OP_ARENA = { '+': '+', '−': '-', '×': '*', '÷': '/' } as const;
const JUDUL_CARA_1 = { '+': 'Samakan penyebut (KPK)', '−': 'Samakan penyebut (KPK)', '×': 'Atas × atas, bawah × bawah', '÷': 'Kali kebalikan' } as const;

/**
 * 2–3 cara untuk a/b (op) c/d. Cara 1 = langkah baku unit (`langkahHitung`), diawali `awal` bila ada;
 * cara lain diambil dari Arena (kali silang, bayangkan potongan, coret dulu, arti "dari", samakan penyebut lalu bagi).
 */
function caraHitung(op: '+' | '−' | '×' | '÷', a: number, b: number, c: number, d: number, awal: string[] = []): Cara[] {
  const judul1 = (op === '+' || op === '−') && b === d ? 'Penyebut sudah sama' : JUDUL_CARA_1[op];
  const cara: Cara[] = [{ judul: judul1, langkah: [...awal, ...langkahHitung(op, a, b, c, d)] }];
  for (const c2 of hitungBanyakCara(a, b, OP_ARENA[op], c, d).cara.slice(1)) if (c2.judul !== judul1) cara.push(c2);
  if (op === '÷' && cara.length < 3) {
    const h = hitung('÷', a, b, c, d);
    const [x, y] = [h.a * c, h.b * d];
    const g = fpb(x, y);
    const ga = fpb(a, b);
    cara.push({
      judul: 'Cek dengan perkalian',
      langkah: [
        `Kalau ${a}/${b} ÷ ${c}/${d} = ${teksPecahan(h.a, h.b)}, maka ${teksPecahan(h.a, h.b)} × ${c}/${d} harus kembali ke ${a}/${b}.`,
        `${teksPecahan(h.a, h.b)} × ${c}/${d} = ${x}/${y}${g > 1 ? ` = ${teksPecahan(x / g, y / g)}` : ''}.`,
        `Sama dengan ${a}/${b}${ga > 1 ? ` (karena ${a}/${b} = ${teksPecahan(a / ga, b / ga)})` : ''}, jadi hasil ${teksPecahan(h.a, h.b)} benar ✓.`,
      ],
    });
  }
  return cara.slice(0, 3);
}

/** Tambahkan kalimat jawaban "Jadi, …" di akhir setiap cara (soal cerita). */
const denganJadi = (cara: Cara[], kalimat: string): Cara[] => cara.map((c) => ({ judul: c.judul, langkah: [...c.langkah, kalimat] }));

/** "2 × 2 × 3" (atau "7" bila prima). */
const tulisFaktor = (n: number) => faktorisasiPrima(n).join(' × ');

/** Irisan dua daftar faktor prima (dengan pengulangan). */
function faktorSama(x: number[], y: number[]): number[] {
  const sisa = [...y];
  const sama: number[] = [];
  for (const f of x) {
    const i = sisa.indexOf(f);
    if (i >= 0) {
      sama.push(f);
      sisa.splice(i, 1);
    }
  }
  return sama;
}

/** Langkah menyederhanakan p/q lewat faktor prima (p, q ≥ 2). */
function langkahFaktorPrima(p: number, q: number): string[] {
  const sama = faktorSama(faktorisasiPrima(p), faktorisasiPrima(q));
  const g = fpb(p, q);
  return [
    `Pecah jadi faktor prima: ${p} = ${tulisFaktor(p)} dan ${q} = ${tulisFaktor(q)}.`,
    `Faktor yang ada di atas dan di bawah: ${sama.join(' × ')}${sama.length > 1 ? ` = ${g}` : ''}. Coret dari keduanya.`,
    `Yang tersisa: atas ${p / g}, bawah ${q / g}. Jadi ${p}/${q} = ${teksPecahan(p / g, q / g)}.`,
  ];
}

/** Langkah menyederhanakan p/q sedikit demi sedikit, dibagi faktor prima bersama terkecil berulang kali. */
function langkahBertahap(p: number, q: number): string[] {
  const L: string[] = [];
  let [x, y] = [p, q];
  while (fpb(x, y) > 1) {
    const f = faktorisasiPrima(fpb(x, y))[0];
    L.push(`${x} dan ${y} sama-sama habis dibagi ${f}: ${x}/${y} = ${x / f}/${y / f}.`);
    [x, y] = [x / f, y / f];
  }
  L.push(`${x} dan ${y} tidak bisa dibagi bilangan yang sama lagi (selain 1). Jadi ${p}/${q} = ${teksPecahan(x, y)}.`);
  return L;
}

/** 3 cara membandingkan a/b dan c/d: samakan penyebut (cara unit), kali silang, desimal. */
function caraBanding(a: number, b: number, c: number, d: number): Cara[] {
  const t = TANDA[bandingkan(a, b, c, d)];
  const L = kpk(b, d);
  const [x, y] = [(a * L) / b, (c * L) / d];
  const desimal = (p: number, q: number) => teksDesimalTepat(p, q).replace('…', '');
  return [
    {
      judul: 'Samakan penyebut (KPK)',
      langkah: [`KPK(${b}, ${d}) = ${L}.`, `${a}/${b} = ${x}/${L} dan ${c}/${d} = ${y}/${L}.`, `Penyebut sudah sama, bandingkan pembilangnya: ${x} ${t} ${y}. Jadi ${a}/${b} ${t} ${c}/${d}.`],
    },
    {
      judul: 'Kali silang',
      langkah: [`Pembilang kiri × penyebut kanan: ${a} × ${d} = ${a * d}.`, `Pembilang kanan × penyebut kiri: ${c} × ${b} = ${c * b}.`, `${a * d} ${t} ${c * b}, jadi ${a}/${b} ${t} ${c}/${d}.`],
    },
    {
      judul: 'Lewat desimal',
      langkah: [
        `${a}/${b} = ${a} ÷ ${b} = ${teksDesimalTepat(a, b)} dan ${c}/${d} = ${c} ÷ ${d} = ${teksDesimalTepat(c, d)}.`,
        `Bandingkan angka di belakang koma dari kiri: ${desimal(a, b)} ${t} ${desimal(c, d)}, jadi ${a}/${b} ${t} ${c}/${d}.`,
      ],
    },
  ];
}

/** Umpan balik untuk salah ubah campuran w a/b → pecahan biasa. `x` = pecahan yang ditulis siswa. */
function diagnosisCampuranKeBiasa(w: number, a: number, b: number, x: { a: number; b: number }): string | null {
  if (x.b !== b) return null;
  const benar = w * b + a;
  if (x.a === benar) return null;
  if (x.a === w + a) return `Bilangan bulat tidak langsung ditambah ke pembilang. ${w} utuh = ${w} × ${b} = ${w * b} potong.`;
  if (x.a === w * a) return `Bukan ${w} × ${a}. Hitung dulu potongan dari ${w} utuh: ${w} × ${b} = ${w * b}, lalu tambah ${a}.`;
  if (x.a === Number(`${w}${a}`)) return `Angka ${w} dan ${a} tidak ditempel jadi ${w}${a}. Hitung ${w} × ${b} + ${a}.`;
  if (x.a === w * b) return `Hampir! ${w} × ${b} = ${w * b} sudah benar, tinggal tambah pembilangnya (${a}).`;
  return null;
}

/** Bilangan bulat acak dari daftar pengali soal "pecahan dari N": 2–12, lalu kelipatan 5 dan 10. */
const PENGALI_DARI = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25, 30] as const;

/** Umpan balik miskonsepsi "a/b dari N". */
function diagnosisDari(a: number, b: number, N: number, m: string): string | null {
  const x = bacaBilangan(m.replace(/^rp\s*/i, '').replace(/\.(?=\d{3}(\D|$))/g, ''));
  if (x === null) return null;
  const benar = (a * N) / b;
  const sama = (y: number) => Math.abs(x - y) < EPS && Math.abs(y - benar) > EPS;
  if (sama(N / b)) return `Itu baru SATU bagian (1/${b} dari ${N}). Kita butuh ${a} bagian: kalikan lagi dengan ${a}.`;
  if (sama(N / a)) return `Kamu membagi dengan pembilang (${a}). Yang membagi adalah penyebut (bawah), yaitu ${b}: ${N} ÷ ${b}, lalu kali ${a}.`;
  if (sama(N * a)) return `Lupa dibagi penyebut. ${N} harus dibagi dulu jadi ${b} kelompok sama besar, baru diambil ${a} kelompok.`;
  if (sama((N * b) / a)) return `Pembilang dan penyebut tertukar. Bagi dengan penyebut ${b}, lalu kali dengan pembilang ${a}.`;
  return null;
}

/** Baca jawaban bilangan bulat yang boleh ditulis "Rp360.000" atau "360.000". */
const cocokBulatRupiah = (target: number) => (m: string) => {
  const t = m.trim().replace(/^rp\s*/i, '').replace(/\.(?=\d{3}(\D|$))/g, '');
  return /^\d+$/.test(t) && Number(t) === target;
};

/** Pecahan berpenyebut ini punya bentuk persen bulat per 1/b. */
const PERSEN: Record<number, number> = { 2: 50, 4: 25, 5: 20, 10: 10 };

const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');

/** Satu pecahan campuran acak w a/b. */
function acakCampuran(acak: () => number, maksW: number, maksB: number) {
  const b = acakBulat(acak, 2, maksB);
  let a = acakBulat(acak, 1, b - 1);
  while (fpb(a, b) !== 1) a = acakBulat(acak, 1, b - 1);
  return { w: acakBulat(acak, 1, maksW), a, b };
}

/** true bila masukan bernilai p/q DAN ditulis paling sederhana (biasa "a/b", campuran "w a/b", atau bulat "w"). */
function sederhanaDanSama(m: string, p: number, q: number): boolean {
  if (!samaDengan(m, p, q)) return false;
  const t = m.trim().replace(/\s+/g, ' ');
  if (/^\d+$/.test(t)) return true;
  const c = bacaCampuran(t);
  if (c) return fpb(c.a, c.b) === 1;
  const x = bacaPecahanBiasa(t);
  return x !== null && x.b > 1 && fpb(x.a, x.b) === 1;
}

/** Pecahan biasa acak a/b dengan 0 < a < b. */
function acakPecahan(acak: () => number, minB = 2, maksB = 9): { a: number; b: number } {
  const b = acakBulat(acak, minB, maksB);
  return { a: acakBulat(acak, 1, b - 1), b };
}

/** Pembangkit soal bab "pecahan". Kunci = nama yang dipakai di <Latihan jenis="..." />. */
export const soal: Record<string, Pembangkit> = {
  /* ---------------- makna-pecahan ---------------- */
  'makna-pecahan-bagian': (acak) => {
    const [benda, kerja] = pilihAcak(acak, [
      ['martabak', 'Kamu makan'],
      ['pizza', 'Adik makan'],
      ['cokelat batangan', 'Kamu bagikan'],
      ['kue lapis', 'Ibu bungkus'],
    ] as const);
    const b = acakBulat(acak, 3, 10);
    const a = acakBulat(acak, 1, b - 1);
    const g = fpb(a, b);
    const jadi = `Jadi, ${a} potong itu = ${a}/${b} bagian ${benda}${g > 1 ? ` (senilai dengan ${a / g}/${b / g})` : ''}.`;
    return {
      tanya: `Satu ${benda} dipotong ${b} sama besar. ${kerja} ${a} potong. Berapa bagian ${benda} itu?`,
      jawab: `${a}/${b}`,
      cocok: cocokNilai(a / b),
      petunjuk: (m) => (samaDengan(m, b, a) ? `Terbalik: penyebut (bawah) adalah banyak potongan seluruhnya, yaitu ${b}.` : null),
      penjelasan: `Penyebut = banyak potongan sama besar (${b}). Pembilang = potongan yang diambil (${a}). Jadi ${a}/${b}.`,
      format: FORMAT,
      masukan: 'pecahan',
      pahami: { diketahui: [`Satu ${benda} dipotong ${b} sama besar.`, `${kerja} ${a} potong.`], ditanya: `Berapa bagian ${benda} yang ${a} potong itu?` },
      cara: denganJadi(
        [
          { judul: 'Penyebut dan pembilang', langkah: [`Seluruh ${benda} dipotong ${b} sama besar, jadi penyebutnya (bawah) ${b}.`, `Yang diambil ${a} potong, jadi pembilangnya (atas) ${a}.`] },
          { judul: 'Satu potong dulu', langkah: [`Satu potong = 1/${b} ${benda}.`, `${a} potong = ${a} × 1/${b} = ${a}/${b}.`] },
          {
            judul: 'Cek dengan sisanya',
            langkah: [`Potongan yang tidak diambil: ${b} − ${a} = ${b - a}, yaitu ${b - a}/${b}.`, `${a}/${b} + ${b - a}/${b} = ${b}/${b} = 1 ${benda} utuh ✓ (yang diambil dan yang tersisa pas satu ${benda}).`],
          },
        ],
        jadi,
      ),
    };
  },
  'makna-pecahan-sisa': (acak) => {
    const b = pilihAcak(acak, [4, 6, 8, 10, 12] as const);
    const a = acakBulat(acak, 1, b - 1);
    return {
      tanya: `Pizza dipotong ${b} sama besar. ${a} potong sudah dimakan. Berapa bagian pizza yang tersisa?`,
      jawab: teksPecahan(b - a, b),
      cocok: cocokNilai((b - a) / b),
      petunjuk: (m) => (samaDengan(m, a, b) ? `${a}/${b} adalah yang sudah dimakan. Yang tersisa ${b} − ${a} potong.` : null),
      penjelasan: `Sisa potongan: ${b} − ${a} = ${b - a}, dari ${b} potong. Jadi ${b - a}/${b}.`,
      format: FORMAT,
      masukan: 'pecahan',
      pahami: { diketahui: [`Pizza dipotong ${b} sama besar.`, `${a} potong sudah dimakan.`], ditanya: 'Berapa bagian pizza yang tersisa?' },
      cara: denganJadi(
        [
          { judul: 'Hitung potongan sisa', langkah: [`Potongan yang tersisa: ${b} − ${a} = ${b - a}.`, `Pizza utuh tetap ${b} potong, jadi penyebutnya ${b}: ${b - a}/${b}.`] },
          { judul: 'Satu utuh dikurangi', langkah: [`Pizza utuh = ${b}/${b} = 1.`, `Yang dimakan ${a}/${b}.`, `${b}/${b} − ${a}/${b} = ${b - a}/${b}.`] },
          { judul: 'Cek dengan penjumlahan', langkah: [`Yang dimakan ${a}/${b}, tebakan sisanya ${b - a}/${b}.`, `${a}/${b} + ${b - a}/${b} = ${b}/${b} = 1 pizza utuh ✓.`] },
        ],
        `Jadi, pizza yang tersisa ${b - a}/${b} bagian.`,
      ),
    };
  },
  'makna-pecahan-adil': (acak) => {
    const n = pilihAcak(acak, [3, 4, 5] as const);
    const benda = pilihAcak(acak, ['Cokelat batangan', 'Martabak', 'Roti tawar'] as const);
    const adil = acak() < 0.5;
    return {
      tanya: adil
        ? `${benda} dipotong jadi ${n} bagian yang sama besar. Kamu mengambil satu. Apakah itu 1/${n} bagian?`
        : `${benda} dipotong jadi ${n} bagian, tapi ukurannya beda-beda: ada yang besar, ada yang kecil. Kamu mengambil yang paling besar. Apakah itu 1/${n} bagian?`,
      jawab: adil ? 'Ya' : 'Bukan',
      pilihan: ['Ya', 'Bukan'],
      cocok: cocokTeks(adil ? 'Ya' : 'Bukan'),
      petunjuk: (m) =>
        !adil && m === 'Ya' ? `Pecahan 1/${n} hanya berlaku bila ${n} bagiannya SAMA BESAR. Potongan yang paling besar pasti lebih dari 1/${n}.` : null,
      penjelasan: `Pecahan selalu berbicara tentang bagian yang sama besar. ${adil ? `Bagiannya sama besar, jadi satu potong = 1/${n}.` : 'Karena ukurannya beda-beda, satu potong tidak bisa disebut 1/' + n + '.'}`,
      jebakan: !adil,
      cara: adil
        ? [
            { judul: 'Syarat sama besar', langkah: [`1/${n} artinya satu dari ${n} bagian yang SAMA BESAR.`, `Di sini ${n} bagiannya memang sama besar, jadi satu potong = 1/${n}. Jawabannya: Ya.`] },
            {
              judul: 'Satukan kembali',
              langkah: [`Kalau tiap potong 1/${n}, maka ${n} potong = ${n} × 1/${n} = ${n}/${n} = 1 ${benda.toLowerCase()} utuh.`, `Karena semua potong sama besar, ${n} potong itu memang pas satu utuh. Jawabannya: Ya.`],
            },
          ]
        : [
            { judul: 'Syarat sama besar', langkah: [`1/${n} artinya satu dari ${n} bagian yang SAMA BESAR.`, `Di sini ukurannya beda-beda, jadi potongan mana pun tidak bisa disebut 1/${n}. Jawabannya: Bukan.`] },
            {
              judul: 'Satukan kembali',
              langkah: [
                `Kalau sebuah potong memang 1/${n}, maka ${n} potong seukuran itu = ${n}/${n} = 1 ${benda.toLowerCase()} utuh.`,
                `Potongan yang paling besar lebih besar dari potongan lain. ${n} potong seukuran yang terbesar akan lebih dari 1 utuh.`,
                `Berarti potongan terbesar lebih dari 1/${n}. Jawabannya: Bukan.`,
              ],
            },
          ],
    };
  },

  /* ---------------- pecahan-garis-bilangan ---------------- */
  'garis-letak': (acak) => {
    const b = acakBulat(acak, 2, 8);
    const a = acakBulat(acak, 1, 2 * b - 1);
    return {
      tanya: `Garis bilangan dari 0 sampai 2. Jarak dari 0 ke 1 dibagi ${b} sama panjang, begitu juga dari 1 ke 2. Titik P ada di garis bagi ke-${a} dihitung dari 0. P mewakili pecahan berapa?`,
      jawab: teksPecahan(a, b) + (a > b && a % b ? ` (= ${teksCampuran(a, b)})` : ''),
      cocok: cocokNilai(a / b),
      petunjuk: (m) => (samaDengan(m, a, 2 * b) ? `Hati-hati: satuannya dari 0 ke 1 saja yang dibagi ${b}, bukan seluruh garis 0 ke 2.` : null),
      penjelasan: `Tiap loncatan panjangnya 1/${b}. ${a} loncatan = ${a}/${b}.`,
      format: FORMAT,
      masukan: 'campuran',
      cara: [
        {
          judul: 'Hitung loncatan dari 0',
          langkah: [
            `Jarak 0 ke 1 dibagi ${b}, jadi tiap loncatan panjangnya 1/${b}.`,
            `P ada di garis bagi ke-${a}: ${a} loncatan × 1/${b} = ${a}/${b}.`,
            ...(a === b ? [`${b}/${b} = 1, jadi P tepat di angka 1.`] : a > b ? [`Karena ${a} > ${b}, P sudah lewat angka 1: ${a}/${b} = ${teksCampuran(a, b)}.`] : []),
          ],
        },
        {
          judul: 'Patokan angka 1',
          langkah:
            a < b
              ? [`Angka 1 ada di garis bagi ke-${b}.`, `P ada ${b - a} garis sebelum angka 1: 1 − ${b - a}/${b} = ${b}/${b} − ${b - a}/${b} = ${a}/${b}.`]
              : a === b
                ? [`Angka 1 ada di garis bagi ke-${b}.`, `P ada di garis ke-${a}, tepat di angka 1. Jadi P = 1 = ${a}/${b}.`]
                : [
                    `Angka 1 ada di garis bagi ke-${b}.`,
                    `P ada ${a - b} garis sesudah angka 1: P = 1 + ${a - b}/${b} = ${teksCampuran(a, b)}.`,
                    `Sebagai pecahan biasa: 1 × ${b} + ${a - b} = ${a}, jadi ${a}/${b}.`,
                  ],
        },
      ],
    };
  },
  'garis-antara': (acak) => {
    const b = acakBulat(acak, 2, 7);
    const bulat = acakBulat(acak, 0, 2);
    const a = bulat * b + acakBulat(acak, 1, b - 1);
    const benar = `${bulat} dan ${bulat + 1}`;
    return {
      tanya: `Di garis bilangan, ${a}/${b} terletak di antara …`,
      jawab: benar,
      pilihan: ['0 dan 1', '1 dan 2', '2 dan 3'],
      cocok: cocokTeks(benar),
      penjelasan: `${a} ÷ ${b} = ${bulat} sisa ${a % b}, jadi ${a}/${b} = ${teksCampuran(a, b)}: lebih dari ${bulat}, kurang dari ${bulat + 1}.`,
      cara: [
        {
          judul: 'Bagi bersisa',
          langkah: [
            `${a} ÷ ${b} = ${bulat} sisa ${a % b}.`,
            bulat === 0 ? `Hasil baginya 0, jadi ${a}/${b} kurang dari 1 (tapi lebih dari 0).` : `Jadi ${a}/${b} = ${teksCampuran(a, b)}: ${bulat} utuh lebih sedikit.`,
            `Letaknya di antara ${bulat} dan ${bulat + 1}.`,
          ],
        },
        {
          judul: 'Bandingkan dengan angka bulat',
          langkah: [
            `Tulis angka bulat dengan penyebut ${b}: ${bulat} = ${bulat * b}/${b} dan ${bulat + 1} = ${(bulat + 1) * b}/${b}.`,
            `${bulat * b} < ${a} < ${(bulat + 1) * b}, jadi ${bulat * b}/${b} < ${a}/${b} < ${(bulat + 1) * b}/${b}.`,
            `Artinya ${a}/${b} ada di antara ${bulat} dan ${bulat + 1}.`,
          ],
        },
        {
          judul: 'Lewat desimal',
          langkah: [`${a}/${b} = ${a} ÷ ${b} = ${teksDesimalTepat(a, b)}.`, `Angka sebelum koma adalah ${bulat}, jadi nilainya di antara ${bulat} dan ${bulat + 1}.`],
        },
      ],
    };
  },
  'garis-dekat-nol': (acak) => {
    const [m, n] = kocok(acak, [acakBulat(acak, 2, 4), acakBulat(acak, 6, 12)]);
    const kecil = Math.max(m, n);
    return {
      tanya: `Mana yang letaknya lebih dekat ke 0 di garis bilangan: 1/${m} atau 1/${n}?`,
      jawab: `1/${kecil}`,
      pilihan: [`1/${m}`, `1/${n}`],
      cocok: cocokTeks(`1/${kecil}`),
      petunjuk: (x) =>
        x === `1/${Math.min(m, n)}`
          ? `Penyebut lebih besar berarti satuan dipotong lebih banyak, jadi tiap potongan lebih KECIL. Loncatan 1/${kecil} lebih pendek, jadi lebih dekat ke 0.`
          : null,
      penjelasan: `Bagi 0 sampai 1 jadi ${kecil} bagian: loncatannya pendek sekali. 1/${kecil} < 1/${Math.min(m, n)}.`,
      jebakan: true,
      cara: (() => {
        const besar = Math.min(m, n);
        const L = kpk(m, n);
        return [
          {
            judul: 'Panjang loncatan',
            langkah: [
              `1/${besar}: jarak 0 ke 1 dibagi ${besar}. 1/${kecil}: jarak 0 ke 1 dibagi ${kecil}.`,
              `Dibagi lebih banyak (${kecil}) berarti tiap loncatan lebih pendek.`,
              `Loncatan 1/${kecil} berhenti lebih dekat ke 0. Jawabannya 1/${kecil}.`,
            ],
          },
          {
            judul: 'Samakan penyebut (KPK)',
            langkah: [
              `KPK(${m}, ${n}) = ${L}: 1/${besar} = ${L / besar}/${L} dan 1/${kecil} = ${L / kecil}/${L}.`,
              `${L / kecil} < ${L / besar}, jadi 1/${kecil} lebih kecil dan lebih dekat ke 0.`,
            ],
          },
          {
            judul: 'Lewat desimal',
            langkah: [`1/${besar} = ${teksDesimalTepat(1, besar)} dan 1/${kecil} = ${teksDesimalTepat(1, kecil)}.`, `${teksDesimalTepat(1, kecil)} lebih kecil, jadi 1/${kecil} lebih dekat ke 0.`],
          },
        ];
      })(),
    };
  },

  /* ---------------- pecahan-senilai ---------------- */
  'senilai-pembilang': (acak) => {
    const { a, b } = acakPecahan(acak, 2, 7);
    const k = acakBulat(acak, 2, 5);
    return {
      tanya: `Isi titik-titiknya supaya senilai: ${a}/${b} = …/${b * k}`,
      jawab: `${a * k}/${b * k}`,
      cocok: (m) => bacaPembilang(m, b * k) === a * k,
      petunjuk: (m) => {
        const x = bacaPembilang(m, b * k);
        if (x === a + (b * k - b)) return `Kamu menambah, bukan mengali. Penyebut ${b} jadi ${b * k} karena dikali ${k}, jadi pembilang juga dikali ${k}.`;
        if (x === a && k > 1) return `Pembilangnya belum diubah. Penyebut dikali ${k}, pembilang juga harus dikali ${k}.`;
        return null;
      },
      penjelasan: `${b} × ${k} = ${b * k}, jadi pembilang juga dikali ${k}: ${a} × ${k} = ${a * k}.`,
      format: 'isi pembilangnya saja',
      masukan: 'pecahan',
      penyebutTetap: b * k,
      cara: [
        {
          judul: 'Kali atas dan bawah',
          langkah: [`Penyebut ${b} jadi ${b * k}: dikali ${k} (${b * k} ÷ ${b} = ${k}).`, `Pembilang ikut dikali ${k}: ${a} × ${k} = ${a * k}.`, `Jadi ${a}/${b} = ${a * k}/${b * k}.`],
        },
        {
          judul: 'Bayangkan potongan',
          langkah: [
            `${a}/${b} artinya ${a} potong dari kue yang dipotong ${b}.`,
            `Supaya kue jadi ${b * k} potong, setiap potong dibelah lagi menjadi ${k}.`,
            `${a} potong × ${k} = ${a * k} potong kecil, jadi ${a * k}/${b * k}.`,
          ],
        },
        { judul: 'Cek dengan menyederhanakan', langkah: [`Coba jawaban ${a * k}/${b * k}: bagi atas dan bawah dengan ${k}.`, `${a * k} ÷ ${k} = ${a} dan ${b * k} ÷ ${k} = ${b}, kembali ke ${a}/${b} ✓.`] },
      ],
    };
  },
  'senilai-penyebut': (acak) => {
    const { a, b } = acakPecahan(acak, 2, 7);
    const k = acakBulat(acak, 2, 5);
    return {
      tanya: `Isi titik-titiknya supaya senilai: ${a}/${b} = ${a * k}/…`,
      jawab: String(b * k),
      cocok: cocokNilai(b * k),
      penjelasan: `${a} × ${k} = ${a * k}, jadi penyebut juga dikali ${k}: ${b} × ${k} = ${b * k}.`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      cara: [
        {
          judul: 'Kali atas dan bawah',
          langkah: [`Pembilang ${a} jadi ${a * k}: dikali ${k} (${a * k} ÷ ${a} = ${k}).`, `Penyebut ikut dikali ${k}: ${b} × ${k} = ${b * k}.`, `Jadi ${a}/${b} = ${a * k}/${b * k}.`],
        },
        {
          judul: 'Bayangkan potongan',
          langkah: [
            `${a}/${b}: kue dipotong ${b}, diambil ${a} potong.`,
            `Supaya yang diambil jadi ${a * k} potong, setiap potong dibelah menjadi ${k}.`,
            `Kue utuh sekarang punya ${b} × ${k} = ${b * k} potong kecil, jadi penyebutnya ${b * k}.`,
          ],
        },
        { judul: 'Cek dengan menyederhanakan', langkah: [`Coba ${a * k}/${b * k}: bagi atas dan bawah dengan ${k}.`, `${a * k} ÷ ${k} = ${a} dan ${b * k} ÷ ${k} = ${b}, kembali ke ${a}/${b} ✓.`] },
      ],
    };
  },
  'senilai-tambah': (acak) => {
    const { a, b } = acakPecahan(acak, 2, 6);
    const n = acakBulat(acak, 1, 3);
    return {
      tanya: `Sari bilang: "${a}/${b} sama dengan ${a + n}/${b + n}, karena atas dan bawah sama-sama ditambah ${n}." Benarkah?`,
      jawab: 'Tidak',
      pilihan: ['Ya', 'Tidak'],
      cocok: cocokTeks('Tidak'),
      petunjuk: (m) =>
        m === 'Ya' ? `Menambah mengubah nilainya. Yang membuat senilai adalah MENGALI (atau membagi) atas dan bawah dengan bilangan yang sama.` : null,
      penjelasan: `${a}/${b} ≈ ${(a / b).toFixed(2).replace('.', ',')}, sedangkan ${a + n}/${b + n} ≈ ${((a + n) / (b + n)).toFixed(2).replace('.', ',')}. Beda!`,
      jebakan: true,
      cara: [
        {
          judul: 'Lewat desimal',
          langkah: [`${a}/${b} = ${a} ÷ ${b} = ${teksDesimalTepat(a, b)}.`, `${a + n}/${b + n} = ${a + n} ÷ ${b + n} = ${teksDesimalTepat(a + n, b + n)}.`, `Nilainya beda, jadi tidak senilai. Jawabannya: Tidak.`],
        },
        {
          judul: 'Kali silang',
          langkah: [
            `Dua pecahan senilai kalau hasil kali silangnya sama.`,
            `${a} × ${b + n} = ${a * (b + n)} dan ${a + n} × ${b} = ${(a + n) * b}.`,
            `${a * (b + n)} ≠ ${(a + n) * b}, jadi tidak senilai. Jawabannya: Tidak.`,
          ],
        },
        {
          judul: 'Bayangkan potongan',
          langkah: [
            `${a}/${b} kurang ${b - a} potong (ukuran 1/${b}) untuk jadi 1 utuh.`,
            `${a + n}/${b + n} juga kurang ${b - a} potong, tapi ukurannya 1/${b + n}, lebih kecil.`,
            `Kekurangannya lebih sedikit, jadi ${a + n}/${b + n} lebih dekat ke 1 dan lebih besar dari ${a}/${b}. Jawabannya: Tidak.`,
          ],
        },
      ],
    };
  },

  /* ---------------- menyederhanakan-pecahan ---------------- */
  'sederhana-fpb': (acak) => {
    const { a, b } = acakPecahan(acak, 2, 9);
    const s = { a: a / fpb(a, b), b: b / fpb(a, b) };
    const k = acakBulat(acak, 2, 6);
    const [p, q] = [s.a * k, s.b * k];
    const g = fpb(p, q);
    return {
      tanya: `Sederhanakan ${p}/${q} sampai paling sederhana.`,
      jawab: `${s.a}/${s.b}`,
      cocok: cocokPecahanSederhana(s.a, s.b),
      petunjuk: (m) =>
        samaDengan(m, s.a, s.b)
          ? `Nilainya sudah benar, tapi masih bisa disederhanakan lagi. Coba bagi dengan FPB(${p}, ${q}) = ${g} sekali jalan.`
          : null,
      penjelasan: `FPB(${p}, ${q}) = ${g}. ${p} ÷ ${g} = ${s.a}, ${q} ÷ ${g} = ${s.b}.`,
      format: FORMAT,
      masukan: 'pecahan',
      cara: [
        { judul: 'Bagi dengan FPB', langkah: [`Cari FPB(${p}, ${q}) = ${g}.`, `Bagi pembilang: ${p} ÷ ${g} = ${s.a}.`, `Bagi penyebut: ${q} ÷ ${g} = ${s.b}.`, `Jadi ${p}/${q} = ${s.a}/${s.b}.`] },
        { judul: 'Coret faktor prima', langkah: langkahFaktorPrima(p, q) },
        adalahPrima(g)
          ? { judul: 'Cek dengan mengali balik', langkah: [`Kalikan ${s.a}/${s.b} atas dan bawah dengan ${g}: ${s.a} × ${g} = ${p}, ${s.b} × ${g} = ${q} ✓.`, `FPB(${s.a}, ${s.b}) = 1, jadi ${s.a}/${s.b} tidak bisa disederhanakan lagi.`] }
          : { judul: 'Bagi sedikit demi sedikit', langkah: langkahBertahap(p, q) },
      ],
    };
  },
  'sederhana-cari-fpb': (acak) => {
    const [x, y] = pilihAcak(acak, [[2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [1, 4], [5, 6]] as const);
    const k = acakBulat(acak, 3, 9);
    const [p, q] = [x * k, y * k];
    return {
      tanya: `Agar ${p}/${q} langsung jadi paling sederhana dalam SATU langkah, atas dan bawah dibagi berapa?`,
      jawab: String(k),
      cocok: cocokNilai(fpb(p, q)),
      petunjuk: (m) => {
        const n = Number(m);
        return Number.isInteger(n) && n > 1 && p % n === 0 && q % n === 0 && n < k
          ? `${n} memang membagi keduanya, tapi masih ada sisa langkah. Yang terbesar adalah FPB(${p}, ${q}).`
          : null;
      },
      penjelasan: `Dibagi FPB(${p}, ${q}) = ${k}: ${p}/${q} = ${x}/${y}.`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      cara: (() => {
        const faktor = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => n % i === 0);
        const sama = faktorSama(faktorisasiPrima(p), faktorisasiPrima(q));
        return [
          {
            judul: 'Daftar faktor',
            langkah: [`Faktor ${p}: ${faktor(p).join(', ')}.`, `Faktor ${q}: ${faktor(q).join(', ')}.`, `Faktor yang sama dan paling besar: ${k}. Itu FPB(${p}, ${q}), jadi dibagi ${k}.`],
          },
          {
            judul: 'Faktor prima',
            langkah: [
              `${p} = ${tulisFaktor(p)} dan ${q} = ${tulisFaktor(q)}.`,
              `Faktor prima yang dimiliki keduanya: ${sama.join(' × ')}${sama.length > 1 ? ` = ${k}` : ''}.`,
              `Jadi FPB(${p}, ${q}) = ${k}, atas dan bawah dibagi ${k}.`,
            ],
          },
          {
            judul: 'Cek hasilnya',
            langkah: [`${p} ÷ ${k} = ${x} dan ${q} ÷ ${k} = ${y}, jadi ${p}/${q} = ${x}/${y}.`, `${x} dan ${y} tidak punya faktor bersama selain 1, jadi ${x}/${y} sudah paling sederhana dalam satu langkah ✓.`],
          },
        ];
      })(),
    };
  },
  'sederhana-setengah-jalan': (acak) => {
    const [x, y] = pilihAcak(acak, [[1, 3], [2, 3], [3, 4], [1, 4], [3, 5], [2, 5]] as const);
    const k = pilihAcak(acak, [4, 6, 8] as const);
    const [p, q] = [x * k, y * k];
    return {
      tanya: `Dodi menyederhanakan ${p}/${q} dengan membagi 2: hasilnya ${p / 2}/${q / 2}. Apakah ${p / 2}/${q / 2} sudah paling sederhana?`,
      jawab: 'Belum',
      pilihan: ['Sudah', 'Belum'],
      cocok: cocokTeks('Belum'),
      petunjuk: (m) =>
        m === 'Sudah' ? `${p / 2} dan ${q / 2} masih punya faktor bersama ${k / 2}. Pakai FPB(${p}, ${q}) = ${k} supaya selesai sekali jalan.` : null,
      penjelasan: `FPB(${p}, ${q}) = ${k}, jadi bentuk paling sederhananya ${x}/${y}.`,
      jebakan: true,
      cara: [
        {
          judul: 'Cari FPB',
          langkah: [`FPB(${p}, ${q}) = ${k}, bukan 2.`, `Dibagi ${k}: ${p}/${q} = ${x}/${y}. Itulah bentuk paling sederhana.`, `Dodi baru membagi 2, padahal bisa dibagi ${k}. Jadi ${p / 2}/${q / 2} belum paling sederhana. Jawabannya: Belum.`],
        },
        {
          judul: 'Cek faktor bersama',
          langkah: [
            `Lihat ${p / 2} dan ${q / 2}: keduanya masih habis dibagi ${k / 2}.`,
            `${p / 2} ÷ ${k / 2} = ${x} dan ${q / 2} ÷ ${k / 2} = ${y}, jadi ${p / 2}/${q / 2} = ${x}/${y}.`,
            `Masih bisa disederhanakan, jadi jawabannya: Belum.`,
          ],
        },
      ],
    };
  },
  'sederhana-cerita': (acak) => {
    const total = pilihAcak(acak, [24, 30, 36, 40] as const);
    let suka = acakBulat(acak, 2, total - 2);
    if (fpb(suka, total) === 1) suka = total / 2;
    const g = fpb(suka, total);
    const [sa, sb] = [suka / g, total / g];
    return {
      tanya: `Di kelas ada ${total} anak. ${suka} anak suka bakso. Berapa bagian kelas yang suka bakso? Tulis dalam bentuk paling sederhana.`,
      jawab: teksPecahan(sa, sb),
      cocok: cocokPecahanSederhana(sa, sb),
      petunjuk: (m) => (samaDengan(m, sa, sb) ? `Nilainya benar, tapi bisa lebih sederhana. FPB(${suka}, ${total}) = ${g}.` : null),
      penjelasan: `${suka}/${total}, lalu dibagi FPB(${suka}, ${total}) = ${g}: ${teksPecahan(sa, sb)}.`,
      format: FORMAT,
      masukan: 'pecahan',
      pahami: { diketahui: [`Banyak anak di kelas: ${total}.`, `Yang suka bakso: ${suka} anak.`], ditanya: 'Berapa bagian kelas yang suka bakso, dalam bentuk paling sederhana?' },
      cara: denganJadi(
        [
          {
            judul: 'Bagi dengan FPB',
            langkah: [`Bagian yang suka bakso: ${suka}/${total}.`, `FPB(${suka}, ${total}) = ${g}.`, `${suka} ÷ ${g} = ${sa} dan ${total} ÷ ${g} = ${sb}, jadi ${teksPecahan(sa, sb)}.`],
          },
          {
            judul: 'Kelompokkan anak',
            langkah: [
              `Bagi ${total} anak menjadi kelompok-kelompok berisi ${g} anak: ada ${total} ÷ ${g} = ${sb} kelompok.`,
              `Anak yang suka bakso mengisi ${suka} ÷ ${g} = ${sa} kelompok.`,
              `${sa} kelompok dari ${sb} kelompok = ${teksPecahan(sa, sb)}.`,
            ],
          },
          { judul: 'Coret faktor prima', langkah: [`Bagian yang suka bakso: ${suka}/${total}.`, ...langkahFaktorPrima(suka, total)] },
        ],
        `Jadi, ${teksPecahan(sa, sb)} bagian kelas suka bakso.`,
      ),
    };
  },

  /* ---------------- menyamakan-penyebut ---------------- */
  'samakan-kpk': (acak) => {
    const [b, d] = pilihAcak(acak, [[4, 6], [6, 8], [6, 9], [8, 12], [4, 10], [3, 6], [2, 8], [10, 15], [3, 4], [2, 5]] as const);
    const a = acakBulat(acak, 1, b - 1);
    const c = acakBulat(acak, 1, d - 1);
    const L = kpk(b, d);
    return {
      tanya: `Kita ingin menyamakan penyebut ${a}/${b} dan ${c}/${d} dengan penyebut SEKECIL mungkin. Berapa penyebut barunya?`,
      jawab: String(L),
      cocok: cocokNilai(L),
      petunjuk: (m) =>
        Number(m) === b * d && b * d !== L
          ? `${b} × ${d} = ${b * d} memang bisa dipakai (cara kali silang), tapi bukan yang terkecil. KPK(${b}, ${d}) lebih kecil.`
          : null,
      penjelasan: `Penyebut terkecil = KPK(${b}, ${d}) = ${L}.`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      cara: (() => {
        const [kecil, besar] = b < d ? [b, d] : [d, b];
        const g = fpb(b, d);
        return [
          {
            judul: 'Daftar kelipatan',
            langkah: [`Kelipatan ${b}: ${Array.from({ length: L / b }, (_, i) => (i + 1) * b).join(', ')}.`, `Kelipatan ${d}: ${Array.from({ length: L / d }, (_, i) => (i + 1) * d).join(', ')}.`, `Yang pertama muncul di keduanya: ${L}.`],
          },
          {
            judul: 'Kelipatan yang besar saja',
            langkah: [
              `Tulis kelipatan bilangan yang lebih besar (${besar}) satu per satu: ${Array.from({ length: L / besar }, (_, i) => (i + 1) * besar).join(', ')}.`,
              `Berhenti di kelipatan pertama yang habis dibagi ${kecil}: ${L} ÷ ${kecil} = ${L / kecil}.`,
              `Jadi penyebut terkecilnya ${L}.`,
            ],
          },
          {
            judul: 'Lewat FPB',
            langkah: [`FPB(${b}, ${d}) = ${g}.`, `KPK = ${b} × ${d} ÷ FPB = ${b * d} ÷ ${g} = ${L}.`, g > 1 ? `Bandingkan: ${b} × ${d} = ${b * d} juga bisa dipakai, tapi ${L} lebih kecil.` : `FPB-nya 1, jadi KPK-nya sama dengan ${b} × ${d} = ${L}.`],
          },
        ];
      })(),
      jebakan: L !== b * d,
    };
  },
  'samakan-pembilang': (acak) => {
    const [b, d] = pilihAcak(acak, [[4, 6], [6, 8], [3, 4], [2, 5], [6, 9], [4, 10], [3, 5]] as const);
    const L = kpk(b, d);
    const a = acakBulat(acak, 1, b - 1);
    const m = L / b;
    return {
      tanya: `Penyebut ${b} dan ${d} disamakan menjadi ${L}. Jadi ${a}/${b} = …/${L}`,
      jawab: `${a * m}/${L}`,
      cocok: (x) => bacaPembilang(x, L) === a * m,
      petunjuk: (x) => {
        const n = bacaPembilang(x, L);
        return n === a
          ? `Penyebutnya dikali ${m}, pembilangnya juga harus dikali ${m}. Kalau tidak, potongannya jadi kecil tapi jumlahnya tetap, nilainya berubah!`
          : n === a + (L - b)
            ? `Jangan ditambah. ${b} jadi ${L} karena dikali ${m}, jadi pembilang juga dikali ${m}.`
            : null;
      },
      penjelasan: `${L} ÷ ${b} = ${m}. Atas dan bawah dikali ${m}: ${a} × ${m} = ${a * m}.`,
      format: 'isi pembilangnya saja',
      masukan: 'pecahan',
      penyebutTetap: L,
      cara: [
        { judul: 'Cari pengalinya', langkah: [`${b} jadi ${L}: dikali ${L} ÷ ${b} = ${m}.`, `Pembilang ikut dikali ${m}: ${a} × ${m} = ${a * m}.`, `Jadi ${a}/${b} = ${a * m}/${L}.`] },
        {
          judul: 'Bayangkan potongan',
          langkah: [`${a}/${b} artinya ${a} potong dari kue yang dipotong ${b}.`, `Supaya kue jadi ${L} potong, setiap potong dibelah lagi menjadi ${m}.`, `${a} potong × ${m} = ${a * m} potong kecil, jadi ${a * m}/${L}.`],
        },
        { judul: 'Cek dengan menyederhanakan', langkah: [`Coba ${a * m}/${L}: bagi atas dan bawah dengan ${m}.`, `${a * m} ÷ ${m} = ${a} dan ${L} ÷ ${m} = ${b}, kembali ke ${a}/${b} ✓.`] },
      ],
      jebakan: true,
    };
  },

  /* ---------------- membandingkan-pecahan ---------------- */
  'banding-penyebut': (acak) => {
    const a = acakBulat(acak, 1, 2);
    const [m, n] = kocok(acak, [acakBulat(acak, 3, 5), acakBulat(acak, 6, 10)]);
    const besar = Math.min(m, n);
    return {
      tanya: `Mana yang lebih besar: ${a}/${m} atau ${a}/${n}?`,
      jawab: `${a}/${besar}`,
      pilihan: [`${a}/${m}`, `${a}/${n}`, 'sama besar'],
      cocok: cocokTeks(`${a}/${besar}`),
      petunjuk: (x) =>
        x === `${a}/${Math.max(m, n)}`
          ? `Penyebut lebih besar artinya dipotong lebih banyak, jadi tiap potongan lebih KECIL. Pilih martabak yang dibagi ${besar}, potongannya lebih besar!`
          : null,
      penjelasan: `Pembilangnya sama (${a} potong). Potongan per ${besar} lebih besar daripada per ${Math.max(m, n)}. Jadi ${a}/${besar} > ${a}/${Math.max(m, n)}.`,
      jebakan: true,
      cara: (() => {
        const kecil = Math.max(m, n);
        const L = kpk(m, n);
        return [
          {
            judul: 'Bandingkan ukuran potongan',
            langkah: [`Pembilangnya sama: sama-sama ${a} potong.`, `Kue yang dibagi ${besar} potongannya lebih besar daripada yang dibagi ${kecil}.`, `${a} potong besar > ${a} potong kecil, jadi ${a}/${besar} > ${a}/${kecil}.`],
          },
          {
            judul: 'Samakan penyebut (KPK)',
            langkah: [`KPK(${m}, ${n}) = ${L}.`, `${a}/${besar} = ${(a * L) / besar}/${L} dan ${a}/${kecil} = ${(a * L) / kecil}/${L}.`, `${(a * L) / besar} > ${(a * L) / kecil}, jadi ${a}/${besar} lebih besar.`],
          },
          {
            judul: 'Lewat desimal',
            langkah: [`${a}/${besar} = ${teksDesimalTepat(a, besar)} dan ${a}/${kecil} = ${teksDesimalTepat(a, kecil)}.`, `${teksDesimalTepat(a, besar)} lebih besar, jadi ${a}/${besar} lebih besar.`],
          },
        ];
      })(),
    };
  },
  'banding-tanda': (acak) => {
    const p = acakPecahan(acak, 2, 9);
    let q = acakPecahan(acak, 2, 9);
    if (acak() < 0.2) {
      const k = acakBulat(acak, 2, 3);
      q = { a: p.a * k, b: p.b * k };
    }
    if (q.b === p.b) q = { a: q.a * 2, b: q.b * 2 };
    const t = TANDA[bandingkan(p.a, p.b, q.a, q.b)];
    const L = kpk(p.b, q.b);
    return {
      tanya: `Isi tanda yang tepat: ${p.a}/${p.b} … ${q.a}/${q.b}`,
      jawab: t,
      pilihan: ['<', '=', '>'],
      cocok: cocokTeks(t),
      penjelasan: `Samakan penyebut jadi ${L}: ${(p.a * L) / p.b}/${L} dan ${(q.a * L) / q.b}/${L}. Jadi ${p.a}/${p.b} ${t} ${q.a}/${q.b}.`,
      cara: caraBanding(p.a, p.b, q.a, q.b),
    };
  },
  'banding-cerita': (acak) => {
    let p = acakPecahan(acak, 2, 8);
    let q = acakPecahan(acak, 2, 8);
    while (bandingkan(p.a, p.b, q.a, q.b) === 0 || p.b === q.b) {
      p = acakPecahan(acak, 2, 8);
      q = acakPecahan(acak, 2, 8);
    }
    const [x, y] = pilihAcak(acak, [['Rani', 'Bayu'], ['Dina', 'Eko'], ['Putri', 'Raka']] as const);
    const benda = pilihAcak(acak, ['pizza', 'martabak', 'cokelat batangan'] as const);
    const pemenang = bandingkan(p.a, p.b, q.a, q.b) > 0 ? x : y;
    const L = kpk(p.b, q.b);
    return {
      tanya: `${x} makan ${p.a}/${p.b} ${benda}, ${y} makan ${q.a}/${q.b} ${benda} yang sama besar. Siapa yang makan lebih banyak?`,
      jawab: pemenang,
      pilihan: [x, y],
      cocok: cocokTeks(pemenang),
      penjelasan: `Samakan penyebut jadi ${L}: ${x} ${(p.a * L) / p.b}/${L}, ${y} ${(q.a * L) / q.b}/${L}. Jadi ${pemenang} makan lebih banyak.`,
      pahami: {
        diketahui: [`${x} makan ${p.a}/${p.b} ${benda}.`, `${y} makan ${q.a}/${q.b} ${benda}.`, `Ukuran ${benda} keduanya sama besar.`],
        ditanya: 'Siapa yang makan lebih banyak?',
      },
      cara: denganJadi(caraBanding(p.a, p.b, q.a, q.b), `Jadi, ${pemenang} makan lebih banyak ${benda}.`),
    };
  },

  /* ---------------- pecahan-campuran ---------------- */
  'campuran-ke-biasa': (acak) => {
    const b = acakBulat(acak, 2, 8);
    const w = acakBulat(acak, 1, 4);
    const a = acakBulat(acak, 1, b - 1);
    const p = w * b + a;
    return {
      tanya: `Ubah ${w} ${a}/${b} menjadi pecahan biasa (bentuk a/b).`,
      jawab: `${p}/${b}`,
      cocok: (m) => {
        const x = bacaPecahanBiasa(m);
        return x !== null && x.a * b === p * x.b;
      },
      petunjuk: (m) => {
        const x = bacaPecahanBiasa(m);
        if (!x) return bacaCampuran(m) ? 'Tulis dalam bentuk pecahan biasa a/b, tanpa bilangan bulat di depannya.' : null;
        return diagnosisCampuranKeBiasa(w, a, b, x);
      },
      penjelasan: `${w} utuh = ${w} × ${b} = ${w * b} potong per ${b}. Ditambah ${a}: ${w * b} + ${a} = ${p}. Jadi ${p}/${b}.`,
      format: FORMAT,
      masukan: 'pecahan',
      cara: [
        {
          judul: 'Utuh × penyebut + pembilang',
          langkah: [`${w} utuh = ${w} × ${b} = ${w * b} potong (tiap utuh berisi ${b} potong).`, `Tambah ${a} potong: ${w * b} + ${a} = ${p}.`, `Penyebut tetap ${b}: ${w} ${a}/${b} = ${p}/${b}.`],
        },
        soalCampuranKeBiasa(w, a, b).cara[1],
        { judul: 'Cek dengan bagi bersisa', langkah: [`Coba ${p}/${b}: ${p} ÷ ${b} = ${w} sisa ${a}.`, `Hasil bagi ${w} jadi utuh, sisa ${a} jadi pembilang: ${w} ${a}/${b} ✓.`] },
      ],
    };
  },
  'campuran-dari-biasa': (acak) => {
    const b = acakBulat(acak, 2, 8);
    const w = acakBulat(acak, 1, 4);
    const a = acakBulat(acak, 1, b - 1);
    const p = w * b + a;
    return {
      tanya: `Ibu membuat ${p}/${b} loyang kue. Tulis sebagai pecahan campuran.`,
      jawab: `${w} ${a}/${b}`,
      cocok: (m) => {
        const x = bacaCampuran(m);
        return x !== null && (x.bulat * x.b + x.a) * b === p * x.b;
      },
      petunjuk: (m) => (bacaPecahanBiasa(m) ? `Tulis dengan bilangan bulat di depan, misalnya "1 1/2".` : null),
      penjelasan: `${p} ÷ ${b} = ${w} sisa ${a}. Jadi ${w} loyang utuh dan ${a}/${b} loyang: ${w} ${a}/${b}.`,
      format: FORMAT_CAMPURAN,
      masukan: 'campuran',
      cara: [
        { judul: 'Bagi bersisa', langkah: [`Bagi pembilang dengan penyebut: ${p} ÷ ${b} = ${w} sisa ${a}.`, `Hasil bagi ${w} = loyang utuh, sisa ${a} = potongan per ${b}.`, `Jadi ${p}/${b} = ${w} ${a}/${b}.`] },
        soalBiasaKeCampuran(p, b).cara[1],
        { judul: 'Cek dengan mengali balik', langkah: [`Coba ${w} ${a}/${b}: ${w} × ${b} + ${a} = ${w * b} + ${a} = ${p}.`, `Hasilnya ${p}/${b}, sama dengan soalnya ✓.`] },
      ],
    };
  },
  'campuran-jebakan': (acak) => {
    const b = acakBulat(acak, 3, 8);
    const w = acakBulat(acak, 2, 3);
    const a = acakBulat(acak, 1, b - 1);
    const benar = `${w * b + a}/${b}`;
    const salah1 = `${w + a}/${b}`;
    const salah2 = `${w * a}/${b}`;
    const salah3 = `${w}${a}/${b}`;
    const pilihan = kocok(acak, [...new Set([benar, salah1, salah2, salah3])]);
    return {
      tanya: `Pecahan biasa mana yang sama dengan ${w} ${a}/${b}?`,
      jawab: benar,
      pilihan,
      cocok: cocokTeks(benar),
      petunjuk: (m) =>
        m === salah1
          ? `Itu ${w} + ${a} di atas. Padahal ${w} utuh = ${w * b} potong, bukan ${w} potong.`
          : m === salah2
            ? `${w} ${a}/${b} artinya ${w} DITAMBAH ${a}/${b}, bukan dikali.`
            : m === salah3
              ? `Angka ${w} dan ${a} tidak ditempel jadi ${w}${a}. Hitung ${w} × ${b} + ${a}.`
              : null,
      penjelasan: `${w} × ${b} + ${a} = ${w * b + a}, jadi ${w} ${a}/${b} = ${benar}.`,
      jebakan: true,
      cara: [
        ...soalCampuranKeBiasa(w, a, b).cara.map((c) => ({ judul: c.judul, langkah: [...c.langkah.filter((l) => !l.startsWith('Bisa disederhanakan')), `Pilihan yang benar: ${benar}.`] })),
        {
          judul: 'Cek setiap pilihan',
          langkah: [
            `Pecahan biasa yang benar harus kembali jadi ${w} ${a}/${b} bila dibagi bersisa.`,
            `${w * b + a} ÷ ${b} = ${w} sisa ${a} ✓. Pilihan lain tidak: misalnya ${w + a} ÷ ${b} = ${Math.floor((w + a) / b)} sisa ${(w + a) % b}.`,
            `Pilihan yang benar: ${benar}.`,
          ],
        },
      ],
    };
  },

  'campuran-hitung': (acak) => {
    const op = pilihAcak(acak, ['+', '−', '×', '÷'] as const);
    const besar = op === '+' || op === '−';
    let x = acakCampuran(acak, besar ? 4 : 2, besar ? 6 : 5);
    let y = acakCampuran(acak, besar ? 3 : 2, besar ? 6 : 5);
    let px = x.w * x.b + x.a;
    let py = y.w * y.b + y.a;
    if (op === '−') {
      while (px * y.b === py * x.b) {
        y = acakCampuran(acak, 3, 6);
        py = y.w * y.b + y.a;
      }
      if (px * y.b < py * x.b) {
        [x, y] = [y, x];
        [px, py] = [py, px];
      }
    }
    const h = hitung(op, px, x.b, py, y.b);
    const tx = `${x.w} ${x.a}/${x.b}`;
    const ty = `${y.w} ${y.a}/${y.b}`;
    const campur = h.b > 1 && h.a > h.b;
    // Miskonsepsi: bagian utuh dan bagian pecahan dihitung terpisah.
    const pisah =
      op === '×'
        ? { a: x.w * y.w * x.b * y.b + x.a * y.a, b: x.b * y.b }
        : op === '÷'
          ? { a: x.w * x.b * y.a + x.a * y.w * y.b, b: y.w * x.b * y.a }
          : op === '+'
            ? { a: (x.w + y.w) * (x.b + y.b) + x.a + y.a, b: x.b + y.b }
            : null;
    return {
      tanya: `Berapa ${tx} ${op} ${ty}?`,
      jawab: teksCampuran(h.a, h.b) + (campur ? ` (= ${h.a}/${h.b})` : ''),
      cocok: (t) => sederhanaDanSama(t, h.a, h.b),
      petunjuk: (t) => {
        if (samaDengan(t, h.a, h.b)) return `Nilainya sudah benar, tapi masih bisa disederhanakan. Bagi atas dan bawah dengan FPB-nya.`;
        if (pisah && bandingkan(pisah.a, pisah.b, h.a, h.b) !== 0 && samaDengan(t, pisah.a, pisah.b)) {
          return op === '+'
            ? `Utuh boleh ditambah utuh, tapi pecahannya jangan atas + atas dan bawah + bawah. Samakan dulu penyebut ${x.b} dan ${y.b}.`
            : `Angka utuh dan pecahannya di${op === '×' ? 'kali' : 'bagi'} terpisah. Ubah dulu jadi pecahan biasa: ${tx} = ${px}/${x.b} dan ${ty} = ${py}/${y.b}.`;
        }
        const c = bacaCampuran(t);
        if (c && c.b === h.b && c.a === h.a % h.b && c.bulat !== Math.floor(h.a / h.b)) return `Pecahannya sudah benar. Cek lagi bilangan utuhnya.`;
        return null;
      },
      penjelasan: `${tx} = ${px}/${x.b} dan ${ty} = ${py}/${y.b}. Lalu ${px}/${x.b} ${op} ${py}/${y.b} = ${teksPecahan(h.a, h.b)}${campur ? ` = ${teksCampuran(h.a, h.b)}` : ''}.`,
      format: `${FORMAT_CAMPURAN} atau ${FORMAT}, paling sederhana`,
      masukan: 'campuran',
      jebakan: op === '×' || op === '÷',
      cara: (() => {
        const awal = [`Ubah ke pecahan biasa: ${x.w} × ${x.b} + ${x.a} = ${px}, jadi ${tx} = ${px}/${x.b}.`, `Begitu juga ${y.w} × ${y.b} + ${y.a} = ${py}, jadi ${ty} = ${py}/${y.b}.`];
        const cara1: Cara = { judul: (op === '+' || op === '−') && x.b === y.b ? 'Penyebut sudah sama' : JUDUL_CARA_1[op], langkah: [...awal, ...langkahHitung(op, px, x.b, py, y.b)] };
        const lain = soalHitungCampuran(x.w, x.a, x.b, OP_ARENA[op], y.w, y.a, y.b)
          .cara.slice(1)
          .filter((c) => c.judul !== cara1.judul)
          .map((c) => ({ judul: c.judul, langkah: c.langkah }));
        return [cara1, ...lain].slice(0, 3);
      })(),
    };
  },

  /* ---------------- pecahan-dari-bilangan ---------------- */
  'dari-bilangan': (acak) => {
    const b = pilihAcak(acak, [2, 3, 4, 5, 6, 8, 10] as const);
    let a = acakBulat(acak, 1, b - 1);
    while (fpb(a, b) !== 1) a = acakBulat(acak, 1, b - 1);
    const N = b * pilihAcak(acak, PENGALI_DARI);
    const satu = N / b;
    const hasil = a * satu;
    return {
      tanya: `Berapa ${a}/${b} dari ${N}?`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) => diagnosisDari(a, b, N, m),
      penjelasan: `${N} dibagi ${b} kelompok sama besar: tiap kelompok ${satu}. Ambil ${a} kelompok: ${a} × ${satu} = ${hasil}.`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      cara: [
        {
          judul: 'Bagi dulu, baru kali',
          langkah: [
            `Bagi dengan penyebut: ${N} ÷ ${b} = ${satu} (itu 1/${b} dari ${N}).`,
            a === 1 ? `Pembilangnya 1, jadi cukup satu bagian: ${satu}.` : `Kali dengan pembilang: ${a} × ${satu} = ${hasil}.`,
          ],
        },
        ...soalDari(a, b, N).cara.slice(1),
      ],
    };
  },
  'dari-bilangan-cerita': (acak) => {
    const jenis = pilihAcak(acak, ['uang', 'kelereng', 'kue', 'kelas'] as const);
    let a: number, b: number, N: number, tanya: string, satuan: string;
    let diketahui: string[], ditanya: string, jadi: (n: string) => string;
    if (jenis === 'uang') {
      b = pilihAcak(acak, [2, 4, 5, 10] as const);
      a = acakBulat(acak, 1, b - 1);
      while (fpb(a, b) !== 1) a = acakBulat(acak, 1, b - 1);
      N = b * acakBulat(acak, 2, 30) * 10000;
      const pakai = pilihAcak(acak, ['makan dan jajan', 'ongkos transportasi', 'ditabung', 'membeli buku'] as const);
      tanya = `Uang saku Kak Dimas sebulan ${rupiah(N)}. Sebanyak ${a}/${b} dari uang itu untuk ${pakai}. Berapa rupiah itu?`;
      satuan = 'rupiah';
      diketahui = [`Uang saku sebulan ${rupiah(N)}.`, `Bagian untuk ${pakai}: ${a}/${b}.`];
      ditanya = `Berapa rupiah uang untuk ${pakai}?`;
      jadi = (n) => `Jadi, uang untuk ${pakai} Rp${n}.`;
    } else {
      b = pilihAcak(acak, [2, 3, 4, 5, 6, 8] as const);
      a = acakBulat(acak, 1, b - 1);
      while (fpb(a, b) !== 1) a = acakBulat(acak, 1, b - 1);
      N = b * acakBulat(acak, 2, 12);
      if (jenis === 'kelereng') {
        tanya = `Budi punya ${N} kelereng. ${a}/${b} dari kelerengnya berwarna biru. Ada berapa kelereng biru?`;
        satuan = 'kelereng';
        diketahui = [`Kelereng Budi: ${N} butir.`, `Yang berwarna biru: ${a}/${b} dari semuanya.`];
        ditanya = 'Ada berapa kelereng biru?';
        jadi = (n) => `Jadi, ada ${n} kelereng biru.`;
      } else if (jenis === 'kue') {
        tanya = `Ibu membuat ${N} kue nastar. ${a}/${b} dari kue itu dibagikan ke tetangga. Berapa kue yang dibagikan?`;
        satuan = 'kue';
        diketahui = [`Kue nastar buatan Ibu: ${N} kue.`, `Yang dibagikan ke tetangga: ${a}/${b} dari semuanya.`];
        ditanya = 'Berapa kue yang dibagikan?';
        jadi = (n) => `Jadi, ada ${n} kue nastar yang dibagikan ke tetangga.`;
      } else {
        tanya = `Di kelas ada ${N} siswa. ${a}/${b} dari mereka ikut pramuka. Berapa siswa yang ikut pramuka?`;
        satuan = 'siswa';
        diketahui = [`Siswa di kelas: ${N} orang.`, `Yang ikut pramuka: ${a}/${b} dari mereka.`];
        ditanya = 'Berapa siswa yang ikut pramuka?';
        jadi = (n) => `Jadi, ada ${n} siswa yang ikut pramuka.`;
      }
    }
    const satu = N / b;
    const hasil = a * satu;
    const tulis = (n: number) => (jenis === 'uang' ? rupiah(n) : `${n} ${satuan}`);
    return {
      tanya,
      jawab: String(hasil),
      cocok: cocokBulatRupiah(hasil),
      petunjuk: (m) => diagnosisDari(a, b, N, m),
      penjelasan: `"${a}/${b} dari ${N}": ${N} ÷ ${b} = ${satu}, lalu ${a} × ${satu} = ${hasil}. Jadi ${tulis(hasil)}.`,
      format: jenis === 'uang' ? 'jawab dengan angka saja, mis. 120000' : 'jawab dengan angka saja',
      masukan: 'angka',
      pahami: { diketahui, ditanya },
      cara: (() => {
        const f = (n: number) => n.toLocaleString('id-ID');
        const cara: Cara[] = [
          {
            judul: 'Bagi dulu, baru kali',
            langkah: [`Kata "dari" artinya kali: ${a}/${b} × ${f(N)}.`, `Bagi dulu dengan penyebut: ${f(N)} ÷ ${b} = ${f(satu)}.`, `Kali dengan pembilang: ${a} × ${f(satu)} = ${f(hasil)}.`],
          },
          { judul: 'Kali dulu, baru bagi', langkah: [`${a}/${b} × ${f(N)} = ${a} × ${f(N)} ÷ ${b}.`, `${a} × ${f(N)} = ${f(a * N)}.`, `${f(a * N)} ÷ ${b} = ${f(hasil)}.`] },
        ];
        const persen = PERSEN[b];
        if (persen) {
          const p = persen * a;
          cara.push({ judul: 'Lewat persen', langkah: [`${a}/${b} = ${p}%, artinya ${p} dari setiap 100.`, `${p}% dari ${f(N)} = ${p} × ${f(N)} ÷ 100.`, `${p} × ${f(N)} = ${f(p * N)}, lalu ÷ 100 = ${f(hasil)}.`] });
        }
        return denganJadi(cara, jadi(f(hasil)));
      })(),
    };
  },
  'dari-bilangan-jebakan': (acak) => {
    let a = 2;
    let b = 3;
    do {
      b = pilihAcak(acak, [3, 4, 5, 6, 8, 10] as const);
      a = acakBulat(acak, 2, b - 1);
    } while (a * a === b || fpb(a, b) !== 1);
    const L = kpk(a, b);
    const N = L * acakBulat(acak, 1, Math.max(1, Math.floor(120 / L)));
    const satu = N / b;
    const hasil = a * satu;
    return {
      tanya: `Berapa ${a}/${b} dari ${N}?`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) => diagnosisDari(a, b, N, m),
      penjelasan: `Yang membagi adalah penyebut (bawah): ${N} ÷ ${b} = ${satu}. Pembilang (atas) menghitung berapa bagian yang diambil: ${a} × ${satu} = ${hasil}.`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      jebakan: true,
      cara: [
        { judul: 'Bagi dulu, baru kali', langkah: [`Penyebut ${b} = dibagi jadi ${b} bagian: ${N} ÷ ${b} = ${satu}.`, `Pembilang ${a} = ambil ${a} bagian: ${a} × ${satu} = ${hasil}.`] },
        ...soalDari(a, b, N).cara.slice(1),
      ],
    };
  },

  /* ---------------- penjumlahan-pecahan ---------------- */
  'tambah-pecahan': (acak) => {
    const [b, d] = pilihAcak(acak, [[2, 4], [3, 6], [4, 6], [2, 3], [3, 4], [6, 8], [4, 8], [5, 10], [2, 5], [6, 9]] as const);
    const a = acakBulat(acak, 1, b - 1);
    const c = acakBulat(acak, 1, d - 1);
    const h = hitung('+', a, b, c, d);
    const m = hitungMentah('+', a, b, c, d);
    return {
      tanya: `Berapa ${a}/${b} + ${c}/${d}?`,
      jawab: teksPecahan(h.a, h.b) + (h.a > h.b && h.b > 1 ? ` (= ${teksCampuran(h.a, h.b)})` : ''),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) => (samaDengan(x, a + c, b + d) ? `Atas ditambah atas, bawah ditambah bawah? Itu jebakan! Samakan penyebutnya dulu (KPK = ${m.b}).` : null),
      penjelasan: `KPK(${b}, ${d}) = ${m.b}. ${(a * m.b) / b}/${m.b} + ${(c * m.b) / d}/${m.b} = ${m.a}/${m.b}${fpb(m.a, m.b) > 1 ? `, disederhanakan dengan FPB ${fpb(m.a, m.b)} jadi ${teksPecahan(h.a, h.b)}` : ''}.`,
      format: `${FORMAT} atau ${FORMAT_CAMPURAN}`,
      masukan: 'campuran',
      cara: caraHitung('+', a, b, c, d),
    };
  },
  'tambah-jebakan': (acak) => {
    const [b, d] = kocok(acak, [acakBulat(acak, 2, 3), acakBulat(acak, 4, 7)]);
    const [a, c] = [1, 1];
    const h = hitung('+', a, b, c, d);
    const m = hitungMentah('+', a, b, c, d);
    return {
      tanya: `Berapa ${a}/${b} + ${c}/${d}?`,
      jawab: teksPecahan(h.a, h.b),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) =>
        samaDengan(x, a + c, b + d)
          ? `${a + c}/${b + d} malah lebih kecil dari ${a}/${Math.min(b, d)} saja, padahal kita menambah! Potongan per ${b} dan per ${d} beda ukuran: samakan dulu penyebutnya.`
          : null,
      penjelasan: `KPK(${b}, ${d}) = ${m.b}. ${a}/${b} + ${c}/${d} = ${(a * m.b) / b}/${m.b} + ${(c * m.b) / d}/${m.b} = ${m.a}/${m.b}${m.b !== h.b ? ` = ${teksPecahan(h.a, h.b)}` : ''}.`,
      format: FORMAT,
      masukan: 'pecahan',
      cara: caraHitung('+', a, b, c, d),
      jebakan: true,
    };
  },
  'kurang-pecahan': (acak) => {
    let p = acakPecahan(acak, 2, 9);
    let q = acakPecahan(acak, 2, 9);
    while (bandingkan(p.a, p.b, q.a, q.b) <= 0 || p.b === q.b) {
      p = acakPecahan(acak, 2, 9);
      q = acakPecahan(acak, 2, 9);
    }
    const h = hitung('−', p.a, p.b, q.a, q.b);
    const m = hitungMentah('−', p.a, p.b, q.a, q.b);
    return {
      tanya: `Berapa ${p.a}/${p.b} − ${q.a}/${q.b}?`,
      jawab: teksPecahan(h.a, h.b),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) =>
        p.b !== q.b && p.a >= q.a && p.b > q.b && samaDengan(x, p.a - q.a, p.b - q.b)
          ? 'Bawah dikurang bawah? Penyebut bukan banyak potongan yang diambil, melainkan ukuran potongannya. Samakan dulu.'
          : null,
      penjelasan: `KPK(${p.b}, ${q.b}) = ${m.b}. ${(p.a * m.b) / p.b}/${m.b} − ${(q.a * m.b) / q.b}/${m.b} = ${m.a}/${m.b}${h.b !== m.b ? ` = ${teksPecahan(h.a, h.b)}` : ''}.`,
      format: FORMAT,
      masukan: 'pecahan',
      cara: caraHitung('−', p.a, p.b, q.a, q.b),
    };
  },
  'tambah-cerita': (acak) => {
    const [p, q] = pilihAcak(acak, [
      [{ a: 3, b: 4 }, { a: 1, b: 3 }],
      [{ a: 7, b: 8 }, { a: 1, b: 2 }],
      [{ a: 5, b: 6 }, { a: 1, b: 4 }],
      [{ a: 2, b: 3 }, { a: 1, b: 4 }],
      [{ a: 1, b: 2 }, { a: 1, b: 5 }],
      [{ a: 4, b: 5 }, { a: 1, b: 2 }],
    ] as const);
    const kue = acak() < 0.5;
    const op = kue ? '+' : '−';
    const h = hitung(op, p.a, p.b, q.a, q.b);
    return {
      tanya: kue
        ? `Resep kue butuh ${p.a}/${p.b} kg terigu untuk adonan dan ${q.a}/${q.b} kg untuk taburan. Berapa kg terigu seluruhnya?`
        : `Tangki bensin motor terisi ${p.a}/${p.b} bagian. Setelah perjalanan ke rumah nenek, terpakai ${q.a}/${q.b} tangki. Berapa bagian tangki yang tersisa?`,
      jawab: teksPecahan(h.a, h.b) + (h.a > h.b ? ` (= ${teksCampuran(h.a, h.b)})` : ''),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) => (samaDengan(x, kue ? p.a + q.a : p.a - q.a, kue ? p.b + q.b : p.b - q.b) ? 'Samakan penyebutnya dulu sebelum menghitung.' : null),
      penjelasan: `${p.a}/${p.b} ${op} ${q.a}/${q.b}: samakan penyebut jadi ${kpk(p.b, q.b)}, hasilnya ${teksPecahan(h.a, h.b)}.`,
      format: kue ? `${FORMAT} atau ${FORMAT_CAMPURAN}` : FORMAT,
      masukan: kue ? 'campuran' : 'pecahan',
      pahami: kue
        ? { diketahui: [`Terigu untuk adonan: ${p.a}/${p.b} kg.`, `Terigu untuk taburan: ${q.a}/${q.b} kg.`], ditanya: 'Berapa kg terigu seluruhnya?' }
        : { diketahui: [`Isi tangki mula-mula: ${p.a}/${p.b} bagian.`, `Terpakai di perjalanan: ${q.a}/${q.b} tangki.`], ditanya: 'Berapa bagian tangki yang tersisa?' },
      cara: denganJadi(
        caraHitung(op, p.a, p.b, q.a, q.b, [kue ? `Seluruhnya artinya dijumlah: ${p.a}/${p.b} + ${q.a}/${q.b}.` : `Tersisa artinya dikurang: ${p.a}/${p.b} − ${q.a}/${q.b}.`]),
        kue
          ? `Jadi, terigu seluruhnya ${teksPecahan(h.a, h.b)}${h.a > h.b ? ` (= ${teksCampuran(h.a, h.b)})` : ''} kg.`
          : `Jadi, bensin yang tersisa ${teksPecahan(h.a, h.b)} tangki.`,
      ),
    };
  },

  /* ---------------- perkalian-pecahan ---------------- */
  'kali-pecahan': (acak) => {
    const p = acakPecahan(acak, 2, 6);
    const q = acakPecahan(acak, 2, 6);
    const h = hitung('×', p.a, p.b, q.a, q.b);
    return {
      tanya: `Berapa ${p.a}/${p.b} × ${q.a}/${q.b}?`,
      jawab: teksPecahan(h.a, h.b),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) =>
        bandingkan(p.a * q.b, p.b * q.a, h.a, h.b) !== 0 && samaDengan(x, p.a * q.b, p.b * q.a)
          ? 'Itu kali silang (cara membagi). Untuk perkalian cukup atas × atas, bawah × bawah.'
          : null,
      penjelasan: `Atas × atas: ${p.a} × ${q.a} = ${p.a * q.a}. Bawah × bawah: ${p.b} × ${q.b} = ${p.b * q.b}. ${p.a * q.a}/${p.b * q.b}${fpb(p.a * q.a, p.b * q.b) > 1 ? `, disederhanakan dengan FPB ${fpb(p.a * q.a, p.b * q.b)} jadi ${teksPecahan(h.a, h.b)}` : ''}.`,
      format: FORMAT,
      masukan: 'pecahan',
      cara: caraHitung('×', p.a, p.b, q.a, q.b),
    };
  },
  'kali-membesar': (acak) => {
    const { a, b } = acakPecahan(acak, 2, 5);
    const N = pilihAcak(acak, [12, 20, 30, 60] as const);
    const besar = acak() < 0.3;
    const [x, y] = besar ? [b + a, b] : [a, b];
    return {
      tanya: `Tanpa menghitung: hasil ${x}/${y} × ${N} lebih besar atau lebih kecil dari ${N}?`,
      jawab: besar ? 'lebih besar' : 'lebih kecil',
      pilihan: ['lebih besar', 'lebih kecil', 'sama dengan'],
      cocok: cocokTeks(besar ? 'lebih besar' : 'lebih kecil'),
      petunjuk: (m) =>
        !besar && m === 'lebih besar'
          ? `Perkalian tidak selalu memperbesar! ${x}/${y} × ${N} artinya ${x}/${y} BAGIAN dari ${N}, dan ${x}/${y} kurang dari 1. Sama seperti 1/2 × 1/2 = 1/4, lebih kecil.`
          : besar && m === 'lebih kecil'
            ? `${x}/${y} lebih dari 1, jadi hasilnya lebih dari ${N}.`
            : null,
      penjelasan: `${x}/${y} × ${N} = ${teksCampuran((x * N) / fpb(x * N, y), y / fpb(x * N, y))}. Dikali bilangan ${besar ? 'lebih dari 1 → membesar' : 'kurang dari 1 → mengecil'}.`,
      jebakan: !besar,
      cara: (() => {
        const g = fpb(x * N, y);
        const hasil = teksCampuran((x * N) / g, y / g);
        const jawab = besar ? 'lebih besar' : 'lebih kecil';
        return [
          {
            judul: 'Bandingkan pengali dengan 1',
            langkah: [
              besar ? `${x}/${y}: pembilang ${x} lebih besar dari penyebut ${y}, jadi ${x}/${y} lebih dari 1.` : `${x}/${y}: pembilang ${x} lebih kecil dari penyebut ${y}, jadi ${x}/${y} kurang dari 1.`,
              `Dikali bilangan ${besar ? 'lebih dari 1, hasilnya membesar' : 'kurang dari 1, hasilnya mengecil'}. Jawabannya: ${jawab}.`,
            ],
          },
          {
            judul: 'Arti "dari"',
            langkah: besar
              ? [`${x}/${y} = 1 + ${a}/${y}.`, `Jadi ${x}/${y} × ${N} = ${N} utuh ditambah ${a}/${y} dari ${N} lagi.`, `Pasti lebih dari ${N}. Jawabannya: ${jawab}.`]
              : [`${x}/${y} × ${N} artinya ${x}/${y} dari ${N}: hanya ${x} dari ${y} bagian ${N}.`, `Sebagian saja, tidak sampai seluruh ${N}. Jawabannya: ${jawab}.`],
          },
          {
            judul: 'Hitung untuk mengecek',
            langkah: [`${x}/${y} × ${N} = ${x} × ${N} ÷ ${y} = ${x * N} ÷ ${y} = ${hasil}.`, `${hasil} ${besar ? '>' : '<'} ${N}, cocok: ${jawab} ✓.`],
          },
        ];
      })(),
    };
  },
  'kali-cerita': (acak) => {
    const [p, q, kisah, cerita] = pilihAcak(acak, [
      [
        { a: 1, b: 2 },
        { a: 3, b: 4 },
        'Resep kue butuh 3/4 gelas gula. Kamu hanya membuat 1/2 resep. Berapa gelas gula yang kamu pakai?',
        { diketahui: ['Satu resep butuh 3/4 gelas gula.', 'Yang dibuat hanya 1/2 resep.'], ditanya: 'Berapa gelas gula yang kamu pakai?', jadi: (h: string) => `Jadi, gula yang kamu pakai ${h} gelas.` },
      ],
      [
        { a: 2, b: 3 },
        { a: 1, b: 2 },
        'Tersisa 1/2 martabak. Kakak makan 2/3 dari sisa itu. Berapa bagian martabak utuh yang kakak makan?',
        { diketahui: ['Sisa martabak: 1/2.', 'Kakak makan 2/3 dari sisa itu.'], ditanya: 'Berapa bagian martabak utuh yang kakak makan?', jadi: (h: string) => `Jadi, kakak makan ${h} martabak utuh.` },
      ],
      [
        { a: 3, b: 4 },
        { a: 2, b: 3 },
        'Cokelat batangan tinggal 2/3. Kamu bagikan 3/4 dari sisa itu ke teman. Berapa bagian cokelat utuh yang kamu bagikan?',
        { diketahui: ['Sisa cokelat: 2/3 batang.', 'Yang dibagikan: 3/4 dari sisa itu.'], ditanya: 'Berapa bagian cokelat utuh yang kamu bagikan?', jadi: (h: string) => `Jadi, cokelat yang kamu bagikan ${h} batang utuh.` },
      ],
      [
        { a: 1, b: 3 },
        { a: 3, b: 5 },
        'Tangki motor berisi 3/5 bagian. Perjalanan ke sekolah memakai 1/3 dari isi itu. Berapa bagian tangki yang terpakai?',
        { diketahui: ['Isi tangki: 3/5 bagian.', 'Terpakai 1/3 dari isi itu.'], ditanya: 'Berapa bagian tangki yang terpakai?', jadi: (h: string) => `Jadi, bensin yang terpakai ${h} tangki.` },
      ],
      [
        { a: 1, b: 4 },
        { a: 2, b: 3 },
        'Sebidang kebun 2/3 ditanami cabai. 1/4 dari bagian cabai itu sudah dipanen. Berapa bagian kebun yang sudah dipanen?',
        { diketahui: ['Bagian kebun yang ditanami cabai: 2/3.', 'Sudah dipanen 1/4 dari bagian cabai itu.'], ditanya: 'Berapa bagian kebun yang sudah dipanen?', jadi: (h: string) => `Jadi, ${h} bagian kebun sudah dipanen.` },
      ],
    ] as const);
    const h = hitung('×', p.a, p.b, q.a, q.b);
    return {
      tanya: kisah,
      jawab: teksPecahan(h.a, h.b),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) => (samaDengan(x, p.a * q.b + q.a * p.b, p.b * q.b) ? `"${p.a}/${p.b} dari" artinya dikali, bukan ditambah.` : null),
      penjelasan: `"${p.a}/${p.b} dari ${q.a}/${q.b}" = ${p.a}/${p.b} × ${q.a}/${q.b} = ${p.a * q.a}/${p.b * q.b}${fpb(p.a * q.a, p.b * q.b) > 1 ? ` = ${teksPecahan(h.a, h.b)}` : ''}.`,
      format: FORMAT,
      masukan: 'pecahan',
      pahami: { diketahui: [...cerita.diketahui], ditanya: cerita.ditanya },
      cara: denganJadi(caraHitung('×', p.a, p.b, q.a, q.b, [`Kata "dari" artinya kali: ${p.a}/${p.b} × ${q.a}/${q.b}.`]), cerita.jadi(teksPecahan(h.a, h.b))),
    };
  },

  /* ---------------- pembagian-pecahan ---------------- */
  'bagi-pecahan': (acak) => {
    const p = acakPecahan(acak, 2, 6);
    const q = acakPecahan(acak, 2, 6);
    const h = hitung('÷', p.a, p.b, q.a, q.b);
    return {
      tanya: `Berapa ${p.a}/${p.b} ÷ ${q.a}/${q.b}?`,
      jawab: teksPecahan(h.a, h.b) + (h.a > h.b && h.b > 1 ? ` (= ${teksCampuran(h.a, h.b)})` : ''),
      cocok: cocokNilai(h.a / h.b),
      petunjuk: (x) =>
        bandingkan(p.a * q.a, p.b * q.b, h.a, h.b) !== 0 && samaDengan(x, p.a * q.a, p.b * q.b)
          ? `Itu hasil perkalian. Untuk membagi, balik dulu pecahan pembaginya: ${q.a}/${q.b} jadi ${q.b}/${q.a}.`
          : bandingkan(p.b * q.a, p.a * q.b, h.a, h.b) !== 0 && samaDengan(x, p.b * q.a, p.a * q.b)
            ? `Yang dibalik pecahan KEDUA (pembagi), bukan yang pertama.`
            : null,
      penjelasan: `${p.a}/${p.b} × ${q.b}/${q.a} = ${p.a * q.b}/${p.b * q.a}${fpb(p.a * q.b, p.b * q.a) > 1 ? ` = ${teksPecahan(h.a, h.b)}` : ''}.`,
      format: `${FORMAT} atau ${FORMAT_CAMPURAN}`,
      masukan: 'campuran',
      cara: caraHitung('÷', p.a, p.b, q.a, q.b),
    };
  },
  'bagi-membesar': (acak) => {
    const n = acakBulat(acak, 2, 6);
    const k = acakBulat(acak, 2, 4);
    return {
      tanya: `Berapa ${n} ÷ 1/${k}?`,
      jawab: String(n * k),
      cocok: cocokNilai(n * k),
      petunjuk: (x) =>
        samaDengan(x, n, k)
          ? `Membagi dengan 1/${k} BUKAN membagi ${k}. Pertanyaannya: ada berapa potongan 1/${k} di dalam ${n} utuh? Tiap utuh ada ${k}.`
          : null,
      penjelasan: `Tiap utuh berisi ${k} potong 1/${k}. ${n} utuh berisi ${n} × ${k} = ${n * k} potong. Hasilnya lebih BESAR dari ${n}!`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      cara: [
        { judul: 'Ada berapa potong?', langkah: [`Pertanyaannya: ada berapa potong 1/${k} di dalam ${n} utuh?`, `Tiap utuh berisi ${k} potong 1/${k}.`, `${n} × ${k} = ${n * k}.`] },
        { judul: 'Kali kebalikan', langkah: [`Balik pembaginya: 1/${k} menjadi ${k}/1 = ${k}. Tanda ÷ menjadi ×.`, `${n} × ${k} = ${n * k}.`] },
        { judul: 'Cek dengan perkalian', langkah: [`Kalau ${n} ÷ 1/${k} = ${n * k}, maka ${n * k} × 1/${k} harus kembali ke ${n}.`, `${n * k} × 1/${k} = ${n * k}/${k} = ${n} ✓.`] },
      ],
      jebakan: true,
    };
  },
  'bagi-cerita': (acak) => {
    const [q, kisah] = pilihAcak(acak, [
      [{ a: 1, b: 4 }, ['liter es teh', 'gelas berisi 1/4 liter', 'gelas']],
      [{ a: 1, b: 2 }, ['kg gula', 'plastik berisi 1/2 kg', 'plastik']],
      [{ a: 3, b: 4 }, ['meter pita', 'potongan 3/4 meter', 'potongan']],
      [{ a: 2, b: 3 }, ['loyang kue', 'kotak berisi 2/3 loyang', 'kotak']],
    ] as const);
    const n = acakBulat(acak, 2, 8);
    const total = { a: n * q.a, b: q.b };
    const g = fpb(total.a, total.b);
    const [ta, tb] = [total.a / g, total.b / g];
    return {
      tanya: `Ada ${teksCampuran(ta, tb)} ${kisah[0]}. Semuanya dibagi ke ${kisah[1]}. Berapa ${kisah[2]} yang terisi?`,
      jawab: String(n),
      cocok: cocokNilai(n),
      petunjuk: (x) => (samaDengan(x, ta * q.a, tb * q.b) ? `Itu hasil perkalian. Kita mencari ada berapa ${q.a}/${q.b} di dalam ${teksPecahan(ta, tb)}: itu pembagian.` : null),
      penjelasan: `${teksPecahan(ta, tb)} ÷ ${q.a}/${q.b} = ${teksPecahan(ta, tb)} × ${q.b}/${q.a} = ${n}.`,
      format: 'jawab dengan angka saja',
      masukan: 'angka',
      pahami: {
        diketahui: [`Seluruhnya ada ${teksCampuran(ta, tb)} ${kisah[0]}.`, `Setiap ${kisah[2]} diisi ${q.a}/${q.b} ${kisah[0].split(' ')[0]}.`],
        ditanya: `Berapa ${kisah[2]} yang terisi?`,
      },
      cara: (() => {
        const T = kpk(tb, q.b);
        const [p1, p2] = [(ta * T) / tb, (q.a * T) / q.b];
        const satuan = kisah[0].split(' ')[0];
        const kali = n * q.a;
        return denganJadi(
          [
            {
              judul: 'Kali kebalikan',
              langkah: [
                ...(ta > tb && tb > 1 ? [`Ubah dulu ke pecahan biasa: ${teksCampuran(ta, tb)} = ${ta}/${tb}.`] : tb === 1 ? [`Tulis ${ta} sebagai pecahan: ${ta} = ${ta}/1.`] : []),
                `Kita mencari ada berapa ${q.a}/${q.b} di dalam ${teksPecahan(ta, tb)}: itu pembagian.`,
                ...langkahHitung('÷', ta, tb, q.a, q.b),
              ],
            },
            {
              judul: 'Hitung potongan',
              langkah: [
                `Samakan penyebut jadi ${T}: seluruhnya ${teksPecahan(ta, tb)}${tb === T ? '' : ` = ${p1}/${T}`} ${satuan}, satu ${kisah[2]} ${q.a}/${q.b}${q.b === T ? '' : ` = ${p2}/${T}`} ${satuan}.`,
                `Artinya ada ${p1} potong berukuran 1/${T}, dan satu ${kisah[2]} butuh ${p2} potong.`,
                `${p1} ÷ ${p2} = ${n}.`,
              ],
            },
            {
              judul: 'Cek dengan perkalian',
              langkah: [
                `Coba ${n} ${kisah[2]}: ${n} × ${q.a}/${q.b} = ${kali}/${q.b}${`${kali}/${q.b}` !== teksCampuran(ta, tb) ? ` = ${teksCampuran(ta, tb)}` : ''} ${satuan}.`,
                `Pas sama dengan seluruhnya (${teksCampuran(ta, tb)} ${satuan}) ✓.`,
              ],
            },
          ],
          `Jadi, ada ${n} ${kisah[2]} yang terisi.`,
        );
      })(),
    };
  },
};

/** Dipakai tes: daftar kunci per unit. */
export const KUNCI_PER_UNIT: Record<string, string[]> = {
  'makna-pecahan': ['makna-pecahan-bagian', 'makna-pecahan-sisa', 'makna-pecahan-adil'],
  'pecahan-garis-bilangan': ['garis-letak', 'garis-antara', 'garis-dekat-nol'],
  'pecahan-senilai': ['senilai-pembilang', 'senilai-penyebut', 'senilai-tambah'],
  'menyederhanakan-pecahan': ['sederhana-fpb', 'sederhana-cari-fpb', 'sederhana-setengah-jalan', 'sederhana-cerita'],
  'menyamakan-penyebut': ['samakan-kpk', 'samakan-pembilang'],
  'membandingkan-pecahan': ['banding-penyebut', 'banding-tanda', 'banding-cerita'],
  'pecahan-campuran': ['campuran-ke-biasa', 'campuran-dari-biasa', 'campuran-jebakan', 'campuran-hitung'],
  'pecahan-dari-bilangan': ['dari-bilangan', 'dari-bilangan-cerita', 'dari-bilangan-jebakan'],
  'penjumlahan-pecahan': ['tambah-pecahan', 'tambah-jebakan', 'kurang-pecahan', 'tambah-cerita'],
  'perkalian-pecahan': ['kali-pecahan', 'kali-membesar', 'kali-cerita'],
  'pembagian-pecahan': ['bagi-pecahan', 'bagi-membesar', 'bagi-cerita'],
};
