/**
 * Arena latihan bab Pecahan. Logika dan diagnosis kesalahan diadaptasi dari "Lab pecahan".
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 */
import { acakBulat, fpb, kpk, pilihAcak } from '../matematika.ts';
import type { Cara, Soal } from '../soal/jenis.ts';
import { angka, bacaKotak, type BabArena, type ModeArena } from './jenis.ts';

type Op = '+' | '-' | '*' | '/';
export const SIMBOL: Record<Op, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const DARI_SIMBOL: Record<string, Op> = { '+': '+', '−': '-', '-': '-', '×': '*', '÷': '/' };

const P = (a: number, b: number) => `${a}/${b}`;
/** Pecahan, atau bilangan bulat bila penyebut 1. */
const V = (n: number, d: number) => (d === 1 ? `${n}` : `${n}/${d}`);
const C = (w: number, r: number, d: number) => `${w} ${r}/${d}`;
/** Pecahan campuran dari pecahan biasa (anggap sudah sederhana). */
const campuran = (n: number, d: number) => {
  const w = Math.floor(n / d), r = n % d;
  if (!r) return `${w}`;
  const g = fpb(r, d);
  return w ? C(w, r / g, d / g) : P(r / g, d / g);
};

/** Nilai jawaban kotak sebagai pecahan [pembilang, penyebut]. */
function nilaiKotak(m: string): [number, number] | null {
  const p = bacaKotak(m);
  if (!p || p.b === 0) return null;
  return [p.w * p.b + p.a, p.b];
}
const samaNilai = (m: string, n: number, d: number) => {
  const v = nilaiKotak(m);
  return !!v && v[0] * d === n * v[1];
};
/** Benar bila senilai dan bentuknya paling sederhana (pecahan sejati di bagian campuran). */
function sederhana(m: string): boolean {
  const p = bacaKotak(m);
  if (!p) return false;
  if (p.a === 0) return true;
  return fpb(p.a, p.b) === 1 && (p.w === 0 || p.a < p.b);
}
const cocokSederhana = (n: number, d: number) => (m: string) => samaNilai(m, n, d) && sederhana(m);

/* ------------------------------------------------------------ hitung */

interface HasilHitung {
  cara: Cara[];
  n: number; // hasil sebelum disederhanakan (cara 1)
  d: number;
  N: number; // hasil paling sederhana
  D: number;
}

/** Langkah penutup: sederhanakan n/d dan tulis sebagai campuran bila perlu. */
function akhiri(n: number, d: number): string[] {
  if (n === 0) return ['Pembilangnya 0, jadi hasilnya 0.'];
  const g = fpb(n, d), N = n / g, D = d / g;
  const l = [g > 1 ? `Sederhanakan dengan FPB(${n}, ${d}) = ${g}: ${P(n, d)} = ${V(N, D)}.` : `${P(n, d)} sudah paling sederhana.`];
  if (N > D && D > 1) l.push(`Sebagai pecahan campuran: ${V(N, D)} = ${campuran(N, D)}.`);
  return l;
}

/** Hitung a/b (op) c/d dengan 2–3 cara berbeda. Cara 1 = cara yang diajarkan di unit. */
export function hitung(a: number, b: number, o: Op, c: number, d: number): HasilHitung {
  const s = SIMBOL[o];
  const cara: Cara[] = [];
  let n: number, den: number;
  if (o === '+' || o === '-') {
    const f = (x: number, y: number) => (o === '+' ? x + y : x - y);
    const kata = o === '+' ? 'dijumlah' : 'dikurang';
    if (b === d) {
      n = f(a, c);
      den = b;
      cara.push({ judul: 'Penyebut sudah sama', langkah: [`Penyebut keduanya ${b}. Langsung hitung pembilangnya: ${a} ${s} ${c} = ${n}.`, `Penyebut tetap ${b}: ${P(n, b)}.`, ...akhiri(n, b)] });
      cara.push({
        judul: 'Bayangkan potongan',
        langkah: [`Bayangkan kue dipotong ${b} sama besar. ${P(a, b)} = ${a} potong, ${P(c, b)} = ${c} potong.`, `${a} potong ${s} ${c} potong = ${n} potong. Ukuran potongnya tidak berubah, tetap per ${b}.`, `Jadi ${P(n, b)}.`, ...akhiri(n, b)],
      });
    } else {
      const T = kpk(b, d), k1 = T / b, k2 = T / d;
      n = f(a * k1, c * k2);
      den = T;
      cara.push({
        judul: 'Samakan penyebut (KPK)',
        langkah: [
          `Samakan penyebut. KPK dari ${b} dan ${d} adalah ${T}.`,
          `${P(a, b)} → atas dan bawah dikali ${k1} → ${P(a * k1, T)}`,
          `${P(c, d)} → atas dan bawah dikali ${k2} → ${P(c * k2, T)}`,
          `${P(a * k1, T)} ${s} ${P(c * k2, T)} = ${P(n, T)}. Penyebut tetap ${T}, tidak ikut ${kata}.`,
          ...akhiri(n, T),
        ],
      });
      const xs = f(a * d, c * b), bd = b * d;
      cara.push({
        judul: 'Kali silang',
        langkah: [
          `Penyebut baru = ${b} × ${d} = ${bd} (tidak perlu mencari KPK).`,
          `Pembilang: (${a} × ${d}) ${s} (${c} × ${b}) = ${a * d} ${s} ${c * b} = ${xs}.`,
          `Hasilnya ${P(xs, bd)}.`,
          ...akhiri(xs, bd),
        ],
      });
    }
  } else if (o === '*') {
    n = a * c;
    den = b * d;
    cara.push({ judul: 'Kali langsung', langkah: ['Perkalian tidak perlu menyamakan penyebut.', `Atas × atas: ${a} × ${c} = ${n}. Bawah × bawah: ${b} × ${d} = ${den}.`, `Hasilnya ${P(n, den)}.`, ...akhiri(n, den)] });
    const g1 = fpb(a, d), g2 = fpb(c, b);
    if (a && c && (g1 > 1 || g2 > 1)) {
      const a2 = a / g1, d2 = d / g1, c2 = c / g2, b2 = b / g2;
      const l: string[] = ['Sebelum mengali, coret angka atas dan bawah (silang) yang bisa dibagi angka yang sama.'];
      if (g1 > 1) l.push(`${a} (atas kiri) dan ${d} (bawah kanan) sama-sama dibagi ${g1}: jadi ${a2} dan ${d2}.`);
      if (g2 > 1) l.push(`${c} (atas kanan) dan ${b} (bawah kiri) sama-sama dibagi ${g2}: jadi ${c2} dan ${b2}.`);
      l.push(`Sekarang kalikan angka yang kecil: ${P(a2, b2)} × ${P(c2, d2)} = ${P(a2 * c2, b2 * d2)}.`, ...akhiri(a2 * c2, b2 * d2));
      cara.push({ judul: 'Coret dulu, baru kali', langkah: l });
    }
    cara.push({
      judul: 'Arti "dari"',
      langkah: [
        `${P(a, b)} × ${P(c, d)} artinya ${P(a, b)} dari ${P(c, d)}.`,
        `Bagi ${P(c, d)} menjadi ${b} bagian sama besar: tiap bagian ${P(c, d * b)}.`,
        `Ambil ${a} bagian: ${a} × ${P(c, d * b)} = ${P(a * c, d * b)}.`,
        ...akhiri(a * c, d * b),
      ],
    });
  } else {
    n = a * d;
    den = b * c;
    cara.push({
      judul: 'Kali kebalikan',
      langkah: [`Balik pecahan kedua: ${P(c, d)} menjadi ${P(d, c)}. Tanda ÷ menjadi ×.`, `${P(a, b)} × ${P(d, c)}: atas × atas = ${n}, bawah × bawah = ${den}. Hasilnya ${P(n, den)}.`, ...akhiri(n, den)],
    });
    const T = kpk(b, d), p1 = (a * T) / b, p2 = (c * T) / d;
    cara.push({
      judul: 'Samakan penyebut, lalu bagi',
      langkah: [
        `Samakan penyebut dengan KPK(${b}, ${d}) = ${T}: ${P(a, b)} = ${P(p1, T)} dan ${P(c, d)} = ${P(p2, T)}.`,
        `Kalau ukuran potongannya sama, membagi pecahan cukup membagi banyak potongnya: ${p1} potong ÷ ${p2} potong.`,
        `${p1} ÷ ${p2} = ${P(p1, p2)}.`,
        ...akhiri(p1, p2),
      ],
    });
  }
  const g = n === 0 ? 1 : fpb(n, den);
  return { cara, n, d: den, N: n === 0 ? 0 : n / g, D: n === 0 ? 1 : den / g };
}

/* ------------------------------------------------------------ pembuat soal */

export function soalUbah(a: number, b: number, k: number): Soal {
  const T = b * k;
  return {
    tanya: `Ubah ${P(a, b)} menjadi pecahan berpenyebut ${T}. Isi pembilangnya.`,
    jawab: P(a * k, T),
    masukan: 'pecahan',
    penyebutTetap: T,
    cocok: (m) => {
      const p = bacaKotak(m);
      return !!p && p.w === 0 && p.b === T && p.a === a * k;
    },
    petunjuk: (m) => {
      const p = bacaKotak(m);
      if (!p) return null;
      if (p.a === a) return 'Penyebutnya dikali, tapi pembilangnya lupa ikut dikali dengan angka yang sama.';
      if (p.a === a + (T - b)) return `Pembilangnya ditambah ${T - b}. Seharusnya dikali, bukan ditambah: ${a} × ${k}.`;
      return null;
    },
    penjelasan: '',
    cara: [
      { judul: 'Cari pengalinya', langkah: [`${T} ÷ ${b} = ${k}. Jadi penyebut dikali ${k}.`, `Pembilang juga dikali ${k}: ${a} × ${k} = ${a * k}.`, `${P(a, b)} = ${P(a * k, T)}`] },
      {
        judul: 'Bayangkan potongan',
        langkah: [`${P(a, b)} artinya ${a} potong dari kue yang dipotong ${b}.`, `Supaya jadi ${T} potong, setiap potong dibelah lagi menjadi ${k}.`, `${a} potong × ${k} = ${a * k} potong kecil, jadi ${P(a * k, T)}.`],
      },
    ],
  };
}

export function soalOp(a: number, b: number, o: Op, c: number, d: number): Soal {
  const h = hitung(a, b, o, c, d);
  const { N, D } = h;
  return {
    tanya: `${P(a, b)} ${SIMBOL[o]} ${P(c, d)} = ?`,
    jawab: V(N, D),
    masukan: 'pecahan',
    format: 'Tulis dalam bentuk paling sederhana. Lebih dari 1? Tulis saja seperti 3/2.',
    cocok: cocokSederhana(N, D),
    petunjuk: (m) => {
      const v = nilaiKotak(m);
      if (!v) return null;
      const eq = (x: number, y: number) => y !== 0 && v[0] * y === x * v[1];
      if (eq(N, D)) return `Nilainya sudah benar, tapi masih bisa disederhanakan: atas dan bawah dibagi ${fpb(v[0], v[1])}.`;
      if ((o === '+' || o === '-') && b !== d) {
        const T = kpk(b, d);
        if (eq(o === '+' ? a + c : a - c, T)) return 'Penyebutnya sudah disamakan, tapi pembilangnya lupa ikut dikali.';
        if (eq(o === '+' ? a + c : a - c, o === '+' ? b + d : Math.abs(b - d)))
          return 'Penyebutnya ikut dijumlah atau dikurang. Penyebut tidak dihitung, tapi disamakan dulu.';
      }
      if (o === '/' && eq(a * c, b * d)) return 'Pecahan kedua lupa dibalik. Pada pembagian, pecahan kedua dibalik dulu, baru dikali.';
      if (o === '/' && eq(b * c, a * d)) return 'Yang dibalik pecahan pertama. Seharusnya yang dibalik pecahan kedua.';
      if (o === '*' && eq(a * d, b * c)) return 'Itu cara pembagian (pecahan kedua dibalik). Pada perkalian, langsung atas × atas dan bawah × bawah.';
      return null;
    },
    penjelasan: '',
    cara: h.cara,
  };
}

export function soalCampuranKeBiasa(w: number, r: number, d: number): Soal {
  const n = w * d + r;
  const g = fpb(n, d);
  const sederhana = g > 1 ? [`Bisa disederhanakan (bagi ${g}): ${P(n, d)} = ${V(n / g, d / g)}`] : [];
  return {
    tanya: `Ubah ${C(w, r, d)} menjadi pecahan biasa.`,
    jawab: P(n, d),
    masukan: 'pecahan',
    cocok: (m) => samaNilai(m, n, d) && bacaKotak(m)?.w === 0,
    petunjuk: (m) => {
      const v = nilaiKotak(m);
      if (!v) return null;
      const eq = (x: number) => v[0] * d === x * v[1];
      if (eq(w + r)) return 'Angka utuh langsung ditambah ke pembilang. Seharusnya angka utuh dikali penyebut dulu, baru ditambah pembilang.';
      if (eq(w * r)) return 'Angka utuh dikali pembilang. Seharusnya angka utuh dikali penyebut, lalu ditambah pembilang.';
      if (eq(Number(`${w}${r}`))) return 'Angkanya hanya ditempel. Hitung dulu: utuh × penyebut, lalu tambah pembilang.';
      if (eq(w * d)) return 'Pembilangnya lupa ditambahkan setelah utuh × penyebut.';
      return null;
    },
    penjelasan: '',
    cara: [
      {
        judul: 'Utuh × penyebut + pembilang',
        langkah: [`Angka utuh × penyebut: ${w} × ${d} = ${w * d}.`, `Tambah pembilang: ${w * d} + ${r} = ${n}.`, `Penyebutnya tetap ${d}: ${C(w, r, d)} = ${P(n, d)}`, ...sederhana],
      },
      {
        judul: 'Pecah jadi utuh + pecahan',
        langkah: [`${C(w, r, d)} = ${w} + ${P(r, d)}.`, `Tulis ${w} utuh sebagai pecahan berpenyebut ${d}: ${w} = ${P(w * d, d)} (setiap utuh = ${d} potong).`, `${P(w * d, d)} + ${P(r, d)} = ${P(n, d)}.`, ...sederhana],
      },
    ],
  };
}

export function soalBiasaKeCampuran(n: number, d: number): Soal {
  const w = Math.floor(n / d), r = n % d, g = fpb(r, d);
  const sederhana = g > 1 ? [`Bagian pecahannya bisa disederhanakan: ${C(w, r, d)} = ${C(w, r / g, d / g)}`] : [];
  const potong = Array.from({ length: w }, () => P(d, d));
  return {
    tanya: `Ubah ${P(n, d)} menjadi pecahan campuran.`,
    jawab: C(w, r, d),
    masukan: 'campuran',
    format: 'Isi angka utuh di kotak kiri, lalu pecahannya.',
    cocok: (m) => {
      const p = bacaKotak(m);
      return !!p && p.w === w && p.b > 0 && p.a > 0 && p.a * d === r * p.b;
    },
    petunjuk: (m) => {
      const p = bacaKotak(m);
      if (!p || p.b === 0) return null;
      if (p.w === w) return `Angka utuhnya sudah benar. Cek lagi sisanya: ${n} − (${w} × ${d}) = ${r}.`;
      if (p.a * d === r * p.b) return `Sisanya benar, tapi angka utuhnya belum. ${d} masuk ke ${n} sebanyak ${w} kali.`;
      return null;
    },
    penjelasan: '',
    cara: [
      {
        judul: 'Bagi bersisa',
        langkah: [
          `Bagi pembilang dengan penyebut: ${n} ÷ ${d} = ${w} sisa ${r}. (${d} × ${w} = ${d * w}, lalu ${n} − ${d * w} = ${r})`,
          `Hasil bagi (${w}) jadi angka utuh, sisa (${r}) jadi pembilang, penyebut tetap ${d}: ${C(w, r, d)}`,
          ...sederhana,
          `Cek: (${w} × ${d}) + ${r} = ${n} ✓`,
        ],
      },
      {
        judul: 'Kumpulkan yang utuh',
        langkah: [
          `Setiap ${d} potong = 1 utuh, yaitu ${P(d, d)}.`,
          `Pisahkan sebanyak mungkin ${P(d, d)} dari ${P(n, d)}: ${P(n, d)} = ${potong.join(' + ')} + ${P(r, d)}.`,
          `Ada ${w} utuh dan sisa ${P(r, d)}, jadi ${C(w, r, d)}.`,
          ...sederhana,
        ],
      },
    ],
  };
}

export function soalHitungCampuran(w1: number, r1: number, d1: number, o: Op, w2: number, r2: number, d2: number): Soal {
  const n1 = w1 * d1 + r1, n2 = w2 * d2 + r2;
  const tulis = (w: number, r: number, d: number) => (w ? C(w, r, d) : P(r, d));
  const awal: string[] = [];
  const ubah = (w: number, r: number, d: number, n: number) => `Ubah ${C(w, r, d)} jadi pecahan biasa: ${w} × ${d} + ${r} = ${n}, jadi ${P(n, d)}.`;
  if (w1) awal.push(ubah(w1, r1, d1, n1));
  if (w2) awal.push(ubah(w2, r2, d2, n2));
  const h = hitung(n1, d1, o, n2, d2);
  const { N, D } = h;
  const cara: Cara[] = h.cara.slice(0, o === '+' || o === '-' ? 1 : 2).map((c) => ({ judul: c.judul, langkah: [...awal, ...c.langkah] }));
  if (o === '+' || o === '-') {
    // Utuh dan pecahan dihitung terpisah (boleh untuk + dan −).
    const T = kpk(d1, d2), p1 = (r1 * T) / d1, p2 = (r2 * T) / d2;
    const l = [`Untuk ${o === '+' ? 'penjumlahan' : 'pengurangan'}, angka utuh dan pecahannya boleh dihitung terpisah.`, `Samakan penyebut pecahannya (KPK ${T}): ${P(r1, d1)} = ${P(p1, T)}, ${P(r2, d2)} = ${P(p2, T)}.`];
    let w = o === '+' ? w1 + w2 : w1 - w2, p = o === '+' ? p1 + p2 : p1 - p2;
    if (o === '-' && p < 0) {
      l.push(`${p1} potong kurang dari ${p2} potong, jadi pinjam 1 utuh dari ${w1}: ${C(w1, p1, T)} = ${C(w1 - 1, p1 + T, T)}.`);
      w -= 1;
      p += T;
    }
    l.push(`Utuh: ${o === '+' ? `${w1} + ${w2}` : `${w1} − ${w2}${p1 < p2 ? ' − 1' : ''}`} = ${w}. Pecahan: ${P(p, T)}.`);
    if (p >= T) {
      l.push(p === T ? `${P(p, T)} = 1 utuh, jadi utuhnya bertambah 1.` : `${P(p, T)} lebih dari 1: ${P(p, T)} = 1 + ${P(p - T, T)}, jadi utuhnya bertambah 1.`);
      w += 1;
      p -= T;
    }
    l.push(`Gabungkan: ${p ? (w ? C(w, p, T) : P(p, T)) : `${w}`}.`);
    if (p && fpb(p, T) > 1) l.push(`Sederhanakan pecahannya: ${w ? C(w, p / fpb(p, T), T / fpb(p, T)) : P(p / fpb(p, T), T / fpb(p, T))}.`);
    cara.push({ judul: 'Utuh dan pecahan terpisah', langkah: l });
    cara.push({ judul: h.cara[1].judul, langkah: [...awal, ...h.cara[1].langkah] });
  }
  return {
    tanya: `${tulis(w1, r1, d1)} ${SIMBOL[o]} ${tulis(w2, r2, d2)} = ?`,
    jawab: D === 1 ? `${N}` : N > D ? `${campuran(N, D)} (atau ${P(N, D)})` : P(N, D),
    masukan: 'campuran',
    format: 'Tulis paling sederhana: boleh pecahan biasa (kotak utuh dikosongkan) atau campuran.',
    jebakan: o === '*' || o === '/',
    cocok: cocokSederhana(N, D),
    petunjuk: (m) => {
      const p = bacaKotak(m);
      if (!p) return null;
      if (samaNilai(m, N, D)) return 'Nilainya sudah benar, tapi belum paling sederhana. Sederhanakan pecahannya, atau pindahkan kelebihan ke angka utuh.';
      if (o === '*' && p.w === w1 * w2 && p.b && p.a * d1 * d2 === r1 * r2 * p.b)
        return 'Angka utuh dan pecahannya dikali terpisah. Itu tidak boleh: ubah dulu jadi pecahan biasa, baru dikali.';
      if (o === '/') return 'Ubah dulu kedua pecahan campuran jadi pecahan biasa, lalu balik pecahan kedua dan kalikan.';
      return null;
    },
    penjelasan: '',
    cara: cara.slice(0, 3),
  };
}

const PERSEN: Record<number, number> = { 2: 50, 4: 25, 5: 20, 10: 10 };

export function soalDari(a: number, b: number, N: number): Soal {
  const kanan = (a * N) / b, satu = N / b;
  const cara: Cara[] =
    N % b === 0
      ? [
          { judul: 'Bagi dulu, baru kali', langkah: [`Bagi ${N} dengan penyebut: ${N} ÷ ${b} = ${satu}. (satu bagian isinya ${satu})`, `Kali dengan pembilang: ${satu} × ${a} = ${kanan}. (ambil ${a} bagian)`] },
          { judul: 'Kali dulu, baru bagi', langkah: [`"Dari" artinya ×: ${P(a, b)} × ${N} = ${a} × ${N} ÷ ${b}.`, `${a} × ${N} = ${a * N}.`, `${a * N} ÷ ${b} = ${kanan}.`] },
        ]
      : [
          { judul: 'Kali dulu, baru bagi', langkah: [`${N} tidak habis dibagi ${b}, jadi kalikan dulu: ${a} × ${N} = ${a * N}.`, `Lalu bagi dengan penyebut: ${a * N} ÷ ${b} = ${kanan}.`] },
          { judul: 'Bagi dulu sebagai pecahan', langkah: [`Satu bagian: ${N} ÷ ${b} = ${P(N, b)}.`, `Ambil ${a} bagian: ${a} × ${P(N, b)} = ${P(a * N, b)} = ${kanan}.`] },
        ];
  if (PERSEN[b]) {
    const p = PERSEN[b] * a;
    cara.push({ judul: 'Lewat persen', langkah: [`${P(a, b)} = ${p}%, artinya ${p} dari setiap 100.`, `${p}% dari ${N} = ${p} × ${N} ÷ 100.`, `${p} × ${N} = ${p * N}, lalu ÷ 100 = ${kanan}.`] });
  }
  return {
    tanya: `${P(a, b)} dari ${N} = ?`,
    jawab: String(kanan),
    masukan: 'angka',
    cocok: (m) => Number(m.trim()) === kanan,
    petunjuk: (m) => {
      const u = Number(m.trim());
      if (u === satu && a !== 1) return `Itu baru satu bagian (${N} ÷ ${b} = ${satu}). Kalikan lagi dengan pembilang ${a}.`;
      if (u === N * a) return `Lupa dibagi penyebut. ${N} × ${a} = ${N * a}, lalu dibagi ${b} = ${kanan}.`;
      if (u === (N * b) / a) return 'Pembilang dan penyebutnya tertukar. Bagi dengan penyebut (bawah), kali dengan pembilang (atas).';
      return null;
    },
    penjelasan: 'Kata "dari" artinya ×.',
    cara,
  };
}

const koma = (x: number) => x.toFixed(3).replace('.', ',');

export function soalBanding(a1: number, b1: number, a2: number, b2: number): Soal {
  const X = a1 * b2, Y = a2 * b1;
  const tanda = X > Y ? '>' : X < Y ? '<' : '=';
  const L = kpk(b1, b2), q1 = (a1 * L) / b1, q2 = (a2 * L) / b2;
  return {
    tanya: `${P(a1, b1)}  ?  ${P(a2, b2)}   Pilih tanda yang benar.`,
    jawab: `${P(a1, b1)} ${tanda} ${P(a2, b2)}`,
    pilihan: ['<', '=', '>'],
    cocok: (m) => m === tanda,
    petunjuk: (m) => {
      const atas = a1 > a2 ? '>' : a1 < a2 ? '<' : '=';
      const bawah = b1 > b2 ? '>' : b1 < b2 ? '<' : '=';
      if (b1 !== b2 && m === atas) return 'Jangan hanya membandingkan pembilangnya. Penyebutnya berbeda, jadi pakai kali silang.';
      if (a1 === a2 && m === bawah) return 'Penyebut lebih besar berarti potongannya lebih kecil, jadi pecahannya lebih kecil.';
      return null;
    },
    penjelasan: '',
    cara: [
      {
        judul: 'Kali silang',
        langkah: [`Pembilang kiri × penyebut kanan: ${a1} × ${b2} = ${X}.`, `Pembilang kanan × penyebut kiri: ${a2} × ${b1} = ${Y}.`, `${X} ${tanda} ${Y}, jadi ${P(a1, b1)} ${tanda} ${P(a2, b2)}.`],
      },
      {
        judul: 'Samakan penyebut (KPK)',
        langkah: [`KPK dari ${b1} dan ${b2} adalah ${L}.`, `${P(a1, b1)} = ${P(q1, L)} dan ${P(a2, b2)} = ${P(q2, L)}.`, `Penyebut sudah sama, bandingkan pembilangnya: ${q1} ${tanda} ${q2}.`],
      },
      {
        judul: 'Ubah ke desimal',
        langkah: [`${P(a1, b1)} = ${a1} ÷ ${b1} ≈ ${koma(a1 / b1)}.`, `${P(a2, b2)} = ${a2} ÷ ${b2} ≈ ${koma(a2 / b2)}.`, `${koma(a1 / b1)} ${tanda} ${koma(a2 / b2)}, jadi ${P(a1, b1)} ${tanda} ${P(a2, b2)}.`],
      },
    ],
  };
}

/* ------------------------------------------------------------ mode */

const PENYEBUT = [2, 3, 4, 5, 6, 8, 10] as const;

function modeOp(id: string, nama: string, o: Op, penjelasan: string[], trik: string[]): ModeArena {
  return {
    id,
    nama,
    penjelasan,
    trik,
    acak: (r) => {
      let a1: number, b1: number, a2: number, b2: number;
      do {
        b1 = acakBulat(r, 2, 10);
        b2 = acakBulat(r, 2, 10);
        a1 = acakBulat(r, 1, b1 - 1);
        a2 = acakBulat(r, 1, b2 - 1);
      } while (((o === '+' || o === '-') && b1 === b2) || a1 * b2 === a2 * b1);
      if (o === '-' && a1 * b2 < a2 * b1) [a1, b1, a2, b2] = [a2, b2, a1, b1];
      return soalOp(a1, b1, o, a2, b2);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', atas: 'a', bawah: 'b' }, { jenis: 'teks', teks: SIMBOL[o] }, { jenis: 'pecahan', atas: 'c', bawah: 'd' }],
      awal: { a: '2', b: '3', c: '1', d: '4' },
      buat: (v) => {
        const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => angka(v, k));
        if ([a, b, c, d].some(Number.isNaN)) return 'Isi keempat angkanya dulu.';
        if (b < 1 || d < 1) return 'Penyebut tidak boleh 0.';
        if (o === '/' && c === 0) return 'Tidak bisa dibagi 0. Pembilang pecahan kedua jangan 0.';
        if (o === '-' && a * d < c * b) return 'Hasilnya akan negatif. Tukar urutan kedua pecahan.';
        return soalOp(a, b, o, c, d);
      },
    },
  };
}

export const MODE_PECAHAN: ModeArena[] = [
  {
    id: 'ubah',
    nama: 'Ubah penyebut',
    penjelasan: [
      'Ubah penyebut artinya menulis pecahan yang nilainya sama, tapi potongannya dibuat lebih kecil. Contoh 1/2 = 2/4: pizza yang dipotong 2, tiap potongnya dibelah dua lagi.',
      'Kalau penyebut dikali 2, pembilang juga dikali 2. Ini langkah pertama sebelum menambah atau mengurangi pecahan yang penyebutnya berbeda.',
    ],
    trik: [
      "Cari dulu 'kali berapa': penyebut baru ÷ penyebut lama. Contoh 3/4 → …/20: 20 ÷ 4 = 5, jadi pembilangnya 3 × 5 = 15.",
      'Pembilang dan penyebut selalu dikali angka yang SAMA, jadi nilainya tidak berubah.',
      'Untuk menyederhanakan, lakukan kebalikannya: bagi pembilang dan penyebut dengan FPB-nya.',
    ],
    acak: (r) => {
      const b = pilihAcak(r, PENYEBUT);
      return soalUbah(acakBulat(r, 1, b - 1), b, acakBulat(r, 2, 5));
    },
    isian: {
      bagian: [{ jenis: 'pecahan', atas: 'a', bawah: 'b' }, { jenis: 'teks', teks: 'jadi penyebut' }, { jenis: 'angka', id: 't', label: 'penyebut baru' }],
      awal: { a: '2', b: '3', t: '12' },
      buat: (v) => {
        const [a, b, t] = ['a', 'b', 't'].map((k) => angka(v, k));
        if ([a, b, t].some(Number.isNaN)) return 'Isi pembilang, penyebut, dan penyebut barunya dulu.';
        if (b < 1 || t < 1) return 'Penyebut tidak boleh 0.';
        if (t <= b || t % b) return `Penyebut baru harus kelipatan ${b} yang lebih besar, misalnya ${b * 2}, ${b * 3}, atau ${b * 4}.`;
        return soalUbah(a, b, t / b);
      },
    },
  },
  modeOp('tambah', 'Tambah', '+', ['Samakan penyebut dulu, lalu jumlahkan pembilangnya. Penyebut tidak ikut dijumlahkan.'], ['Pembilang 1: 1/a + 1/b = (a + b)/(a × b). Contoh 1/3 + 1/4 = 7/12.', 'Kalau satu penyebut kelipatan yang lain (1/4 + 3/8), cukup ubah yang kecil: 2/8 + 3/8 = 5/8.', 'Kali silang cepat: a/b + c/d = (a × d + c × b)/(b × d), lalu sederhanakan.']),
  modeOp('kurang', 'Kurang', '-', ['Samakan penyebut dulu, lalu kurangkan pembilangnya. Penyebut tidak ikut dikurangkan.'], ['Pembilang 1: 1/a − 1/b = (b − a)/(a × b). Contoh 1/3 − 1/5 = 2/15.', 'Kali silang cepat: a/b − c/d = (a × d − c × b)/(b × d).', '1 − a/b = (b − a)/b. Contoh 1 − 3/8 = 5/8.']),
  modeOp('kali', 'Kali', '*', ['Atas × atas, bawah × bawah. Tidak perlu menyamakan penyebut.', 'Supaya angkanya kecil, coret dulu angka atas dan bawah yang bisa dibagi angka yang sama.'], ['Coret silang: di 4/9 × 3/8, coret 4 dengan 8 dan 3 dengan 9 → 1/3 × 1/2 = 1/6.', 'Kali dengan bilangan bulat: n × a/b = (n × a)/b; coret n dengan b bila bisa.', 'Hasil kali dua pecahan kurang dari 1 selalu lebih kecil dari keduanya.']),
  modeOp('bagi', 'Bagi', '/', ['Balik pecahan kedua, ganti ÷ jadi ×, lalu kalikan. Pecahan pertama tidak dibalik.', '1/2 ÷ 1/4 artinya "ada berapa potong seperempat di dalam setengah?" Jawabannya 2.'], ['Penyebut sama? Cukup bagi pembilangnya: 6/7 ÷ 2/7 = 6 ÷ 2 = 3.', 'Dibagi pecahan kurang dari 1 membuat hasilnya lebih BESAR: 3 ÷ 1/2 = 6.', 'Bagi dengan 1/n sama dengan kali n.']),
  {
    id: 'c2b',
    nama: 'Campuran → biasa',
    penjelasan: ['Pecahan campuran = angka utuh + pecahan. Untuk mengubahnya: utuh × penyebut, lalu tambah pembilang. Penyebutnya tetap.', 'Contoh: 2 1/4 → (2 × 4) + 1 = 9 → 9/4. Artinya 2 pizza utuh (8 potong) ditambah 1 potong.'],
    trik: [
      'Rumus cepat: (utuh × penyebut) + pembilang, penyebut tetap. Contoh 3 2/5 → 15 + 2 = 17 → 17/5.',
      'Cek balik: 17 ÷ 5 = 3 sisa 2, berarti kembali ke 3 2/5.',
    ],
    acak: (r) => {
      const d = acakBulat(r, 2, 9);
      return soalCampuranKeBiasa(acakBulat(r, 1, 5), acakBulat(r, 1, d - 1), d);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', utuh: 'w', atas: 'a', bawah: 'b' }],
      awal: { w: '2', a: '1', b: '3' },
      buat: (v) => {
        const [w, a, b] = ['w', 'a', 'b'].map((k) => angka(v, k));
        if ([w, a, b].some(Number.isNaN)) return 'Isi angka utuh, pembilang, dan penyebutnya dulu.';
        if (w < 1) return 'Angka utuhnya minimal 1.';
        if (b < 2) return 'Penyebutnya minimal 2.';
        if (a < 1 || a >= b) return `Pembilang harus lebih kecil dari penyebut (1 sampai ${b - 1}), supaya bagian pecahannya kurang dari 1.`;
        return soalCampuranKeBiasa(w, a, b);
      },
    },
  },
  {
    id: 'b2c',
    nama: 'Biasa → campuran',
    penjelasan: ['Bagi pembilang dengan penyebut. Hasil baginya jadi angka utuh, sisanya jadi pembilang, penyebutnya tetap.', 'Contoh: 11/3 → 11 ÷ 3 = 3 sisa 2 → 3 2/3. Cek: (3 × 3) + 2 = 11.'],
    trik: [
      'Cari kelipatan penyebut terbesar yang tidak melebihi pembilang: 23/4 → 20 adalah 5 × 4, sisanya 3 → 5 3/4.',
      'Kalau sisanya 0, hasilnya bilangan bulat: 12/4 = 3.',
    ],
    acak: (r) => {
      const d = acakBulat(r, 2, 9);
      return soalBiasaKeCampuran(acakBulat(r, 1, 5) * d + acakBulat(r, 1, d - 1), d);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', atas: 'a', bawah: 'b' }],
      awal: { a: '11', b: '3' },
      buat: (v) => {
        const [a, b] = ['a', 'b'].map((k) => angka(v, k));
        if ([a, b].some(Number.isNaN)) return 'Isi pembilang dan penyebutnya dulu.';
        if (b < 2) return 'Penyebutnya minimal 2.';
        if (a <= b) return 'Pembilang harus lebih besar dari penyebut (pecahan tidak sejati), supaya bisa jadi pecahan campuran.';
        if (a % b === 0) return `${a} habis dibagi ${b}, hasilnya ${a / b} utuh tanpa sisa, jadi tidak ada bentuk campurannya.`;
        return soalBiasaKeCampuran(a, b);
      },
    },
  },
  {
    id: 'opc',
    nama: 'Hitung campuran',
    penjelasan: ['Ubah dulu setiap pecahan campuran jadi pecahan biasa, baru hitung seperti biasa.', 'Jangan menghitung angka utuh dan pecahannya terpisah, terutama untuk kali dan bagi.'],
    trik: [
      'Tambah/kurang: boleh hitung utuh dengan utuh dan pecahan dengan pecahan, lalu rapikan. Kali/bagi: WAJIB ubah ke pecahan biasa dulu.',
      'Sebelum mengali, coret faktor yang sama di atas dan bawah supaya angkanya kecil.',
      'Bagi pecahan = kali dengan kebalikannya: 3/4 ÷ 1/2 = 3/4 × 2/1.',
    ],
    acak: (r) => {
      let d1 = acakBulat(r, 2, 6), d2 = acakBulat(r, 2, 6), w1 = acakBulat(r, 1, 3), w2 = acakBulat(r, 1, 3);
      let r1 = acakBulat(r, 1, d1 - 1), r2 = acakBulat(r, 1, d2 - 1);
      const o = pilihAcak(r, ['+', '-', '*', '/'] as const);
      if (o === '-' && (w1 * d1 + r1) * d2 < (w2 * d2 + r2) * d1) [w1, r1, d1, w2, r2, d2] = [w2, r2, d2, w1, r1, d1];
      return soalHitungCampuran(w1, r1, d1, o, w2, r2, d2);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', utuh: 'w1', atas: 'a', bawah: 'b' }, { jenis: 'tanda', id: 'o', pilihan: ['+', '−', '×', '÷'] }, { jenis: 'pecahan', utuh: 'w2', atas: 'c', bawah: 'd' }],
      awal: { w1: '2', a: '1', b: '4', o: '×', w2: '1', c: '1', d: '3' },
      buat: (v) => {
        const w1 = Number.isNaN(angka(v, 'w1')) ? 0 : angka(v, 'w1');
        const w2 = Number.isNaN(angka(v, 'w2')) ? 0 : angka(v, 'w2');
        const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => angka(v, k));
        const o = DARI_SIMBOL[v.o] ?? '+';
        if ([a, b, c, d].some(Number.isNaN)) return 'Isi pembilang dan penyebut kedua pecahan. Kotak utuh boleh kosong.';
        if (b < 2 || d < 2) return 'Penyebutnya minimal 2.';
        if (a >= b || c >= d) return 'Pada pecahan campuran, pembilang harus lebih kecil dari penyebut.';
        const n1 = w1 * b + a, n2 = w2 * d + c;
        if (o === '-' && n1 * d < n2 * b) return 'Hasilnya akan negatif. Tukar urutan kedua pecahan.';
        if (o === '/' && n2 === 0) return 'Tidak bisa dibagi 0.';
        return soalHitungCampuran(w1, a, b, o, w2, c, d);
      },
    },
  },
  {
    id: 'dari',
    nama: 'Pecahan dari angka',
    penjelasan: ['Bagi angkanya dengan penyebut, lalu kali dengan pembilang. Kata "dari" artinya ×.', 'Contoh: 1/3 dari 27 → 27 ÷ 3 = 9 → 9 × 1 = 9. Contoh lain: 3/4 dari 480 → 480 ÷ 4 = 120 → 120 × 3 = 360.'],
    trik: [
      'Bagi dulu baru kali, angkanya tetap kecil: 3/8 dari 64 → 64 ÷ 8 = 8 → 8 × 3 = 24.',
      'Hafalkan: 1/2 = 50%, 1/4 = 25%, 1/5 = 20%, 1/8 = 12,5%. Jadi 12,5% dari 80 sama dengan 80 ÷ 8 = 10.',
      '3/4 dari N = N − 1/4 dari N. Contoh 3/4 dari 48 = 48 − 12 = 36.',
    ],
    acak: (r) => {
      const b = pilihAcak(r, PENYEBUT);
      const k = pilihAcak(r, [acakBulat(r, 2, 12), acakBulat(r, 2, 12) * 5, acakBulat(r, 2, 20) * 10]);
      return soalDari(acakBulat(r, 1, b - 1), b, b * k);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', atas: 'a', bawah: 'b' }, { jenis: 'teks', teks: 'dari' }, { jenis: 'angka', id: 'n', label: 'angka' }],
      awal: { a: '3', b: '4', n: '480' },
      buat: (v) => {
        const [a, b, n] = ['a', 'b', 'n'].map((k) => angka(v, k));
        if ([a, b, n].some(Number.isNaN)) return 'Isi pecahan dan angkanya dulu.';
        if (b < 1) return 'Penyebut tidak boleh 0.';
        if (n < 1) return 'Angkanya minimal 1.';
        if ((a * n) % b) return `Supaya hasilnya bulat, pilih angka yang habis dibagi ${b}, misalnya ${b * 5}, ${b * 10}, atau ${b * 12}.`;
        return soalDari(a, b, n);
      },
    },
  },
  {
    id: 'banding',
    nama: 'Bandingkan',
    penjelasan: ['Kali silang: pembilang kiri × penyebut kanan, lalu pembilang kanan × penyebut kiri. Hasil yang lebih besar menunjukkan pecahan yang lebih besar.', 'Contoh: 3/5 dan 5/8 → 3 × 8 = 24 dan 5 × 5 = 25 → 24 < 25, jadi 3/5 < 5/8.'],
    trik: [
      'Penyebut sama → bandingkan pembilang. Pembilang sama → yang penyebutnya lebih KECIL justru lebih besar (1/3 > 1/5).',
      'Bandingkan dengan 1/2: 3/7 kurang dari setengah, 4/7 lebih dari setengah.',
      'Selisih ke 1: 7/8 kurang 1/8 dan 8/9 kurang 1/9; karena 1/9 lebih kecil, 8/9 lebih besar.',
    ],
    acak: (r) => {
      const b1 = acakBulat(r, 2, 12), a1 = acakBulat(r, 1, b1 - 1);
      let a2: number, b2: number;
      if (acakBulat(r, 1, 6) === 1) {
        const m = acakBulat(r, 2, 3);
        a2 = a1 * m;
        b2 = b1 * m;
      } else
        do {
          b2 = acakBulat(r, 2, 12);
          a2 = acakBulat(r, 1, b2 - 1);
        } while (a1 * b2 === a2 * b1);
      return soalBanding(a1, b1, a2, b2);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', atas: 'a', bawah: 'b' }, { jenis: 'teks', teks: '?' }, { jenis: 'pecahan', atas: 'c', bawah: 'd' }],
      awal: { a: '3', b: '5', c: '5', d: '8' },
      buat: (v) => {
        const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => angka(v, k));
        if ([a, b, c, d].some(Number.isNaN)) return 'Isi keempat angkanya dulu.';
        if (b < 1 || d < 1) return 'Penyebut tidak boleh 0.';
        return soalBanding(a, b, c, d);
      },
    },
  },
];

export const ARENA_PECAHAN: BabArena = {
  id: 'pecahan',
  judul: 'Arena latihan pecahan',
  ajakan: 'Pilih jenis soal, ambil soal acak sepuasnya, atau tulis soalmu sendiri. Setiap jawaban diberi beberapa cara penyelesaiannya.',
  warna: 'var(--bab-pecahan)',
  mode: MODE_PECAHAN,
};
