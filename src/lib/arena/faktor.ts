/**
 * Arena latihan: Arena faktor & kelipatan. Lihat docs/SPEC.md F9 (dan F6 untuk aturan "banyak cara").
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 * Semua fungsi di sini murni: keacakan hanya lewat parameter `r` / `acak`.
 */
import { acakBulat, adalahPrima, daftarFaktor, faktorisasiPrima, fpb, kpk, pilihAcak } from '../matematika.ts';
import { kelompokPangkat, pasanganFaktor, tulisPangkat } from '../faktor-akar.ts';
import { cocokTeks, kocok, type Cara, type Pahami, type Soal } from '../soal/jenis.ts';
import { angka, type BabArena, type ModeArena } from './jenis.ts';

/* ------------------------------------------------------------ bantuan umum */

const YA_TIDAK = ['Ya', 'Tidak'];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Bilangan prima sampai 100 (cukup untuk menguji bilangan sampai 10.000). */
const PRIMA = Array.from({ length: 100 }, (_, i) => i + 1).filter(adalahPrima);

export const kpkBanyak = (xs: number[]) => xs.reduce((k, x) => kpk(k, x));
export const fpbBanyak = (xs: number[]) => xs.reduce((g, x) => fpb(g, x));

/** [12, 18] → "12 dan 18"; [4, 6, 9] → "4, 6, dan 9". */
const gabung = (xs: (number | string)[]) =>
  xs.length === 1 ? `${xs[0]}` : xs.length === 2 ? `${xs[0]} dan ${xs[1]}` : `${xs.slice(0, -1).join(', ')}, dan ${xs.at(-1)}`;

/** Bilangan bulat dari jawaban siswa: "1200", "1.200", "1 200", "12,0", atau "24 menit". null bila tidak terbaca. */
export function bacaBulat(m: string): number | null {
  let t = m.trim().replace(/\s*[a-zA-Z][a-zA-Z\s]*\.?$/, '').replace(/\s+/g, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  t = t.replace(/[.,]0+$/, '');
  return /^\d+$/.test(t) ? Number(t) : null;
}
const cocokBulat = (x: number) => (m: string) => bacaBulat(m) === x;

/** Daftar bilangan: "1, 2, 3 dan 6" atau "1 2 3 6" → [1, 2, 3, 6]. null bila ada yang bukan bilangan bulat. */
export function bacaDaftar(m: string): number[] | null {
  const bag = m.replace(/\bdan\b/gi, ',').split(/[,;\s]+/).filter(Boolean);
  if (!bag.length) return null;
  const hasil: number[] = [];
  for (const b of bag) {
    if (!/^\d+$/.test(b)) return null;
    hasil.push(Number(b));
  }
  return hasil;
}

/**
 * Faktorisasi yang ditulis siswa → daftar kepingan (pangkat dijabarkan).
 * Menerima "2^3 x 3", "2³ × 3", "2 x 2 x 2 x 3", "2.2.2.3", "2*2*2*3", "2 2 2 3".
 */
export function bacaFaktorisasi(m: string): number[] | null {
  const t = m.trim().replace(/\s*\^\s*/g, '^').replace(/[×xX*·.]/g, ' ');
  const bag = t.split(/\s+/).filter(Boolean);
  if (!bag.length || bag.length > 40) return null;
  const hasil: number[] = [];
  for (const b of bag) {
    const r = b.match(/^(\d+)(?:\^(\d+)|([⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/);
    if (!r) return null;
    const e = r[2] ? Number(r[2]) : r[3] ? Number([...r[3]].map((c) => SUP.indexOf(c)).join('')) : 1;
    if (e < 1 || e > 40) return null;
    for (let i = 0; i < e; i++) hasil.push(Number(r[1]));
  }
  return hasil.length > 40 ? null : hasil;
}

const kali = (xs: number[]) => xs.reduce((p, x) => p * x, 1);

/** [2, 2, 3] → "2 × 2 × 3 = 2² × 3"; [2, 3] → "2 × 3" (bentuk pangkat tidak diulang bila sama). */
function jabarPangkat(fp: number[]): string {
  const jabar = fp.join(' × ');
  const pangkat = tulisPangkat(fp);
  return jabar === pangkat ? jabar : `${jabar} = ${pangkat}`;
}

/** "12 = 2 × 2 × 3 = 2² × 3", atau "7 sudah prima." */
function uraikan(n: number): string {
  const fp = faktorisasiPrima(n);
  if (fp.length === 1) return `${n} sudah prima.`;
  const jabar = fp.join(' × ');
  const pangkat = tulisPangkat(fp);
  return jabar === pangkat ? `${n} = ${jabar}` : `${n} = ${jabar} = ${pangkat}`;
}

const petaPangkat = (n: number) => new Map(kelompokPangkat(n));

/** Suku [p, e] → "2³ × 3 = 8 × 3 = 24" (bagian yang sama tidak diulang). */
function kaliSuku(suku: [number, number][]): string {
  if (suku.length === 0) return '1';
  const tulis = suku.map(([p, e]) => tulisPangkat(Array(e).fill(p))).join(' × ');
  const nilai = suku.map(([p, e]) => p ** e);
  const hasil = kali(nilai);
  const tengah = nilai.join(' × ');
  return [tulis, ...(tengah !== tulis ? [tengah] : []), ...(String(hasil) !== tengah ? [String(hasil)] : [])].join(' = ');
}

/** Kelipatan a sampai kelipatan ke-m; bila panjang, bagian tengahnya diganti "…". */
function kelipatanTeks(a: number, m: number): string {
  if (m <= 8) return Array.from({ length: m }, (_, i) => a * (i + 1)).join(', ');
  return [a, 2 * a, 3 * a, 4 * a, '…', a * (m - 1), a * m].join(', ');
}

/** Jam "HH.MM" dari menit sejak tengah malam. */
const jamMenit = (menit: number) => `${String(Math.floor(menit / 60) % 24).padStart(2, '0')}.${String(menit % 60).padStart(2, '0')}`;

const pilihanYaTidak = (benar: boolean) => ({ jawab: benar ? 'Ya' : 'Tidak', cocok: cocokTeks(benar ? 'Ya' : 'Tidak'), pilihan: YA_TIDAK });

/* ------------------------------------------------------------ langkah KPK dan FPB (2 atau 3 bilangan) */

function caraKpkDaftar(xs: number[]): string[] {
  const k = kpkBanyak(xs);
  const besar = Math.max(...xs);
  const kecil = Math.min(...xs);
  if (xs.length === 2 && k / kecil <= 8) {
    return [...xs.map((x) => `Kelipatan ${x}: ${kelipatanTeks(x, k / x)}, …`), `Bilangan pertama yang muncul di kedua daftar adalah ${k}. Itulah KPK-nya.`];
  }
  const lain = [...xs];
  lain.splice(lain.indexOf(besar), 1);
  return [
    `Supaya daftarnya pendek, tulis kelipatan bilangan terbesar saja, ${besar}: ${kelipatanTeks(besar, k / besar)}, …`,
    `Cek satu per satu, mana yang juga habis dibagi ${gabung(lain)}.`,
    `Yang pertama lolos adalah ${k} (${lain.map((x) => `${k} ÷ ${x} = ${k / x}`).join(', ')}). Itulah KPK-nya.`,
  ];
}

function caraKpkPrima(xs: number[]): string[] {
  const peta = xs.map(petaPangkat);
  const prima = [...new Set(peta.flatMap((p) => [...p.keys()]))].sort((x, y) => x - y);
  const suku = prima.map((p) => [p, Math.max(...peta.map((m) => m.get(p) ?? 0))] as [number, number]);
  const asal = suku.map(([p, e]) => `${tulisPangkat(Array(e).fill(p))} (dari ${xs[peta.findIndex((m) => m.get(p) === e)]})`);
  return [
    'Tulis faktorisasi prima tiap bilangan (boleh pakai pohon faktor):',
    ...xs.map(uraikan),
    `Ambil SEMUA faktor prima yang muncul, masing-masing dengan pangkat terbesar: ${asal.join(', ')}.`,
    `KPK = ${kaliSuku(suku)}.`,
  ];
}

function caraKpkTabel(xs: number[]): string[] {
  const langkah = ['Bagi semua bilangan dengan bilangan prima. Yang tidak habis dibagi diturunkan saja.'];
  const pembagi: number[] = [];
  let baris = [...xs];
  while (baris.some((x) => x > 1)) {
    let p = 2;
    while (baris.every((x) => x % p !== 0)) p++;
    const baru = baris.map((x) => (x % p === 0 ? x / p : x));
    langkah.push(`÷ ${p}:  ${baris.join(', ')} → ${baru.join(', ')}`);
    pembagi.push(p);
    baris = baru;
  }
  langkah.push(`Semuanya sudah 1. KPK = hasil kali semua pembagi: ${pembagi.join(' × ')} = ${kpkBanyak(xs)}.`);
  return langkah;
}

function caraKpkLewatFpb(a: number, b: number): string[] {
  const g = fpb(a, b);
  const k = kpk(a, b);
  return [
    g === 1
      ? `Cari FPB dulu: ${a} dan ${b} tidak punya faktor bersama selain 1, jadi FPB = 1.`
      : `Cari FPB dulu: ${a} = ${g} × ${a / g} dan ${b} = ${g} × ${b / g}, jadi FPB = ${g}.`,
    `Untuk dua bilangan berlaku KPK × FPB = ${a} × ${b}. Jadi KPK = ${a} × ${b} ÷ ${g}.`,
    g === 1 ? `${a} × ${b} = ${k}.` : `Supaya angkanya kecil, bagi dulu: ${a} ÷ ${g} = ${a / g}, lalu ${a / g} × ${b} = ${k}.`,
  ];
}

function caraFpbDaftar(xs: number[]): string[] {
  const g = fpbBanyak(xs);
  const sama = daftarFaktor(Math.min(...xs)).filter((d) => xs.every((x) => x % d === 0));
  return [...xs.map((x) => `Faktor ${x}: ${daftarFaktor(x).join(', ')}.`), `Faktor yang ada di ${xs.length === 2 ? 'kedua' : 'semua'} daftar: ${sama.join(', ')}.`, `Yang terbesar adalah ${g}. Itulah FPB-nya.`];
}

function caraFpbPrima(xs: number[]): string[] {
  const peta = xs.map(petaPangkat);
  const suku = [...peta[0].keys()].filter((p) => peta.every((m) => m.has(p))).map((p) => [p, Math.min(...peta.map((m) => m.get(p)!))] as [number, number]);
  return [
    'Tulis faktorisasi prima tiap bilangan (boleh pakai pohon faktor):',
    ...xs.map(uraikan),
    suku.length
      ? `Ambil faktor prima yang ada di ${xs.length === 2 ? 'keduanya' : 'semuanya'} saja, masing-masing dengan pangkat terkecil: ${suku.map(([p, e]) => tulisPangkat(Array(e).fill(p))).join(', ')}.`
      : 'Tidak ada faktor prima yang dimiliki semuanya, jadi FPB-nya 1.',
    `FPB = ${kaliSuku(suku)}.`,
  ];
}

/** Algoritma Euclid untuk dua bilangan: langkah bagi bersisa. */
function euclid(a: number, b: number): string[] {
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  const langkah: string[] = [];
  while (y) {
    langkah.push(`${x} ÷ ${y} = ${Math.floor(x / y)} sisa ${x % y}`);
    [x, y] = [y, x % y];
  }
  return langkah;
}

function caraFpbEuclid(xs: number[]): string[] {
  const [a, b, c] = xs;
  const g1 = fpb(a, b);
  const langkah = ['Bagi yang besar dengan yang kecil, lalu bagi pembaginya dengan sisanya, terus sampai sisanya 0. Pembagi terakhir = FPB.'];
  if (xs.length === 2) return [...langkah, ...euclid(a, b), `Sisanya sudah 0. Pembagi terakhir, ${g1}, adalah FPB-nya.`];
  return [
    ...langkah,
    `Mulai dari ${a} dan ${b}:`,
    ...euclid(a, b),
    `FPB(${a}, ${b}) = ${g1}. Sekarang cari FPB dari ${g1} dan ${c}:`,
    ...euclid(g1, c),
    `Pembagi terakhir, ${fpb(g1, c)}, adalah FPB dari ketiganya.`,
  ];
}

/* ------------------------------------------------------------ mode: faktor */

/** Susun semua faktor dari faktorisasi prima: kalikan dengan 1, p, p², … untuk tiap prima. */
function caraSusunFaktor(n: number): string[] {
  const l = [uraikan(n), 'Setiap faktor dibentuk dari kepingan prima itu. Mulai dari 1, lalu kalikan dengan pangkat tiap prima:'];
  let daftar = [1];
  for (const [p, e] of kelompokPangkat(n)) {
    const pangkat = Array.from({ length: e + 1 }, (_, i) => p ** i);
    daftar = daftar.flatMap((d) => pangkat.map((q) => d * q));
    l.push(`Kalikan dengan ${pangkat.join(', ')}: ${[...daftar].sort((x, y) => x - y).join(', ')}.`);
  }
  return l;
}

function rumusBanyak(n: number): string {
  const kel = kelompokPangkat(n);
  const f = daftarFaktor(n).length;
  return kel.length === 1
    ? `Pangkatnya ditambah 1: ${kel[0][1]} + 1 = ${f}.`
    : `Setiap pangkat ditambah 1, lalu dikalikan: ${kel.map(([, e]) => `(${e} + 1)`).join(' × ')} = ${kel.map(([, e]) => e + 1).join(' × ')} = ${f}.`;
}

export function soalFaktor(n: number, jenis: 'semua' | 'banyak'): Soal {
  const f = daftarFaktor(n);
  const pas = pasanganFaktor(n);
  const akar = pas.at(-1)![0];
  const kuadrat = akar * akar === n;
  let batas = 1;
  while ((batas + 1) * (batas + 1) <= n) batas++;
  const cariPasangan = [
    `Bagi ${n} dengan 1, 2, 3, … dan catat pasangannya. Cukup sampai ${batas}, karena ${batas + 1} × ${batas + 1} = ${(batas + 1) ** 2} sudah lebih dari ${n}.`,
    `Pasangan yang hasil kalinya ${n}: ${pas.map(([x, y]) => `${x} × ${y}`).join(', ')}.`,
  ];
  const ringkas = `Faktor ${n}: ${f.join(', ')}.`;
  const banyakPasangan = kuadrat
    ? `Ada ${pas.length} pasangan. Tiap pasangan memberi 2 faktor, kecuali ${akar} × ${akar} yang hanya 1 faktor: ${pas.length - 1} × 2 + 1 = ${f.length}.`
    : `Ada ${pas.length} pasangan, masing-masing memberi 2 faktor: ${pas.length} × 2 = ${f.length}.`;
  const cara: Cara[] =
    jenis === 'semua'
      ? [
          { judul: 'Cari pasangan faktor', langkah: [...cariPasangan, `Tulis semua angkanya dari kecil ke besar. ${ringkas}`] },
          { judul: 'Susun dari faktorisasi prima', langkah: [...caraSusunFaktor(n), ringkas] },
          { judul: 'Cek jumlahnya dengan rumus', langkah: [uraikan(n), rumusBanyak(n), `Jadi daftarmu harus berisi tepat ${f.length} bilangan: ${f.join(', ')}.`] },
        ]
      : [
          { judul: 'Cari pasangan faktor', langkah: [...cariPasangan, banyakPasangan] },
          { judul: 'Rumus dari faktorisasi prima', langkah: [uraikan(n), 'Setiap prima boleh dipakai 0 kali sampai sebanyak pangkatnya, jadi ada (pangkat + 1) pilihan untuk tiap prima.', rumusBanyak(n)] },
          { judul: 'Tulis semua lalu hitung', langkah: [...caraSusunFaktor(n), `${ringkas} Dihitung: ada ${f.length}.`] },
        ];
  if (jenis === 'banyak') {
    return {
      tanya: `Ada berapa banyak faktor dari ${n}?`,
      jawab: String(f.length),
      masukan: 'angka',
      cocok: cocokBulat(f.length),
      petunjuk: (m) => {
        const x = bacaBulat(m);
        if (x === null) return null;
        if (x === f.length - 1 || x === f.length - 2) return `Hampir! Jangan lupa 1 dan ${n} sendiri juga faktor dari ${n}.`;
        if (kuadrat && x === f.length + 1) return `${akar} × ${akar} = ${n}: pasangan ini cuma memberi SATU faktor, yaitu ${akar}. Jangan dihitung dua kali.`;
        if (x === pas.length) return `${pas.length} itu banyak pasangannya. Tiap pasangan berisi 2 faktor${kuadrat ? ` (kecuali ${akar} × ${akar})` : ''}.`;
        return null;
      },
      penjelasan: `${ringkas} Jumlahnya ${f.length}.`,
      jebakan: kuadrat,
      cara,
    };
  }
  return {
    tanya: `Tulis semua faktor dari ${n}.`,
    jawab: f.join(', '),
    format: 'Pisahkan dengan koma, mis. 1, 2, 4. Urutannya bebas.',
    cocok: (m) => {
      const d = bacaDaftar(m);
      if (!d) return false;
      const s = new Set(d);
      return s.size === f.length && f.every((x) => s.has(x));
    },
    petunjuk: (m) => {
      const d = bacaDaftar(m);
      if (!d) return 'Tulis bilangannya saja, dipisah koma. Contoh: 1, 2, 4.';
      const s = new Set(d);
      const lebih = [...s].filter((x) => n % x !== 0 || x === 0);
      const kelipatan = lebih.filter((x) => x > n && x % n === 0);
      if (kelipatan.length) return `${gabung(kelipatan)} itu kelipatan ${n}, bukan faktornya. Faktor tidak pernah lebih besar dari ${n}.`;
      if (lebih.length) return `${lebih[0]} bukan faktor ${n}: ${n} ÷ ${lebih[0]} = ${Math.floor(n / lebih[0])} sisa ${n % lebih[0]}.`;
      if (!s.has(1) || !s.has(n)) return `Jangan lupa 1 dan ${n} sendiri juga faktor dari ${n}.`;
      const pasangan = [...s].find((x) => !s.has(n / x));
      if (pasangan) return `Setiap faktor punya pasangan. Pasangan ${pasangan} adalah ${n / pasangan}, karena ${pasangan} × ${n / pasangan} = ${n}.`;
      return `Masih ada yang terlewat. ${n} punya ${f.length} faktor.`;
    },
    penjelasan: `${ringkas} Ada ${f.length} faktor.`,
    cara,
  };
}

/* ------------------------------------------------------------ mode: prima */

function caraPrima(n: number): Cara[] {
  const f = daftarFaktor(n);
  const prima = adalahPrima(n);
  if (n === 1) {
    return [
      { judul: 'Hitung faktornya', langkah: ['Faktor 1 hanya 1 itu sendiri.', 'Bilangan prima harus punya tepat DUA faktor. 1 hanya punya satu.', 'Jadi 1 bukan prima.'] },
      { judul: 'Ingat definisinya', langkah: ['Bilangan prima adalah bilangan LEBIH DARI 1 yang hanya habis dibagi 1 dan dirinya sendiri.', '1 tidak lebih dari 1, jadi sudah gugur sejak awal.', '1 juga bukan komposit. Ia punya golongannya sendiri.'] },
    ];
  }
  if (n === 2) {
    return [
      { judul: 'Hitung faktornya', langkah: ['Faktor 2: 1 dan 2.', 'Tepat dua faktor, jadi 2 prima.'] },
      { judul: 'Kenapa genap tidak masalah', langkah: ['Bilangan genap lain, mis. 4 atau 6, punya faktor 1, 2, dan dirinya sendiri: tiga faktor atau lebih.', 'Untuk 2, faktor "2" itu dirinya sendiri, jadi tidak ada faktor tambahan.', 'Jadi 2 prima, satu-satunya prima yang genap.'] },
    ];
  }
  const cara: Cara[] = [
    {
      judul: 'Hitung faktornya',
      langkah: prima
        ? [`Cari semua faktor ${n}: hanya 1 dan ${n}.`, `Tepat dua faktor, jadi ${n} prima.`]
        : [`Cari semua faktor ${n}: ${f.join(', ')}.`, `Ada ${f.length} faktor, lebih dari dua. Jadi ${n} bukan prima.`],
    },
  ];
  const uji = PRIMA.filter((p) => p * p <= n);
  if (!uji.length) {
    cara.push({ judul: 'Coba bagi dengan prima ≤ √n', langkah: [`Prima terkecil adalah 2, dan 2 × 2 = 4 sudah lebih dari ${n}.`, `Jadi tidak ada yang perlu dicoba. ${n} prima.`] });
    return cara;
  }
  const bagi = [`Cukup coba bagi dengan prima yang kuadratnya tidak lebih dari ${n}: ${uji.join(', ')}.`];
  for (const p of uji) {
    if (n % p === 0) {
      bagi.push(`${n} ÷ ${p} = ${n / p}, habis!`, `Jadi ${n} = ${p} × ${n / p}, punya faktor selain 1 dan ${n}. Bukan prima.`);
      break;
    }
    bagi.push(`${n} ÷ ${p} = ${Math.floor(n / p)} sisa ${n % p}`);
  }
  if (prima) bagi.push(`Tidak ada yang habis. Kalau ${n} bukan prima, pasti ada faktor prima yang kuadratnya ≤ ${n}, dan semuanya sudah dicoba. Jadi ${n} prima.`);
  cara.push({ judul: 'Coba bagi dengan prima ≤ √n', langkah: bagi });

  const angkaN = String(n).split('').map(Number);
  const akhir = n % 10;
  const jumlah = angkaN.reduce((s, d) => s + d, 0);
  const selang = [...angkaN].reverse().reduce((s, d, i) => s + (i % 2 ? -d : d), 0);
  const ciriTeks: Record<number, [boolean, string]> = {
    2: [akhir % 2 === 0, `Ciri 2: angka terakhir ${akhir} ${akhir % 2 === 0 ? 'genap, jadi habis dibagi 2' : 'ganjil, jadi tidak habis dibagi 2'}.`],
    3: [jumlah % 3 === 0, `Ciri 3: jumlah angkanya ${angkaN.join(' + ')} = ${jumlah}, ${jumlah % 3 === 0 ? 'habis' : 'tidak habis'} dibagi 3.`],
    5: [akhir === 0 || akhir === 5, `Ciri 5: angka terakhir ${akhir}${akhir === 0 || akhir === 5 ? ', jadi habis dibagi 5' : ', bukan 0 atau 5, jadi tidak habis dibagi 5'}.`],
    11: [selang % 11 === 0, `Ciri 11: dari kanan, tambah-kurang bergantian ${[...angkaN].reverse().map((d, i) => (i === 0 ? `${d}` : i % 2 ? `− ${d}` : `+ ${d}`)).join(' ')} = ${selang}, ${selang % 11 === 0 ? 'habis' : 'tidak habis'} dibagi 11.`],
  };
  const ciri: string[] = [];
  let ketemu = false;
  for (const p of uji.filter((q) => ciriTeks[q])) {
    const [habis, teks] = ciriTeks[p];
    ciri.push(teks);
    if (habis) {
      ciri.push(`Jadi ${p} adalah faktor ${n}. ${n} bukan prima.`);
      ketemu = true;
      break;
    }
  }
  if (!ketemu) {
    const sisa = uji.filter((q) => !ciriTeks[q]);
    if (sisa.length) {
      ciri.push(`Untuk ${gabung(sisa)} tidak ada ciri yang mudah, jadi bagi langsung:`);
      for (const p of sisa) {
        if (n % p === 0) {
          ciri.push(`${n} ÷ ${p} = ${n / p}, habis! Jadi ${n} bukan prima.`);
          ketemu = true;
          break;
        }
        ciri.push(`${n} ÷ ${p} = ${Math.floor(n / p)} sisa ${n % p}`);
      }
    }
    if (!ketemu) ciri.push(`Tidak habis dibagi ${gabung(uji)}, jadi ${n} prima.`);
  }
  cara.push({ judul: 'Ciri habis dibagi', langkah: ciri });
  return cara;
}

export function soalPrima(n: number, jebakan = false): Soal {
  const prima = adalahPrima(n);
  const f = daftarFaktor(n);
  const p = faktorisasiPrima(n)[0];
  return {
    tanya: `Apakah ${n} bilangan prima?`,
    ...pilihanYaTidak(prima),
    petunjuk: (j) => {
      if (n === 1 && j === 'Ya') return 'Bilangan prima harus punya tepat DUA faktor. 1 hanya punya satu faktor, jadi 1 bukan prima.';
      if (n === 2 && j === 'Tidak') return '2 memang genap, tapi faktornya hanya 1 dan 2. Jadi 2 prima, satu-satunya prima yang genap!';
      if (j === 'Ya' && !prima) return `${n % 2 ? 'Ganjil belum tentu prima. ' : ''}Coba bagi dengan ${p}: ${n} = ${p} × ${n / p}.`;
      if (j === 'Tidak' && prima) return `Coba cari faktornya: tidak ada bilangan selain 1 dan ${n} yang membagi habis ${n}.`;
      return null;
    },
    penjelasan:
      n === 1
        ? '1 hanya punya satu faktor, jadi bukan prima (dan juga bukan komposit).'
        : prima
          ? `Faktor ${n} hanya 1 dan ${n}, jadi prima.`
          : `${n} = ${p} × ${n / p}. Faktornya ${f.length}, lebih dari dua, jadi bukan prima.`,
    jebakan,
    cara: caraPrima(n),
  };
}

/** Bilangan yang sering dikira prima (ganjil, tidak habis dibagi 5, ciri 3 sering terlupa). */
const MIRIP_PRIMA = [1, 2, 27, 39, 49, 51, 57, 77, 87, 91, 111, 117, 119, 121, 133, 143, 161, 169, 187, 203, 209, 221] as const;

/* ------------------------------------------------------------ mode: faktorisasi prima */

function caraPohon(n: number): string[] {
  const langkah: string[] = [];
  let daun = [n];
  while (daun.some((d) => !adalahPrima(d))) {
    const pecah: string[] = [];
    daun = daun.flatMap((d) => {
      if (adalahPrima(d)) return [d];
      const f = pasanganFaktor(d).at(-1)![0];
      pecah.push(`${d} = ${f} × ${d / f}`);
      return [f, d / f];
    });
    langkah.push(`Pecah: ${pecah.join(', ')}.`);
  }
  const fp = [...daun].sort((x, y) => x - y);
  langkah.push(`Semua daunnya sudah prima: ${fp.join(', ')}.`, `Kumpulkan: ${n} = ${jabarPangkat(fp)}.`);
  return langkah;
}

function caraTangga(n: number): string[] {
  const langkah = ['Bagi terus dengan bilangan prima terkecil yang bisa membagi habis (cara tangga).'];
  let x = n;
  for (let p = 2; x > 1; ) {
    if (x % p === 0) {
      langkah.push(`${x} ÷ ${p} = ${x / p}`);
      x /= p;
    } else p++;
  }
  const fp = faktorisasiPrima(n);
  langkah.push(`Sudah sampai 1. Kumpulkan semua pembaginya: ${jabarPangkat(fp)}.`);
  return langkah;
}

function caraKaliBalik(n: number): string[] {
  const fp = faktorisasiPrima(n);
  const kel = kelompokPangkat(n);
  return [
    `Kalau jawabannya ${tulisPangkat(fp)}, hasil kalinya harus ${n} dan semua kepingannya prima.`,
    ...kel.map(([p, e]) => (e === 1 ? `${p} prima.` : `${tulisPangkat(Array(e).fill(p))} = ${Array(e).fill(p).join(' × ')} = ${p ** e}, dan ${p} prima.`)),
    kel.length > 1 ? `Kalikan: ${kel.map(([p, e]) => p ** e).join(' × ')} = ${n}. Cocok!` : `Hasilnya ${n}. Cocok!`,
  ];
}

export function soalFaktorisasi(n: number): Soal {
  const fp = faktorisasiPrima(n);
  const pangkat = tulisPangkat(fp);
  const jabar = fp.join(' × ');
  const prima = fp.length === 1;
  return {
    tanya: `Tulis faktorisasi prima dari ${n}.`,
    jawab: prima ? `${n}` : pangkat === jabar ? pangkat : `${pangkat} (atau ${jabar})`,
    format: 'Contoh penulisan: 2^3 x 3 atau 2 x 2 x 2 x 3. Urutannya bebas.',
    cocok: (m) => {
      const d = bacaFaktorisasi(m);
      return !!d && d.every(adalahPrima) && kali(d) === n;
    },
    petunjuk: (m) => {
      const d = bacaFaktorisasi(m);
      if (!d) return 'Tulis kepingan primanya dengan tanda kali, mis. 2 x 2 x 3 atau 2^2 x 3.';
      if (d.includes(1)) return '1 bukan bilangan prima, jadi tidak ditulis di faktorisasi prima.';
      const bukan = d.filter((x) => !adalahPrima(x));
      if (kali(d) === n && bukan.length) return `Hasil kalinya sudah ${n}, tapi ${bukan[0]} belum prima. Pecah lagi: ${bukan[0]} = ${faktorisasiPrima(bukan[0]).join(' × ')}.`;
      if (!bukan.length && kali(d) !== n) return `Semua kepingannya prima, tapi hasil kalinya ${kali(d)}, bukan ${n}. Cek lagi berapa kali tiap prima muncul.`;
      return null;
    },
    penjelasan: prima ? `${n} sudah prima, jadi faktorisasi primanya ${n} saja.` : `${n} = ${jabarPangkat(fp)}. Semua kepingannya prima.`,
    cara: prima
      ? [
          { judul: 'Pohon faktor', langkah: [`${n} tidak bisa dipecah jadi dua bilangan yang lebih kecil dari ${n}, karena ${n} prima.`, `Pohonnya hanya satu daun: ${n}.`] },
          { judul: 'Bagi terus dengan prima', langkah: [`Coba prima 2, 3, 5, …: tidak ada yang membagi habis ${n} kecuali ${n} sendiri.`, `${n} ÷ ${n} = 1. Faktorisasi primanya ${n}.`] },
        ]
      : [
          { judul: 'Pohon faktor', langkah: caraPohon(n) },
          { judul: 'Bagi terus dengan prima', langkah: caraTangga(n) },
          { judul: 'Cek dengan mengalikan', langkah: caraKaliBalik(n) },
        ],
  };
}

/* ------------------------------------------------------------ mode: KPK dan FPB */

export function soalKpk(xs: number[]): Soal {
  const k = kpkBanyak(xs);
  const g = fpbBanyak(xs);
  const besar = Math.max(...xs);
  const hasilKali = kali(xs);
  const cara: Cara[] =
    xs.length === 2
      ? [
          { judul: 'Daftar kelipatan', langkah: caraKpkDaftar(xs) },
          { judul: 'Faktorisasi prima', langkah: caraKpkPrima(xs) },
          { judul: 'Lewat FPB', langkah: caraKpkLewatFpb(xs[0], xs[1]) },
        ]
      : [
          { judul: 'Daftar kelipatan', langkah: caraKpkDaftar(xs) },
          { judul: 'Faktorisasi prima', langkah: caraKpkPrima(xs) },
          { judul: 'Tabel pembagian', langkah: caraKpkTabel(xs) },
        ];
  return {
    tanya: `Berapa KPK dari ${gabung(xs)}?`,
    jawab: String(k),
    masukan: 'angka',
    cocok: cocokBulat(k),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === 0) return null;
      if (x === g && g !== k) return `${x} itu FPB (faktor bersama). KPK adalah KELIPATAN bersama, jadi tidak mungkin lebih kecil dari ${besar}.`;
      const tidak = xs.filter((y) => x % y !== 0);
      if (tidak.length) return `${x} tidak habis dibagi ${gabung(tidak)}, jadi belum kelipatan bersama.`;
      if (x > k) return x === hasilKali ? `${xs.join(' × ')} = ${x} memang kelipatan bersama, tapi bukan yang terkecil. Masih ada yang lebih kecil.` : `${x} memang kelipatan bersama, tapi masih ada yang lebih kecil.`;
      return null;
    },
    penjelasan: `KPK = kelipatan bersama yang paling kecil. ${xs.map((x) => `${k} ÷ ${x} = ${k / x}`).join(', ')}, jadi ${k} habis dibagi semuanya.`,
    jebakan: k === besar,
    cara,
  };
}

export function soalFpb(xs: number[]): Soal {
  const g = fpbBanyak(xs);
  const k = kpkBanyak(xs);
  const kecil = Math.min(...xs);
  return {
    tanya: `Berapa FPB dari ${gabung(xs)}?`,
    jawab: String(g),
    masukan: 'angka',
    cocok: cocokBulat(g),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === 0) return null;
      if (x === k && k !== g) return `${x} itu KPK (kelipatan bersama). FPB adalah FAKTOR bersama, jadi tidak mungkin lebih besar dari ${kecil}.`;
      if (x > kecil) return `FPB tidak mungkin lebih besar dari bilangan terkecilnya, ${kecil}.`;
      const tidak = xs.filter((y) => y % x !== 0);
      if (tidak.length) return `${x} tidak membagi habis ${gabung(tidak)}, jadi bukan faktor bersama.`;
      if (x < g) return `${x} memang faktor bersama, tapi masih ada yang lebih besar.`;
      return null;
    },
    penjelasan: `FPB = faktor bersama yang paling besar. ${xs.map((x) => `${x} ÷ ${g} = ${x / g}`).join(', ')}, semuanya habis.`,
    jebakan: g === kecil,
    cara: [
      { judul: 'Daftar faktor', langkah: caraFpbDaftar(xs) },
      { judul: 'Faktorisasi prima', langkah: caraFpbPrima(xs) },
      { judul: 'Algoritma Euclid', langkah: caraFpbEuclid(xs) },
    ],
  };
}

/** Dua atau tiga bilangan acak untuk KPK: hasilnya tidak terlalu besar. */
function acakKpk(r: () => number): number[] {
  if (r() < 0.3) {
    let xs: number[];
    do xs = [acakBulat(r, 2, 15), acakBulat(r, 2, 15), acakBulat(r, 2, 15)];
    while (new Set(xs).size < 3 || kpkBanyak(xs) > 360 || kpkBanyak(xs) === Math.max(...xs));
    return xs;
  }
  if (r() < 0.15) {
    const a = acakBulat(r, 3, 15);
    return kocok(r, [a, a * acakBulat(r, 2, 5)]);
  }
  let a: number, b: number;
  do {
    a = acakBulat(r, 3, 30);
    b = acakBulat(r, 3, 30);
  } while (a === b || kpk(a, b) > 360 || a % b === 0 || b % a === 0);
  return [a, b];
}

/** Dua atau tiga bilangan acak untuk FPB: dibangun dari FPB × bilangan yang saling prima. */
function acakFpb(r: () => number, bolehTiga = true): number[] {
  if (bolehTiga && r() < 0.25) {
    const g = acakBulat(r, 2, 8);
    let m: number[];
    do m = [acakBulat(r, 1, 9), acakBulat(r, 2, 9), acakBulat(r, 2, 9)];
    while (new Set(m).size < 3 || fpbBanyak(m) !== 1);
    return kocok(r, m.map((x) => g * x));
  }
  const g = acakBulat(r, 2, 15);
  let x: number, y: number;
  do {
    x = acakBulat(r, 1, 9);
    y = acakBulat(r, 2, 9);
  } while (x === y || fpb(x, y) !== 1 || g * Math.max(x, y) > 150 || (x === 1 && r() < 0.7));
  return kocok(r, [g * x, g * y]);
}

/** Baca 2 atau 3 bilangan dari isian (c boleh kosong). */
function bacaBilangan(v: Record<string, string>, maks: number): number[] | string {
  const a = angka(v, 'a'), b = angka(v, 'b'), c = angka(v, 'c');
  if (Number.isNaN(a) || Number.isNaN(b)) return 'Isi minimal dua bilangan dulu, ya. Bilangan ketiga boleh kosong.';
  const xs = Number.isNaN(c) ? [a, b] : [a, b, c];
  if (xs.some((x) => x < 2)) return 'Pakai bilangan 2 atau lebih, ya. 0 dan 1 tidak seru untuk dicari KPK atau FPB-nya.';
  if (xs.some((x) => x > maks)) return `Pakai bilangan sampai ${maks} saja, ya, supaya langkah-langkahnya tidak terlalu panjang.`;
  if (new Set(xs).size < xs.length) return 'Ada bilangan yang sama. Pakai bilangan yang berbeda-beda, ya.';
  return xs;
}

const ISIAN_DUA_TIGA = [
  { jenis: 'angka', id: 'a', label: 'bilangan 1' },
  { jenis: 'angka', id: 'b', label: 'bilangan 2' },
  { jenis: 'angka', id: 'c', label: 'bilangan 3 (boleh kosong)' },
] as const;

/* ------------------------------------------------------------ mode: hubungan KPK × FPB */

export function soalHubungan(a: number, b: number, cari: 'kpk' | 'fpb'): Soal {
  const g = fpb(a, b);
  const k = kpk(a, b);
  const ab = a * b;
  if (cari === 'kpk') {
    return {
      tanya: `FPB dari ${a} dan ${b} adalah ${g}. Tanpa mendaftar kelipatan, berapa KPK-nya?`,
      jawab: String(k),
      masukan: 'angka',
      cocok: cocokBulat(k),
      petunjuk: (m) => {
        const x = bacaBulat(m);
        if (x === ab && g > 1) return `${a} × ${b} = ${ab} belum dibagi FPB. KPK = ${a} × ${b} ÷ ${g}.`;
        if (x === ab * g) return `FPB-nya dibagi, bukan dikali: KPK = ${a} × ${b} ÷ ${g}.`;
        return null;
      },
      penjelasan: `Untuk dua bilangan: KPK × FPB = ${a} × ${b}. Jadi KPK = ${ab} ÷ ${g} = ${k}.`,
      cara: [
        { judul: 'KPK × FPB = a × b', langkah: [`Untuk dua bilangan selalu berlaku KPK × FPB = ${a} × ${b}.`, `${a} × ${b} = ${ab}.`, `KPK = ${ab} ÷ ${g} = ${k}.`] },
        { judul: 'Bagi dulu, baru kali', langkah: [`Bagi salah satu bilangan dengan FPB supaya angkanya kecil: ${a} ÷ ${g} = ${a / g}.`, `Kalikan dengan bilangan yang lain: ${a / g} × ${b} = ${k}.`] },
        { judul: 'Cek dengan faktorisasi prima', langkah: caraKpkPrima([a, b]) },
      ],
    };
  }
  return {
    tanya: `KPK dari ${a} dan ${b} adalah ${k}. Tanpa mendaftar faktor, berapa FPB-nya?`,
    jawab: String(g),
    masukan: 'angka',
    cocok: cocokBulat(g),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === k) return `${k} itu KPK-nya, yang sudah diketahui. Yang dicari FPB: ${a} × ${b} ÷ ${k}.`;
      if (x === ab) return `${a} × ${b} = ${ab} masih harus dibagi KPK: ${ab} ÷ ${k}.`;
      return null;
    },
    penjelasan: `Untuk dua bilangan: KPK × FPB = ${a} × ${b}. Jadi FPB = ${ab} ÷ ${k} = ${g}.`,
    cara: [
      { judul: 'KPK × FPB = a × b', langkah: [`Untuk dua bilangan selalu berlaku KPK × FPB = ${a} × ${b}.`, `${a} × ${b} = ${ab}.`, `FPB = ${ab} ÷ ${k} = ${g}.`] },
      { judul: 'Bagi dulu', langkah: [`${k} ÷ ${b} = ${k / b}. Artinya KPK = ${b} × ${k / b}.`, `Karena KPK = ${b} × (${a} ÷ FPB), maka ${a} ÷ FPB = ${k / b}.`, `FPB = ${a} ÷ ${k / b} = ${g}.`] },
      { judul: 'Cek dengan algoritma Euclid', langkah: [...euclid(a, b), `Pembagi terakhir sebelum sisa 0 adalah ${g}. Itulah FPB-nya.`] },
    ],
  };
}

/* ------------------------------------------------------------ mode: ciri habis dibagi */

export const PEMBAGI_CIRI = [2, 3, 4, 5, 6, 8, 9, 10, 11] as const;

export function soalCiri(n: number, d: number, jebakan = false): Soal {
  const habis = n % d === 0;
  const s = String(n);
  const angkaN = s.split('').map(Number);
  const akhir = n % 10;
  const jumlah = angkaN.reduce((x, y) => x + y, 0);
  const kata = (h: boolean) => (h ? 'habis' : 'tidak habis');
  const ekor = (k: number) => {
    if (s.length <= k) return `${n} (angkanya tidak lebih dari ${k === 2 ? 'dua' : 'tiga'}, jadi langsung dicek)`;
    const e = s.slice(-k);
    return `${k === 2 ? 'dua' : 'tiga'} angka terakhir ${n}: ${e}${e[0] === '0' ? `, yaitu ${Number(e)}` : ''}`;
  };
  const sisa = (x: number, y: number) => `${x} ÷ ${y} = ${Math.floor(x / y)} sisa ${x % y}`;
  const baris3 = (p: number) => {
    const l = [angkaN.length > 1 ? `Jumlahkan semua angkanya: ${angkaN.join(' + ')} = ${jumlah}.` : `Jumlah angkanya: ${jumlah}.`];
    if (jumlah >= 10) {
      const j2 = String(jumlah).split('').map(Number);
      l.push(`Kalau ragu, jumlahkan lagi: ${j2.join(' + ')} = ${j2.reduce((x, y) => x + y, 0)}.`);
    }
    l.push(`${jumlah} ${kata(jumlah % p === 0)} dibagi ${p}, jadi ${n} ${kata(jumlah % p === 0)} dibagi ${p}.`);
    return l;
  };
  let ciri: string[];
  switch (d) {
    case 2:
      ciri = [`Lihat angka terakhir: ${akhir}.`, `${akhir} ${akhir % 2 === 0 ? 'genap' : 'ganjil'}, jadi ${n} ${kata(habis)} dibagi 2.`];
      break;
    case 5:
      ciri = [`Lihat angka terakhir: ${akhir}.`, akhir === 0 || akhir === 5 ? `Angka terakhirnya ${akhir}, jadi ${n} habis dibagi 5.` : `Bukan 0 atau 5, jadi ${n} tidak habis dibagi 5.`];
      break;
    case 10:
      ciri = [`Lihat angka terakhir: ${akhir}.`, akhir === 0 ? `Angka terakhirnya 0, jadi ${n} habis dibagi 10.` : `Bukan 0, jadi ${n} tidak habis dibagi 10.`];
      break;
    case 4:
      ciri = [`Cukup lihat ${ekor(2)}.`, `${sisa(n % 100, 4)}. Jadi ${n} ${kata(habis)} dibagi 4.`];
      break;
    case 8:
      ciri = [`Cukup lihat ${ekor(3)}.`, `${sisa(n % 1000, 8)}. Jadi ${n} ${kata(habis)} dibagi 8.`];
      break;
    case 3:
    case 9:
      ciri = baris3(d);
      break;
    case 6: {
      const dua = akhir % 2 === 0;
      const tiga = jumlah % 3 === 0;
      ciri = [
        'Habis dibagi 6 artinya habis dibagi 2 DAN habis dibagi 3.',
        `Ciri 2: angka terakhir ${akhir} ${dua ? 'genap, lolos' : 'ganjil, gagal'}.`,
        `Ciri 3: jumlah angkanya ${angkaN.join(' + ')} = ${jumlah}, ${tiga ? 'habis dibagi 3, lolos' : 'tidak habis dibagi 3, gagal'}.`,
        dua && tiga ? `Lolos dua-duanya, jadi ${n} habis dibagi 6.` : `Ada yang gagal, jadi ${n} tidak habis dibagi 6.`,
      ];
      break;
    }
    default: {
      const selang = [...angkaN].reverse().reduce((x, y, i) => x + (i % 2 ? -y : y), 0);
      ciri = [
        'Mulai dari angka paling kanan, tambah dan kurangi bergantian.',
        `${[...angkaN].reverse().map((y, i) => (i === 0 ? `${y}` : i % 2 ? `− ${y}` : `+ ${y}`)).join(' ')} = ${selang}.`,
        `${selang} ${kata(selang % 11 === 0)} dibagi 11${selang === 0 ? ' (0 termasuk habis)' : ''}, jadi ${n} ${kata(habis)} dibagi 11.`,
      ];
    }
  }
  const cara: Cara[] = [
    { judul: `Ciri habis dibagi ${d}`, langkah: ciri },
    { judul: 'Bagi langsung', langkah: [`${sisa(n, d)}.`, `Cek: ${d} × ${Math.floor(n / d)}${n % d ? ` + ${n % d}` : ''} = ${n}.`, `Sisanya ${n % d}, jadi ${n} ${kata(habis)} dibagi ${d}.`] },
  ];
  // Cara 3: kenapa cirinya berlaku, memakai angka soal.
  if ((d === 2 || d === 5 || d === 10) && n >= 10) {
    cara.push({
      judul: 'Kenapa cukup angka terakhir',
      langkah: [`${n} = ${n - akhir} + ${akhir}.`, `${n - akhir} kelipatan 10, dan 10 habis dibagi ${d}, jadi ${n - akhir} pasti habis dibagi ${d}.`, `Tinggal cek ${akhir}: ${kata(akhir % d === 0)} dibagi ${d}. Jadi ${n} ${kata(habis)} dibagi ${d}.`],
    });
  } else if ((d === 4 && n >= 100) || (d === 8 && n >= 1000)) {
    const [bulat, pasangan] = d === 4 ? [100, '100 = 4 × 25'] : [1000, '1000 = 8 × 125'];
    const ujung = n % bulat;
    cara.push({
      judul: 'Kenapa cukup angka belakang',
      langkah: [`${n} = ${n - ujung} + ${ujung}.`, `${n - ujung} kelipatan ${bulat}, dan ${pasangan}, jadi ${n - ujung} pasti habis dibagi ${d}.`, `Tinggal cek ${ujung}: ${kata(ujung % d === 0)} dibagi ${d}. Jadi ${n} ${kata(habis)} dibagi ${d}.`],
    });
  } else if ((d === 3 || d === 9) && n >= 10) {
    const k = s.length;
    const suku = angkaN.map((y, i) => ({ y, nilai: 10 ** (k - 1 - i) })).filter(({ nilai }) => nilai > 1);
    cara.push({
      judul: 'Kenapa jumlah angka',
      langkah: [
        `${n} = ${angkaN.map((y, i) => (i === k - 1 ? `${y}` : `${y} × ${10 ** (k - 1 - i)}`)).join(' + ')}.`,
        `Tulis tiap 10, 100, … sebagai 9, 99, … ditambah 1: ${n} = (${suku.map(({ y, nilai }) => `${y} × ${nilai - 1}`).join(' + ')}) + (${angkaN.join(' + ')}).`,
        `Kurung pertama pasti habis dibagi 9 (juga 3). Tinggal kurung kedua: ${jumlah}, ${kata(jumlah % d === 0)} dibagi ${d}. Jadi ${n} ${kata(habis)} dibagi ${d}.`,
      ],
    });
  } else if (d === 6) {
    cara.push({
      judul: 'Bagi dua tahap',
      langkah:
        n % 2
          ? [`6 = 2 × 3, jadi coba bagi 2 dulu.`, `${n} ganjil, sudah tidak habis dibagi 2. Jadi tidak mungkin habis dibagi 6.`]
          : [`6 = 2 × 3, jadi bagi 2 dulu: ${n} ÷ 2 = ${n / 2}.`, `Lalu bagi 3: ${sisa(n / 2, 3)}.`, `Jadi ${n} ${kata(habis)} dibagi 6.`],
    });
  }
  const j3 = jumlah % 3 === 0;
  return {
    tanya: `Apakah ${n} habis dibagi ${d}?`,
    ...pilihanYaTidak(habis),
    petunjuk: (j) => {
      if (j === 'Ya' && !habis) {
        if (d === 4 && akhir % 2 === 0) return `Angka terakhir genap baru menjamin habis dibagi 2. Untuk 4, lihat DUA angka terakhir: ${n % 100}, dan ${sisa(n % 100, 4)}.`;
        if (d === 8 && n % 4 === 0) return `${n} habis dibagi 4, tapi belum tentu 8. Untuk 8, lihat TIGA angka terakhir: ${sisa(n % 1000, 8)}.`;
        if (d === 9 && j3) return `Jumlah angkanya ${jumlah} habis dibagi 3, tapi tidak habis dibagi 9. Untuk 9, jumlah angkanya harus habis dibagi 9.`;
        if (d === 6) return akhir % 2 === 0 ? `${n} memang genap, tapi jumlah angkanya ${jumlah} tidak habis dibagi 3. Untuk 6, harus lolos ciri 2 DAN ciri 3.` : `${n} ganjil, jadi tidak habis dibagi 2. Untuk 6, harus lolos ciri 2 DAN ciri 3.`;
        return `Coba bagi langsung: ${sisa(n, d)}. Masih ada sisa.`;
      }
      if (j === 'Tidak' && habis) return `Coba bagi langsung: ${n} ÷ ${d} = ${n / d}, tanpa sisa.`;
      return null;
    },
    penjelasan: `${sisa(n, d)}, jadi ${n} ${kata(habis)} dibagi ${d}.`,
    jebakan,
    cara,
  };
}

function acakCiri(r: () => number): Soal {
  const d = pilihAcak(r, [2, 3, 4, 4, 5, 6, 6, 8, 8, 9, 9, 10, 11, 11] as const);
  let n = acakBulat(r, 120, 20000);
  const t = r();
  let jebakan = false;
  if (t < 0.45) n -= n % d;
  else if (t < 0.8 && (d === 4 || d === 6 || d === 8 || d === 9)) {
    // Bilangan yang lolos ciri "setengahnya" saja: genap tapi bukan kelipatan 4, kelipatan 3 tapi bukan 9, dst.
    const geser = d === 4 ? 2 : d === 8 ? 4 : d === 9 ? pilihAcak(r, [3, 6] as const) : pilihAcak(r, [2, 3, 4] as const);
    n = n - (n % d) + geser;
    jebakan = true;
  } else if (n % d === 0) n += acakBulat(r, 1, d - 1);
  return soalCiri(n, d, jebakan);
}

/* ------------------------------------------------------------ mode: soal cerita */

interface BahanCerita {
  tanya: string;
  pahami: Pahami;
  jadi: string;
  /** Langkah pembuka tiap cara (mis. menerjemahkan cerita ke KPK/FPB). */
  pembuka?: string;
  /** Langkah tambahan setelah KPK/FPB ditemukan. */
  lanjut?: string;
}

function soalCerita(jenis: 'kpk' | 'fpb', xs: number[], jawab: number, satuan: string, b: BahanCerita, salah: (x: number) => string | null): Soal {
  const k = kpkBanyak(xs);
  const g = fpbBanyak(xs);
  const tambah = (l: string[]) => [...(b.pembuka ? [b.pembuka] : []), ...l, ...(b.lanjut ? [b.lanjut] : []), b.jadi];
  const cara: Cara[] =
    jenis === 'kpk'
      ? [
          { judul: 'Daftar kelipatan', langkah: tambah(caraKpkDaftar(xs)) },
          { judul: 'Faktorisasi prima', langkah: tambah(caraKpkPrima(xs)) },
          xs.length === 2 ? { judul: 'Lewat FPB', langkah: tambah(caraKpkLewatFpb(xs[0], xs[1])) } : { judul: 'Tabel pembagian', langkah: tambah(caraKpkTabel(xs)) },
        ]
      : [
          { judul: 'Daftar faktor', langkah: tambah(caraFpbDaftar(xs)) },
          { judul: 'Faktorisasi prima', langkah: tambah(caraFpbPrima(xs)) },
          { judul: 'Algoritma Euclid', langkah: tambah(caraFpbEuclid(xs)) },
        ];
  return {
    tanya: b.tanya,
    jawab: `${jawab} ${satuan}`,
    masukan: 'angka',
    format: 'Jawab dengan angka saja.',
    cocok: cocokBulat(jawab),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null) return null;
      const khusus = salah(x);
      if (khusus) return khusus;
      if (jenis === 'kpk' && x === g && g !== k) return `${x} itu FPB. Jadwal yang berulang lalu bertemu lagi dicari dengan KPK (kelipatan bersama).`;
      if (jenis === 'fpb' && x === k && g !== k) return `${x} itu KPK, terlalu besar! Di sini kita membagi atau memotong sama besar, jadi cari FPB (faktor bersama terbesar).`;
      return null;
    },
    penjelasan: b.jadi.replace(/^Jadi, /, '').replace(/^./, (c) => c.toUpperCase()),
    pahami: b.pahami,
    cara,
  };
}

function acakCerita(r: () => number): Soal {
  const jenis = pilihAcak(r, ['bus', 'lampu', 'jadwal', 'paket', 'pita', 'kelompok', 'ubin'] as const);
  if (jenis === 'bus') {
    let a: number, b: number;
    do {
      a = pilihAcak(r, [8, 10, 12, 15, 20] as const);
      b = pilihAcak(r, [12, 15, 18, 24, 25, 30] as const);
    } while (a === b || b % a === 0);
    const k = kpk(a, b);
    const jam = acakBulat(r, 5, 8);
    return soalCerita(
      'kpk',
      [a, b],
      k,
      'menit',
      {
        tanya: `Bus A berangkat dari terminal tiap ${a} menit, bus B tiap ${b} menit. Pukul ${jamMenit(jam * 60)} keduanya berangkat bersamaan. Berapa menit lagi mereka berangkat bersamaan lagi?`,
        pahami: { diketahui: [`Bus A berangkat tiap ${a} menit.`, `Bus B berangkat tiap ${b} menit.`, `Pukul ${jamMenit(jam * 60)} berangkat bersamaan.`], ditanya: 'Berapa menit lagi berangkat bersamaan lagi? Jadwal berulang yang bertemu lagi → KPK.' },
        pembuka: `Waktu berangkat bus A adalah kelipatan ${a}, bus B kelipatan ${b}. Cari KPK(${a}, ${b}).`,
        jadi: `Jadi, kedua bus berangkat bersamaan lagi ${k} menit kemudian, yaitu pukul ${jamMenit(jam * 60 + k)}.`,
      },
      (x) => (x === a * b && a * b !== k ? `${a} × ${b} = ${x} menit memang waktu bersamaan, tapi ada yang lebih cepat. Cari KPK-nya.` : null),
    );
  }
  if (jenis === 'lampu') {
    let a: number, b: number;
    do {
      a = acakBulat(r, 3, 9);
      b = acakBulat(r, 4, 15);
    } while (a === b || a % b === 0 || b % a === 0 || kpk(a, b) > 120);
    const k = kpk(a, b);
    return soalCerita(
      'kpk',
      [a, b],
      k,
      'detik',
      {
        tanya: `Lampu merah berkedip tiap ${a} detik, lampu hijau tiap ${b} detik. Barusan keduanya berkedip bersamaan. Setelah berapa detik keduanya berkedip bersamaan lagi?`,
        pahami: { diketahui: [`Lampu merah berkedip tiap ${a} detik.`, `Lampu hijau berkedip tiap ${b} detik.`, 'Barusan berkedip bersamaan.'], ditanya: 'Setelah berapa detik berkedip bersamaan lagi? → KPK.' },
        jadi: `Jadi, kedua lampu berkedip bersamaan lagi setelah ${k} detik.`,
      },
      (x) => (x === a * b && a * b !== k ? `Pada detik ke-${x} memang bersamaan, tapi sebelumnya sudah ada yang bersamaan. Cari KPK-nya.` : null),
    );
  }
  if (jenis === 'jadwal') {
    let xs: number[];
    do xs = [acakBulat(r, 2, 8), acakBulat(r, 2, 8), acakBulat(r, 3, 10)];
    while (new Set(xs).size < 3 || kpkBanyak(xs) > 120 || kpkBanyak(xs) === Math.max(...xs));
    const [a, b, c] = xs;
    const k = kpkBanyak(xs);
    return soalCerita(
      'kpk',
      xs,
      k,
      'hari',
      {
        tanya: `Dina berenang tiap ${a} hari, Eko tiap ${b} hari, dan Fani tiap ${c} hari. Hari ini mereka bertemu di kolam renang. Setelah berapa hari mereka bertiga bertemu lagi di sana?`,
        pahami: { diketahui: [`Dina tiap ${a} hari.`, `Eko tiap ${b} hari.`, `Fani tiap ${c} hari.`, 'Hari ini bertiga bertemu.'], ditanya: 'Setelah berapa hari bertiga bertemu lagi? → KPK dari ketiganya.' },
        jadi: `Jadi, mereka bertiga bertemu lagi di kolam renang setelah ${k} hari.`,
      },
      (x) => (x === a * b * c && a * b * c !== k ? `${a} × ${b} × ${c} = ${x} memang hari bertemu, tapi ada yang lebih cepat. Cari KPK-nya.` : null),
    );
  }
  // Cerita FPB: bilangan = FPB × dua bilangan yang saling prima.
  let x: number, y: number;
  do {
    x = acakBulat(r, 2, 7);
    y = acakBulat(r, 2, 9);
  } while (x === y || fpb(x, y) !== 1);
  if (jenis === 'ubin') {
    const g = pilihAcak(r, [20, 25, 30, 40, 50, 60] as const);
    const [p, l] = [g * Math.max(x, y), g * Math.min(x, y)];
    return soalCerita(
      'fpb',
      [p, l],
      g,
      'cm',
      {
        tanya: `Lantai kamar berukuran ${p} cm × ${l} cm akan dipasang ubin persegi yang sama besar, tanpa ada ubin yang dipotong. Berapa sisi ubin terbesar yang bisa dipakai?`,
        pahami: { diketahui: [`Lantai ${p} cm × ${l} cm.`, 'Ubin persegi, sama besar, tidak dipotong.'], ditanya: `Sisi ubin terbesar? Sisi ubin harus membagi habis ${p} dan ${l}, dan dicari yang terbesar → FPB.` },
        lanjut: `Cek: ${p} ÷ ${g} = ${p / g} ubin dan ${l} ÷ ${g} = ${l / g} ubin, pas tanpa dipotong.`,
        jadi: `Jadi, sisi ubin terbesar adalah ${g} cm.`,
      },
      (z) => (z < g && p % z === 0 && l % z === 0 ? `Ubin ${z} cm memang pas, tapi masih bisa lebih besar.` : null),
    );
  }
  const g = acakBulat(r, 3, 12);
  const [a, b] = [g * x, g * y];
  if (jenis === 'pita') {
    return soalCerita(
      'fpb',
      [a, b],
      g,
      'cm',
      {
        tanya: `Kak Rani punya pita merah ${a} cm dan pita biru ${b} cm. Kedua pita dipotong sama panjang tanpa sisa. Berapa panjang potongan terpanjang yang mungkin?`,
        pahami: { diketahui: [`Pita merah ${a} cm.`, `Pita biru ${b} cm.`, 'Dipotong sama panjang, tanpa sisa.'], ditanya: `Potongan terpanjang? Panjang potongan harus membagi habis ${a} dan ${b} → FPB.` },
        lanjut: `Cek: pita merah jadi ${a / g} potong, pita biru jadi ${b / g} potong.`,
        jadi: `Jadi, potongan terpanjangnya ${g} cm.`,
      },
      (z) => (z < g && a % z === 0 && b % z === 0 ? `Potongan ${z} cm memang bisa, tapi masih bisa lebih panjang.` : null),
    );
  }
  if (jenis === 'kelompok') {
    return soalCerita(
      'fpb',
      [a, b],
      g,
      'kelompok',
      {
        tanya: `Ada ${a} siswa putra dan ${b} siswa putri. Mereka dibagi ke dalam kelompok sebanyak-banyaknya, dan setiap kelompok berisi banyak putra yang sama dan banyak putri yang sama. Berapa kelompok yang terbentuk?`,
        pahami: { diketahui: [`${a} siswa putra.`, `${b} siswa putri.`, 'Setiap kelompok isinya sama, kelompoknya sebanyak-banyaknya.'], ditanya: `Berapa kelompok? Banyak kelompok harus membagi habis ${a} dan ${b}, dan dicari yang terbesar → FPB.` },
        lanjut: `Cek: tiap kelompok berisi ${a / g} putra dan ${b / g} putri.`,
        jadi: `Jadi, terbentuk ${g} kelompok.`,
      },
      (z) => (z === a / g ? `${z} itu banyak putra di tiap kelompok. Yang ditanya banyak kelompoknya.` : z < g && a % z === 0 && b % z === 0 ? `${z} kelompok memang bisa, tapi masih bisa lebih banyak.` : null),
    );
  }
  // paket: tanya banyak paket atau isi tiap paket.
  const [u, v] = pilihAcak(r, [['buku tulis', 'pensil'], ['cokelat', 'permen'], ['bungkus mi', 'kaleng susu'], ['kurma', 'kue nastar']] as const);
  const tanyaIsi = r() < 0.35;
  const dasar = {
    pahami: {
      diketahui: [`${a} ${u}.`, `${b} ${v}.`, 'Dibagi rata ke paket sebanyak-banyaknya, tanpa sisa.'],
      ditanya: tanyaIsi ? `Berapa ${u} di tiap paket? Cari dulu banyak paket (FPB), lalu bagi.` : `Berapa paket? Banyak paket harus membagi habis ${a} dan ${b}, dan dicari yang terbesar → FPB.`,
    },
  };
  const kalimat = `Panitia punya ${a} ${u} dan ${b} ${v}. Semuanya dimasukkan ke paket sebanyak-banyaknya dengan isi yang sama, tanpa sisa.`;
  if (tanyaIsi) {
    return soalCerita(
      'fpb',
      [a, b],
      a / g,
      u,
      {
        ...dasar,
        tanya: `${kalimat} Berapa ${u} di setiap paket?`,
        lanjut: `Banyak paket = ${g}. Isi ${u} tiap paket: ${a} ÷ ${g} = ${a / g}.`,
        jadi: `Jadi, setiap paket berisi ${a / g} ${u} (dan ${b / g} ${v}).`,
      },
      (z) => (z === g ? `${g} itu banyak paketnya. Yang ditanya isi ${u} tiap paket: ${a} ÷ ${g}.` : z === b / g ? `${z} itu banyak ${v} tiap paket. Yang ditanya ${u}.` : null),
    );
  }
  return soalCerita(
    'fpb',
    [a, b],
    g,
    'paket',
    {
      ...dasar,
      tanya: `${kalimat} Paling banyak berapa paket yang bisa dibuat?`,
      lanjut: `Cek: tiap paket berisi ${a / g} ${u} dan ${b / g} ${v}.`,
      jadi: `Jadi, paling banyak ${g} paket bisa dibuat.`,
    },
    (z) => (z < g && a % z === 0 && b % z === 0 ? `${z} paket memang bisa, tapi masih bisa lebih banyak.` : null),
  );
}

/* ------------------------------------------------------------ daftar mode */

export const MODE_FAKTOR: ModeArena[] = [
  {
    id: 'faktor',
    nama: 'Daftar & banyak faktor',
    penjelasan: [
      'Faktor sebuah bilangan adalah bilangan yang membaginya habis tanpa sisa. Faktor selalu datang berpasangan.',
      'Contoh: 18 = 1 × 18 = 2 × 9 = 3 × 6. Jadi faktor 18 adalah 1, 2, 3, 6, 9, 18. Banyaknya 6.',
    ],
    trik: [
      'Cari pasangan faktor dari 1 ke atas, dan berhenti begitu bilangan yang dicoba, dikali dirinya sendiri, sudah lebih dari bilangannya. Untuk 36 cukup sampai 6.',
      'Banyak faktor lewat faktorisasi prima: tambah 1 setiap pangkat lalu kalikan. 72 = 2³ × 3², jadi (3 + 1) × (2 + 1) = 12 faktor.',
      'Bilangan kuadrat (16, 25, 36, …) selalu punya banyak faktor ganjil, karena pasangan tengahnya sama: 6 × 6.',
    ],
    acak: (r) => {
      let n: number;
      if (r() < 0.25) n = pilihAcak(r, [16, 36, 49, 64, 81, 100, 144] as const);
      else do n = acakBulat(r, 12, 150);
      while (daftarFaktor(n).length < 4);
      return soalFaktor(n, r() < 0.5 ? 'semua' : 'banyak');
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Faktor dari' }, { jenis: 'angka', id: 'n', label: 'bilangan' }],
      awal: { n: '48' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 2) return 'Pakai bilangan 2 atau lebih, ya.';
        if (n > 1000) return 'Pakai bilangan sampai 1000 saja, ya, supaya daftarnya tidak terlalu panjang.';
        return soalFaktor(n, 'semua');
      },
    },
  },
  {
    id: 'prima',
    nama: 'Prima atau bukan',
    penjelasan: [
      'Bilangan prima adalah bilangan lebih dari 1 yang faktornya tepat dua: 1 dan dirinya sendiri. Contoh: 13 prima, tapi 15 bukan karena 15 = 3 × 5.',
      'Hati-hati: 1 bukan prima, 2 prima (satu-satunya prima genap), dan bilangan ganjil belum tentu prima, misalnya 91 = 7 × 13.',
    ],
    trik: [
      'Cukup coba bagi dengan prima yang kuadratnya tidak lebih dari bilangannya. Untuk 97: coba 2, 3, 5, 7 saja (11 × 11 = 121 sudah lebih dari 97).',
      'Saring cepat pakai ciri: genap → habis dibagi 2; jumlah angka habis dibagi 3 → habis dibagi 3; berakhiran 0 atau 5 → habis dibagi 5.',
      'Ingat bilangan yang sering menipu: 51 = 3 × 17, 57 = 3 × 19, 91 = 7 × 13, 119 = 7 × 17, 143 = 11 × 13.',
    ],
    acak: (r) => {
      const t = r();
      if (t < 0.4) return soalPrima(pilihAcak(r, MIRIP_PRIMA), true);
      if (t < 0.7) return soalPrima(pilihAcak(r, PRIMA.filter((p) => p > 10)));
      return soalPrima(acakBulat(r, 10, 200));
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Apakah' }, { jenis: 'angka', id: 'n', label: 'bilangan' }, { jenis: 'teks', teks: 'bilangan prima?' }],
      awal: { n: '91' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 1) return 'Pakai bilangan 1 atau lebih, ya.';
        if (n > 10000) return 'Pakai bilangan sampai 10000 saja, ya, supaya langkah pembagiannya tidak terlalu panjang.';
        return soalPrima(n);
      },
    },
  },
  {
    id: 'faktorisasi',
    nama: 'Faktorisasi prima',
    penjelasan: [
      'Faktorisasi prima artinya menulis bilangan sebagai hasil kali bilangan prima saja. Pecah terus (pohon faktor) sampai semua daunnya prima.',
      'Contoh: 60 = 6 × 10 = 2 × 3 × 2 × 5 = 2² × 3 × 5. Mulai dari pasangan mana pun, hasil akhirnya selalu sama.',
    ],
    trik: [
      'Cara tangga: bagi terus dengan 2 selama masih genap, lalu dengan 3, 5, 7, … sampai hasilnya 1. Semua pembaginya adalah faktor primanya.',
      'Bilangan berakhiran 0 pasti punya 2 × 5. Contoh: 180 = 18 × 10 = (2 × 3²) × (2 × 5) = 2² × 3² × 5.',
      'Cek jawabanmu dengan mengalikan kembali, dan pastikan tidak ada 1 atau bilangan bukan prima di dalamnya.',
    ],
    acak: (r) => {
      let n: number;
      do {
        const fp = [
          ...Array(acakBulat(r, 0, 4)).fill(2),
          ...Array(acakBulat(r, 0, 2)).fill(3),
          ...Array(acakBulat(r, 0, 2)).fill(5),
          ...Array(r() < 0.3 ? 1 : 0).fill(7),
          ...Array(r() < 0.15 ? 1 : 0).fill(pilihAcak(r, [11, 13] as const)),
        ];
        n = fp.length >= 3 ? kali(fp) : 0;
      } while (n < 12 || n > 600);
      return soalFaktorisasi(n);
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Faktorisasi prima dari' }, { jenis: 'angka', id: 'n', label: 'bilangan' }],
      awal: { n: '360' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 2) return '0 dan 1 tidak punya faktorisasi prima. Pakai bilangan 2 atau lebih, ya.';
        if (n > 10000) return 'Pakai bilangan sampai 10000 saja, ya.';
        return soalFaktorisasi(n);
      },
    },
  },
  {
    id: 'kpk',
    nama: 'KPK',
    penjelasan: [
      'KPK (Kelipatan Persekutuan Terkecil) adalah bilangan terkecil yang habis dibagi semua bilangan yang diberikan.',
      'Contoh: KPK dari 6 dan 8. Kelipatan 8: 8, 16, 24, … Yang pertama juga habis dibagi 6 adalah 24. Jadi KPK = 24.',
    ],
    trik: [
      'Daftar kelipatan bilangan TERBESAR saja, lalu cek mana yang pertama habis dibagi bilangan lainnya. Lebih cepat daripada mendaftar semuanya.',
      'Untuk dua bilangan: KPK = a × b ÷ FPB. Contoh: KPK(12, 18) = 12 × 18 ÷ 6 = 36.',
      'Kalau bilangan yang satu kelipatan yang lain, KPK-nya bilangan yang besar: KPK(5, 15) = 15.',
      'Kalau dua bilangan tidak punya faktor bersama selain 1 (mis. 8 dan 9), KPK-nya langsung hasil kalinya: 72.',
    ],
    acak: (r) => soalKpk(acakKpk(r)),
    isian: {
      bagian: [...ISIAN_DUA_TIGA],
      awal: { a: '12', b: '18', c: '' },
      buat: (v) => {
        const xs = bacaBilangan(v, 1000);
        if (typeof xs === 'string') return xs;
        if (kpkBanyak(xs) > 100000) return `KPK-nya ${kpkBanyak(xs)}, terlalu besar untuk dihitung langkah demi langkah di sini. Coba bilangan yang lebih kecil, ya.`;
        return soalKpk(xs);
      },
    },
  },
  {
    id: 'fpb',
    nama: 'FPB',
    penjelasan: [
      'FPB (Faktor Persekutuan Terbesar) adalah bilangan terbesar yang membagi habis semua bilangan yang diberikan.',
      'Contoh: FPB dari 12 dan 18. Faktor 12: 1, 2, 3, 4, 6, 12. Faktor 18: 1, 2, 3, 6, 9, 18. Yang sama dan terbesar: 6.',
    ],
    trik: [
      'FPB tidak pernah lebih besar dari bilangan terkecil. Coba faktor bilangan terkecil dari yang paling besar, lalu cek apakah membagi habis yang lain.',
      'Algoritma Euclid: FPB(48, 18) → 48 ÷ 18 sisa 12 → 18 ÷ 12 sisa 6 → 12 ÷ 6 sisa 0. FPB = 6.',
      'FPB dari dua bilangan juga membagi habis selisihnya. FPB(84, 90) pasti faktor dari 6: coba 6, habis! Jadi FPB = 6.',
    ],
    acak: (r) => soalFpb(acakFpb(r)),
    isian: {
      bagian: [...ISIAN_DUA_TIGA],
      awal: { a: '24', b: '36', c: '' },
      buat: (v) => {
        const xs = bacaBilangan(v, 1000);
        if (typeof xs === 'string') return xs;
        return soalFpb(xs);
      },
    },
  },
  {
    id: 'kpk-fpb',
    nama: 'KPK × FPB',
    penjelasan: [
      'Untuk DUA bilangan selalu berlaku: KPK × FPB = hasil kali kedua bilangan itu.',
      'Contoh: 12 dan 18. FPB = 6, jadi KPK = 12 × 18 ÷ 6 = 216 ÷ 6 = 36. Cek: 36 × 6 = 216 = 12 × 18.',
    ],
    trik: [
      'Bagi dulu baru kali supaya angkanya kecil: KPK(24, 36) dengan FPB 12 → 24 ÷ 12 = 2, lalu 2 × 36 = 72.',
      'Kalau KPK yang diketahui: FPB = a × b ÷ KPK.',
      'Rumus ini hanya untuk dua bilangan. Untuk tiga bilangan, cari KPK atau FPB langkah demi langkah.',
    ],
    acak: (r) => {
      const [a, b] = acakFpb(r, false);
      return soalHubungan(a, b, r() < 0.6 ? 'kpk' : 'fpb');
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'bilangan 1' }, { jenis: 'teks', teks: 'dan' }, { jenis: 'angka', id: 'b', label: 'bilangan 2' }],
      awal: { a: '24', b: '36' },
      buat: (v) => {
        const xs = bacaBilangan({ a: v.a, b: v.b }, 1000);
        if (typeof xs === 'string') return xs;
        return soalHubungan(xs[0], xs[1], 'kpk');
      },
    },
  },
  {
    id: 'ciri',
    nama: 'Ciri habis dibagi',
    penjelasan: [
      'Tanpa membagi panjang, kita bisa tahu apakah sebuah bilangan habis dibagi 2, 3, 4, 5, 6, 8, 9, 10, atau 11 hanya dengan melihat angka-angkanya.',
      'Contoh: 7.236 habis dibagi 4 karena dua angka terakhirnya, 36, habis dibagi 4. Habis dibagi 9 juga, karena 7 + 2 + 3 + 6 = 18.',
    ],
    trik: [
      '2: angka terakhir genap. 5: angka terakhir 0 atau 5. 10: angka terakhir 0.',
      '4: dua angka terakhir habis dibagi 4. 8: tiga angka terakhir habis dibagi 8.',
      '3: jumlah angkanya habis dibagi 3. 9: jumlah angkanya habis dibagi 9. 6: lolos ciri 2 DAN ciri 3.',
      '11: dari kanan, tambah-kurang bergantian. 2.937 → 7 − 3 + 9 − 2 = 11, habis dibagi 11.',
    ],
    acak: acakCiri,
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Apakah' }, { jenis: 'angka', id: 'n', label: 'bilangan' }, { jenis: 'teks', teks: 'habis dibagi' }, { jenis: 'tanda', id: 'd', pilihan: PEMBAGI_CIRI.map(String) }],
      awal: { n: '7236', d: '4' },
      buat: (v) => {
        const n = angka(v, 'n');
        const d = Number(v.d);
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 1) return 'Pakai bilangan 1 atau lebih, ya.';
        if (n > 99999) return 'Pakai bilangan sampai 99999 saja, ya.';
        if (!(PEMBAGI_CIRI as readonly number[]).includes(d)) return 'Pilih pembaginya dulu: 2, 3, 4, 5, 6, 8, 9, 10, atau 11.';
        return soalCiri(n, d);
      },
    },
  },
  {
    id: 'cerita',
    nama: 'Soal cerita KPK & FPB',
    penjelasan: [
      'Kenali dulu: kejadian yang berulang lalu bertemu lagi (bus berangkat bersamaan, lampu berkedip bersamaan) → KPK. Membagi atau memotong sama besar sebanyak-banyaknya atau sepanjang-panjangnya → FPB.',
      'Contoh: 24 cokelat dan 36 permen dibagi rata ke paket sebanyak-banyaknya → FPB(24, 36) = 12 paket.',
    ],
    trik: [
      'Kata kunci KPK: "bersamaan lagi", "bertemu lagi", "tiap … menit". Jawabannya tidak mungkin lebih kecil dari bilangan-bilangannya.',
      'Kata kunci FPB: "dibagi rata", "sebanyak-banyaknya", "terpanjang", "terbesar". Jawabannya tidak mungkin lebih besar dari bilangan terkecil.',
      'Cek jawabanmu dengan cerita: apakah semua habis dibagi, tanpa sisa?',
    ],
    acak: acakCerita,
  },
];

export const ARENA_FAKTOR: BabArena = {
  id: 'faktor',
  judul: 'Arena faktor & kelipatan',
  ajakan: 'Latih faktor, bilangan prima, KPK, dan FPB sepuasnya. Ambil soal acak atau tulis bilanganmu sendiri, lalu lihat beberapa cara menyelesaikannya.',
  warna: 'var(--bab-faktor)',
  mode: MODE_FAKTOR,
};
