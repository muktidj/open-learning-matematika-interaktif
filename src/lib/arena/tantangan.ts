/**
 * Arena latihan: Tantangan hitung cepat (lintas bab). Lihat docs/SPEC.md F9, F9a (dan F6 untuk aturan "banyak cara").
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 * Fungsi murni: semua keacakan datang dari parameter `acak`.
 */
import { acakBulat, adalahPrima, bacaBilangan, fpb, kpk, pilihAcak } from '../matematika.ts';
import { bacaRupiah, bulatkan, formatAngka, formatRupiah } from '../desimal-persen.ts';
import { kocok, type Cara, type Pahami, type Soal } from '../soal/jenis.ts';
import { angka, type BabArena, type ModeArena } from './jenis.ts';

/* ------------------------------------------------------------ bantuan */

/** Angka gaya Indonesia (titik ribuan, koma desimal). */
const f = (x: number, digit = 4) => formatAngka(bulatkan(x, 6), digit);
const rp = formatRupiah;
/** Bilangan bertanda dengan minus tipografis: -4 → "−4". */
const tb = (x: number) => (x < 0 ? `−${f(-x)}` : f(x));
const EPS = 1e-9;
const bulat = (x: number) => Math.abs(x - Math.round(x)) < EPS;

/** Baca jawaban ketikan: "1.200", "1200", "0,5", "2 2/5", "25%", "Rp96.000". */
export function nilaiKetik(m: string): number | null {
  const t = m.trim().replace(/\s*%$/, '').replace(/^rp\.?\s*/i, '');
  if (!t) return null;
  return bacaRupiah(t) ?? bacaBilangan(t);
}
const cocokAngka = (target: number) => (m: string) => {
  const x = nilaiKetik(m);
  return x !== null && Math.abs(x - target) < EPS;
};

interface Kecoh {
  teks: string;
  pesan?: string;
}

interface DasarSoal {
  tanya: string;
  penjelasan: string;
  cara: Cara[];
  pahami?: Pahami;
  jebakan?: boolean;
}

/**
 * Soal pilihan ganda: jawaban benar + sampai 4 pengecoh (kesalahan umum dulu, lalu cadangan),
 * tanpa duplikat (juga tanpa dua opsi yang nilainya sama), urutan diacak.
 */
function soalPilihan(acak: () => number, d: DasarSoal, benar: string, kecoh: Kecoh[], cadangan: string[] = []): Soal {
  const kunci = (t: string) => {
    const v = nilaiKetik(t);
    return v === null ? t.trim().toLowerCase() : `#${bulatkan(v, 6)}`;
  };
  const dipakai = new Set([kunci(benar)]);
  const opsi: Kecoh[] = [];
  for (const k of [...kecoh, ...cadangan.map((teks) => ({ teks }))]) {
    if (opsi.length >= 4) break;
    const kk = kunci(k.teks);
    if (dipakai.has(kk)) continue;
    dipakai.add(kk);
    opsi.push(k);
  }
  const pesan = new Map(opsi.filter((k) => k.pesan).map((k) => [k.teks, k.pesan!]));
  const nilaiBenar = nilaiKetik(benar);
  return {
    ...d,
    jawab: benar,
    pilihan: kocok(acak, [benar, ...opsi.map((k) => k.teks)]),
    cocok: (m) => m.trim() === benar || (nilaiBenar !== null && cocokAngka(nilaiBenar)(m)),
    petunjuk: (m) => pesan.get(m.trim()) ?? null,
  };
}

/** Sebagian pecahan yang enak dihafal: [pembilang, penyebut]. */
const HAFAL: [number, number][] = [
  [1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 10], [3, 10], [7, 10], [1, 20], [3, 20], [1, 25], [2, 25],
];

/* ------------------------------------------------------------ 1. hitung campuran */

type Bentuk = 'desimal' | 'pecahan' | 'persen';
export interface Suku {
  a: number;
  b: number;
  n: number;
  bentuk: Bentuk;
  tanda: 1 | -1;
}
const nilaiSuku = (s: Suku) => (s.a * s.n) / s.b;
function tulisFaktor(s: Suku): string {
  if (s.bentuk === 'desimal') return f(s.a / s.b);
  if (s.bentuk === 'pecahan') return `${s.a}/${s.b}`;
  return `${f((100 * s.a) / s.b)}%`;
}
const tulisSuku = (s: Suku) => (s.bentuk === 'persen' ? `${tulisFaktor(s)} dari ${s.n}` : `${tulisFaktor(s)} × ${s.n}`);
const banyakKoma = (x: number) => (f(x).split(',')[1] ?? '').length;

function langkahBiasa(s: Suku): string {
  const v = f(nilaiSuku(s));
  if (s.bentuk === 'desimal') {
    const k = banyakKoma(s.a / s.b), D = Math.round((s.a / s.b) * 10 ** k);
    return `${tulisSuku(s)}: hitung tanpa koma ${D} × ${s.n} = ${f(D * s.n)}, lalu geser koma ${k} tempat ke kiri → ${v}.`;
  }
  if (s.bentuk === 'pecahan') return s.a === 1 ? `${tulisSuku(s)}: ${s.n} ÷ ${s.b} = ${v}.` : `${tulisSuku(s)}: ${s.n} ÷ ${s.b} = ${f(s.n / s.b)}, lalu × ${s.a} = ${v}.`;
  const p = (100 * s.a) / s.b;
  return `${tulisSuku(s)} = ${f(p)} × ${s.n} ÷ 100 = ${f(p * s.n)} ÷ 100 = ${v}.`;
}
function langkahPecahan(s: Suku): string {
  const v = f(nilaiSuku(s));
  const awal = s.bentuk === 'pecahan' ? `${s.a}/${s.b} sudah berbentuk pecahan` : `${tulisFaktor(s)} = ${s.a}/${s.b}`;
  return s.a === 1 ? `${awal}, jadi cukup ${s.n} ÷ ${s.b} = ${v}.` : `${awal}, jadi ${s.n} ÷ ${s.b} × ${s.a} = ${f(s.n / s.b)} × ${s.a} = ${v}.`;
}
const gabung = (suku: Suku[], nilai: (s: Suku) => string) => suku.map((s, i) => (i === 0 ? nilai(s) : `${s.tanda > 0 ? '+' : '−'} ${nilai(s)}`)).join(' ');

export function soalCampuran(acak: () => number, suku: Suku[]): Soal {
  const total = suku.reduce((t, s) => t + s.tanda * nilaiSuku(s), 0);
  const ringkas = `${gabung(suku, (s) => f(nilaiSuku(s)))} = ${f(total)}`;
  const cara: Cara[] = [
    { judul: 'Hitung satu per satu', langkah: ['Kali dan "dari" dikerjakan lebih dulu daripada tambah dan kurang.', ...suku.map(langkahBiasa), `Gabungkan: ${ringkas}.`] },
    {
      judul: 'Trik: ubah ke pecahan',
      langkah: ['Ubah desimal dan persen menjadi pecahan hafalan, lalu bagi dulu baru kali supaya angkanya kecil.', ...suku.map(langkahPecahan), `Gabungkan: ${ringkas}.`],
    },
  ];
  const kecoh: Kecoh[] = [];
  if (suku.some((s) => s.tanda < 0))
    kecoh.push({ teks: f(suku.reduce((t, s) => t + nilaiSuku(s), 0)), pesan: 'Ada tanda kurang (−) yang ikut dijumlah. Perhatikan lagi tanda di depan setiap suku.' });
  for (const s of suku) {
    const v = nilaiSuku(s);
    if (s.bentuk === 'persen') {
      const salah = total - s.tanda * v + s.tanda * (((100 * s.a) / s.b) * s.n);
      if (salah >= 0) kecoh.push({ teks: f(salah), pesan: `${tulisSuku(s)} lupa dibagi 100. Hasilnya ${f(v)}, bukan ${f(((100 * s.a) / s.b) * s.n)}.` });
    }
    if (s.bentuk === 'desimal') {
      const salah = total - s.tanda * v + s.tanda * v * 10;
      if (salah >= 0) kecoh.push({ teks: f(salah), pesan: `Cek letak koma: ${tulisSuku(s)} = ${f(v)}. Hitung tanpa koma dulu, lalu geser koma sebanyak angka di belakang koma.` });
    }
    if (s.bentuk === 'pecahan' && s.a > 1) {
      const balik = (s.n * s.b) / s.a;
      const salah = total - s.tanda * v + s.tanda * balik;
      if (bulat(balik) && salah >= 0 && salah <= 3 * total) kecoh.push({ teks: f(salah), pesan: `${s.a}/${s.b} × ${s.n} artinya bagi ${s.b} lalu kali ${s.a}, bukan sebaliknya.` });
    }
  }
  const cadangan = [2, -2, 4, -4, 10, 1, -1].map((x) => total + x).filter((x) => x >= 0).map((x) => f(x));
  return soalPilihan(
    acak,
    { tanya: `Hitung: ${gabung(suku, tulisSuku)} = ?`, penjelasan: 'Ubah desimal dan persen ke pecahan yang kamu hafal, lalu kerjakan kali sebelum tambah dan kurang.', cara },
    f(total),
    kecoh,
    cadangan,
  );
}

function acakCampuran(acak: () => number): Soal {
  for (;;) {
    const bentuk = kocok(acak, ['desimal', 'pecahan', 'persen'] as Bentuk[]);
    const tanda = pilihAcak(acak, [[1, 1, -1], [1, -1, 1], [1, 1, 1], [1, -1, -1]] as (1 | -1)[][]);
    const suku: Suku[] = bentuk.map((bt, i) => {
      const [a, b] = pilihAcak(acak, HAFAL);
      return { a, b, n: b * acakBulat(acak, 2, Math.max(2, Math.floor(160 / b))), bentuk: bt, tanda: tanda[i] };
    });
    const total = suku.reduce((t, s) => t + s.tanda * nilaiSuku(s), 0);
    if (total > 0 && bulat(total)) return soalCampuran(acak, suku);
  }
}

/* ------------------------------------------------------------ 2. bandingkan P dan Q */

type Hub = '>' | '<' | '=' | '?';
export const PILIHAN_PQ: Record<Hub, string> = { '>': 'P > Q', '<': 'P < Q', '=': 'P = Q', '?': 'Hubungan P dan Q tidak bisa ditentukan' };
const hubDari = (p: number, q: number): Hub => (Math.abs(p - q) < EPS ? '=' : p > q ? '>' : '<');
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const pangkat = (a: number, m: number) => `${a}${String(m).split('').map((c) => SUP[+c]).join('')}`;

function soalPQ(syarat: string, P: string, Q: string, hub: Hub, cara: Cara[], pesan: Partial<Record<Hub, string>>, jebakan = false): Soal {
  const rapat = (t: string) => t.replace(/\s+/g, '').toLowerCase();
  return {
    tanya: `${syarat ? `${syarat} ` : ''}P = ${P}. Q = ${Q}. Bagaimana hubungan P dan Q?`,
    jawab: PILIHAN_PQ[hub],
    pilihan: (['>', '<', '=', '?'] as Hub[]).map((h) => PILIHAN_PQ[h]),
    cocok: (m) => rapat(m) === rapat(PILIHAN_PQ[hub]),
    petunjuk: (m) => {
      const h = (Object.keys(PILIHAN_PQ) as Hub[]).find((k) => rapat(PILIHAN_PQ[k]) === rapat(m));
      return h && h !== hub ? (pesan[h] ?? null) : null;
    },
    penjelasan: hub === '?' ? 'Kalau P dan Q bisa saling mendahului bergantung nilai yang belum diketahui, hubungannya tidak bisa ditentukan.' : 'Kalau P dan Q bisa dihitung tepat, hubungannya selalu bisa ditentukan.',
    jebakan,
    cara,
  };
}
const PESAN_TENTU = 'P dan Q bisa dihitung tepat, tidak ada yang belum diketahui. Jadi hubungannya pasti bisa ditentukan.';

export function soalPersenTukar(x: number, y: number, x2: number): Soal {
  const P = (x * y) / 100, Q = (y * x2) / 100, hub = hubDari(P, Q);
  const l2 = [`${x}% dari ${y} = ${y}% dari ${x}, karena keduanya sama dengan ${x} × ${y} ÷ 100.`];
  if (x2 === x) l2.push(`Jadi P = ${y}% dari ${x}, persis sama dengan Q. P = Q tanpa perlu menghitung.`);
  else l2.push(`Jadi P = ${y}% dari ${x}, sedangkan Q = ${y}% dari ${x2}. Persennya sama, tinggal bandingkan ${x} dan ${x2}.`, `${x} ${hubDari(x, x2)} ${x2}, jadi ${PILIHAN_PQ[hub]}.`);
  const salah = `Coba hitung lagi: P = ${f(P)} dan Q = ${f(Q)}.`;
  return soalPQ(
    '',
    `${x}% dari ${y}`,
    `${y}% dari ${x2}`,
    hub,
    [
      { judul: 'Hitung keduanya', langkah: [`P = ${x} × ${y} ÷ 100 = ${f(x * y)} ÷ 100 = ${f(P)}.`, `Q = ${y} × ${x2} ÷ 100 = ${f(y * x2)} ÷ 100 = ${f(Q)}.`, `${f(P)} ${hub} ${f(Q)}, jadi ${PILIHAN_PQ[hub]}.`] },
      { judul: 'Trik: tukar persennya', langkah: l2 },
    ],
    { '>': salah, '<': salah, '=': salah, '?': PESAN_TENTU },
  );
}

export function soalPecahanDesimal(a: number, b: number, q: number, persen: boolean): Soal {
  const v = a / b, hub = hubDari(v, q);
  const k = banyakKoma(q), qi = Math.round(q * 10 ** k), pk = 10 ** k;
  const Qteks = persen ? `${f(q * 100)}%` : f(q);
  const ubahQ = persen ? [`Q = ${f(q * 100)}% = ${f(q)}.`] : [];
  const salah = `P = ${a}/${b} = ${f(v)} dan Q = ${f(q)}. Samakan banyak angka di belakang koma dulu, baru bandingkan.`;
  return soalPQ(
    '',
    `${a}/${b}`,
    Qteks,
    hub,
    [
      { judul: 'Ubah P ke desimal', langkah: [`P = ${a}/${b} = ${a} ÷ ${b} = ${f(v)}.`, ...ubahQ, `Bandingkan ${f(v)} dan ${f(q)}: ${f(v)} ${hub} ${f(q)}, jadi ${PILIHAN_PQ[hub]}.`] },
      {
        judul: 'Trik: kali silang',
        langkah: [`Tulis Q sebagai pecahan: Q = ${persen ? `${Qteks} = ` : ''}${f(q)} = ${qi}/${pk}.`, `Kali silang: ${a} × ${pk} = ${f(a * pk)} dan ${qi} × ${b} = ${f(qi * b)}.`, `${f(a * pk)} ${hubDari(a * pk, qi * b)} ${f(qi * b)}, jadi ${PILIHAN_PQ[hub]}.`],
      },
    ],
    { '>': salah, '<': salah, '=': salah, '?': PESAN_TENTU },
  );
}

/** Rantai pangkat: 2, 4, 8, 16. */
const rantai = (a: number, m: number) => Array.from({ length: m }, (_, i) => f(a ** (i + 1))).join(' → ');
/** Cari bilangan pokok bersama: [g, ka, kb] dengan a = g^ka, b = g^kb. */
function pokokBersama(a: number, b: number): [number, number, number] | null {
  for (let g = 2; g <= Math.min(a, b); g++) {
    const ka = Math.round(Math.log(a) / Math.log(g)), kb = Math.round(Math.log(b) / Math.log(g));
    if (g ** ka === a && g ** kb === b) return [g, ka, kb];
  }
  return null;
}
function pecahPangkat(a: number, m: number): string {
  if (m === 2) return `${pangkat(a, 2)} = ${a} × ${a} = ${f(a * a)} (hafalan kuadrat).`;
  if (m % 2 === 0) return `${pangkat(a, m)} = (${pangkat(a, m / 2)})² = ${f(a ** (m / 2))}² = ${f(a ** m)}.`;
  return `${pangkat(a, m)} = ${pangkat(a, m - 1)} × ${a} = ${f(a ** (m - 1))} × ${a} = ${f(a ** m)}.`;
}

export function soalPangkat(a: number, m: number, b: number, n: number): Soal {
  const P = a ** m, Q = b ** n, hub = hubDari(P, Q);
  const g = pokokBersama(a, b);
  const trik: Cara = g
    ? {
        judul: 'Trik: samakan bilangan pokok',
        langkah: [
          `Tulis keduanya dengan bilangan pokok ${g[0]}.`,
          g[1] === 1 ? `P = ${pangkat(a, m)} sudah berpokok ${g[0]}.` : `P = ${pangkat(a, m)} = (${pangkat(g[0], g[1])})${pangkat(0, m).slice(1)} = ${pangkat(g[0], g[1] * m)}.`,
          g[2] === 1 ? `Q = ${pangkat(b, n)} sudah berpokok ${g[0]}.` : `Q = ${pangkat(b, n)} = (${pangkat(g[0], g[2])})${pangkat(0, n).slice(1)} = ${pangkat(g[0], g[2] * n)}.`,
          `Bilangan pokoknya sama, cukup bandingkan pangkatnya: ${g[1] * m} ${hubDari(g[1] * m, g[2] * n)} ${g[2] * n}, jadi ${PILIHAN_PQ[hub]}.`,
        ],
      }
    : { judul: 'Trik: pecah pangkatnya', langkah: [`P: ${pecahPangkat(a, m)}`, `Q: ${pecahPangkat(b, n)}`, `${f(P)} ${hub} ${f(Q)}, jadi ${PILIHAN_PQ[hub]}.`] };
  const pesan: Partial<Record<Hub, string>> = { '?': PESAN_TENTU };
  for (const h of ['>', '<', '='] as Hub[]) if (h !== hub) pesan[h] = `Hitung lagi: P = ${f(P)} dan Q = ${f(Q)}.`;
  const salahKali = hubDari(a * m, b * n);
  if (salahKali !== hub) pesan[salahKali] = `Sepertinya pangkat dihitung sebagai perkalian (mis. ${pangkat(a, m)} = ${a} × ${m}). Pangkat artinya dikali dengan dirinya sendiri berulang kali.`;
  return soalPQ(
    '',
    pangkat(a, m),
    pangkat(b, n),
    hub,
    [
      { judul: 'Hitung pangkatnya', langkah: [`P = ${pangkat(a, m)}: kalikan ${a} terus sebanyak ${m} kali: ${rantai(a, m)}. Jadi P = ${f(P)}.`, `Q = ${pangkat(b, n)}: kalikan ${b} terus sebanyak ${n} kali: ${rantai(b, n)}. Jadi Q = ${f(Q)}.`, `${f(P)} ${hub} ${f(Q)}, jadi ${PILIHAN_PQ[hub]}.`] },
      trik,
    ],
    pesan,
  );
}

export function soalXKuadrat(n: number, c: number): Soal {
  const h1 = hubDari(n, c), h2 = hubDari(-n, c);
  const hub: Hub = h1 === h2 ? h1 : '?';
  const akhir1 = h1 === h2 ? `Kedua kemungkinan memberi hubungan yang sama, jadi ${PILIHAN_PQ[hub]}.` : 'Hasilnya berbeda untuk dua nilai x, jadi hubungan P dan Q tidak bisa ditentukan.';
  const akhir2 =
    c > n
      ? `Q = ${tb(c)} lebih besar dari nilai x terbesar (${n}), jadi P < Q pasti.`
      : c < -n
        ? `Q = ${tb(c)} lebih kecil dari nilai x terkecil (−${n}), jadi P > Q pasti.`
        : `Q = ${tb(c)} ada di rentang −${n} sampai ${n}, jadi P bisa lebih kecil maupun tidak. Hubungannya tidak bisa ditentukan.`;
  const pesan: Partial<Record<Hub, string>> =
    hub === '?'
      ? Object.fromEntries((['>', '<', '='] as Hub[]).map((h) => [h, `Hati-hati: x² = ${n * n} punya dua kemungkinan, x = ${n} dan x = −${n}. Coba keduanya.`]))
      : {
          '?': `Memang ada dua nilai x (${n} dan −${n}), tapi keduanya memberi hubungan yang sama dengan Q = ${tb(c)}. Jadi hubungannya bisa ditentukan.`,
          ...Object.fromEntries((['>', '<', '='] as Hub[]).filter((h) => h !== hub).map((h) => [h, `x hanya bisa ${n} atau −${n}. Bandingkan keduanya dengan Q = ${tb(c)}.`])),
        };
  return soalPQ(
    `x² = ${n * n}.`,
    'x',
    tb(c),
    hub,
    [
      {
        judul: 'Cari semua nilai x',
        langkah: [
          `x² = ${n * n} punya dua jawaban: x = ${n} atau x = −${n}, karena ${n} × ${n} = ${n * n} dan (−${n}) × (−${n}) = ${n * n}.`,
          `Kalau x = ${n}: P = ${n} dan Q = ${tb(c)}, jadi ${PILIHAN_PQ[h1]}.`,
          `Kalau x = −${n}: P = −${n} dan Q = ${tb(c)}, jadi ${PILIHAN_PQ[h2]}.`,
          akhir1,
        ],
      },
      { judul: 'Trik: cek ujung-ujungnya', langkah: [`Nilai x hanya −${n} atau ${n}. Cukup lihat letak Q = ${tb(c)} terhadap kedua ujung itu.`, akhir2] },
    ],
    pesan,
    hub === '?',
  );
}

/** x bulat, x ≥ t; P = x², Q = m·x. */
export function soalXLebih(m: number, t: number): Soal {
  const hub: Hub = t > m ? '>' : '?';
  const coba = t > m ? [t, t + 1] : [t, m + 1];
  const l1 = coba.map((x) => `x = ${x}: P = ${x}² = ${x * x}, Q = ${m} × ${x} = ${m * x}, jadi ${PILIHAN_PQ[hubDari(x * x, m * x)]}.`);
  l1.push(
    hub === '>'
      ? `Makin besar x, x × x tumbuh lebih cepat daripada ${m} × x, jadi untuk semua x ≥ ${t} selalu P > Q.`
      : 'Hasilnya berbeda untuk nilai x yang berbeda, jadi hubungan P dan Q tidak bisa ditentukan.',
  );
  const l2 = [`P = x × x dan Q = ${m} × x. Karena x positif, cukup bandingkan x dengan ${m}.`];
  l2.push(
    hub === '>'
      ? `x paling kecil ${t}, dan ${t} > ${m}. Jadi x > ${m} selalu, sehingga x × x > ${m} × x: P > Q.`
      : `x bisa ${t === m ? `sama dengan ${m} (x = ${m})` : `kurang dari ${m} (x = ${t})`} dan bisa juga lebih dari ${m} (x = ${m + 1}). Jadi hubungannya tidak bisa ditentukan.`,
  );
  const pesan: Partial<Record<Hub, string>> =
    hub === '?'
      ? Object.fromEntries((['>', '<', '='] as Hub[]).map((h) => [h, `Coba dua nilai x: x = ${coba[0]} dan x = ${coba[1]}. Hubungannya ternyata berbeda.`]))
      : { '?': `Coba beberapa nilai x mulai dari ${t}: P selalu lebih besar, karena x selalu lebih dari ${m}.`, '<': `Coba x = ${t}: P = ${t * t}, Q = ${m * t}.`, '=': `Coba x = ${t}: P = ${t * t}, Q = ${m * t}.` };
  return soalPQ(`x bilangan bulat dan x > ${t - 1}.`, 'x²', `${m}x`, hub, [
    { judul: 'Coba beberapa nilai x', langkah: l1 },
    { judul: `Trik: bandingkan x dengan ${m}`, langkah: l2 },
  ], pesan, hub === '?');
}

const PASANGAN_PANGKAT: [number, number, number, number][] = [
  [2, 6, 4, 3], [2, 6, 8, 2], [3, 4, 9, 2], [2, 10, 10, 3], [2, 5, 5, 2], [3, 3, 5, 2], [2, 7, 11, 2], [4, 4, 16, 2], [5, 3, 11, 2],
  [2, 8, 4, 4], [3, 5, 15, 2], [6, 2, 2, 5], [7, 2, 2, 6], [2, 9, 8, 3], [3, 6, 27, 2], [2, 4, 4, 2], [3, 4, 4, 3], [2, 12, 4, 6], [5, 2, 3, 3],
];

function acakBanding(acak: () => number): Soal {
  const jenis = acakBulat(acak, 1, 5);
  if (jenis === 1) {
    for (;;) {
      const x = pilihAcak(acak, [20, 25, 40, 50, 60, 75, 80]), y = acakBulat(acak, 2, 48) * 2;
      if ((x * y) % 100 || x === y) continue;
      if (acak() < 0.5) return soalPersenTukar(x, y, x);
      const x2 = x + pilihAcak(acak, [-10, -5, 5, 10]);
      if ((x2 * y) % 100 === 0) return soalPersenTukar(x, y, x2);
    }
  }
  if (jenis === 2) {
    const [a, b] = pilihAcak(acak, HAFAL);
    const q = bulatkan(a / b + pilihAcak(acak, [0, 0, -0.01, 0.01, -0.005, 0.005, 0.02, -0.02]), 4);
    return soalPecahanDesimal(a, b, q > 0 ? q : a / b, acak() < 0.4);
  }
  if (jenis === 3) {
    const [a, m, b, n] = pilihAcak(acak, PASANGAN_PANGKAT);
    return acak() < 0.5 ? soalPangkat(a, m, b, n) : soalPangkat(b, n, a, m);
  }
  if (jenis === 4) {
    const n = acakBulat(acak, 2, 9);
    const kasus = pilihAcak(acak, ['tak', 'tak', 'kecil', 'besar'] as const);
    const c =
      kasus === 'kecil' ? n + acakBulat(acak, 1, 4) : kasus === 'besar' ? -n - acakBulat(acak, 1, 4) : pilihAcak(acak, [0, acakBulat(acak, 1, n - 1), n, -n, -acakBulat(acak, 1, n - 1)]);
    return soalXKuadrat(n, c);
  }
  const m = acakBulat(acak, 2, 5);
  return soalXLebih(m, pilihAcak(acak, [m - 1, m, m + 1, m + 2]));
}

/* ------------------------------------------------------------ 3. deret angka */

type JenisDeret = 'tetap' | 'kali' | 'bertingkat' | 'selang' | 'kuadrat' | 'prima';
const PRIMA = Array.from({ length: 140 }, (_, i) => i).filter(adalahPrima);
const sgn = (x: number) => (x < 0 ? `−${-x}` : `+${x}`);
const faktorKecil = (n: number) => {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
  return n;
};

export interface Deret {
  jenis: JenisDeret;
  u: number[];
  /** Parameter pola. */
  p: Record<string, number>;
}

export function buatDeret(jenis: JenisDeret, p: Record<string, number>): Deret {
  const L = jenis === 'selang' ? 7 : 6;
  const u = Array.from({ length: L }, (_, j) => {
    switch (jenis) {
      case 'tetap':
        return p.a + j * p.d;
      case 'kali':
        return p.r > 0 ? p.a * p.r ** j : p.a / (-p.r) ** j;
      case 'bertingkat':
        return p.a + j * p.d + (p.c * j * (j - 1)) / 2;
      case 'selang':
        return j % 2 === 0 ? p.a + (j / 2) * p.d1 : p.b + ((j - 1) / 2) * p.d2;
      case 'kuadrat':
        return (p.s + j) ** 2 + p.c;
      case 'prima':
        return PRIMA[p.mulai + j];
    }
  });
  return { jenis, u, p };
}

/** Soal deret: tanya u[i]. `lanjut` = suku berikutnya (i terakhir), selain itu suku yang hilang. */
export function soalDeret(D: Deret, i: number): Soal {
  const { u, p, jenis } = D;
  const lanjut = i === u.length - 1;
  const tampil = lanjut ? u.slice(0, i).join(', ') + ', ?' : u.map((x, j) => (j === i ? '?' : String(x))).join(', ');
  const ans = u[i];
  const cek = (aturan: (x: number) => string) => (lanjut ? [] : [`Cek: ${aturan(ans)} = ${u[i + 1]} ✓`]);
  /** Pasangan bersebelahan yang tidak menyentuh i. */
  const pasangan = u.slice(0, lanjut ? i : u.length).map((_, j) => j).filter((j) => j + 1 < (lanjut ? i : u.length) && j !== i && j + 1 !== i);
  const selisihTampil = pasangan.map((j) => sgn(u[j + 1] - u[j])).join(', ');
  const cara: Cara[] = [];
  const salah: { nilai: number; pesan: string }[] = [];
  let penjelasan = '';
  const last = u[i - 1];
  switch (jenis) {
    case 'tetap': {
      const d = p.d, op = d > 0 ? '+' : '−', ad = Math.abs(d);
      penjelasan = `Polanya: ${d > 0 ? 'tambah' : 'kurang'} ${ad} terus.`;
      cara.push({
        judul: 'Lihat selisihnya',
        langkah: [`Selisih dua suku yang berdampingan: ${selisihTampil}. Selalu ${sgn(d)}.`, `? = ${last} ${op} ${ad} = ${ans}.`, ...cek((x) => `${x} ${op} ${ad}`)],
      });
      cara.push({ judul: 'Trik: rumus suku ke-n', langkah: [`Suku ke-n = suku pertama + (n − 1) × beda = ${u[0]} + (n − 1) × (${tb(d)}).`, `Suku ke-${i + 1} = ${u[0]} ${op} ${i} × ${ad} = ${u[0]} ${op} ${i * ad} = ${ans}.`] });
      if (lanjut) salah.push({ nilai: last + 2 * d, pesan: `Kelebihan satu langkah. Suku berikutnya cukup ${last} ${op} ${ad}.` });
      break;
    }
    case 'kali': {
      const kali = p.r > 0, r = Math.abs(p.r), op = kali ? '×' : '÷';
      penjelasan = `Polanya: ${kali ? 'dikali' : 'dibagi'} ${r} terus.`;
      const j = pasangan[0];
      cara.push({
        judul: 'Bandingkan dua suku berurutan',
        langkah: [
          kali ? `${u[j + 1]} ÷ ${u[j]} = ${r}: setiap suku dikali ${r}.` : `${u[j]} ÷ ${u[j + 1]} = ${r}: setiap suku dibagi ${r}.`,
          `? = ${last} ${op} ${r} = ${ans}.`,
          ...cek((x) => `${x} ${op} ${r}`),
        ],
      });
      if (lanjut) {
        const dif = pasangan.map((k) => u[k + 1] - u[k]);
        const ld = dif[dif.length - 1], nd = kali ? ld * r : ld / r;
        cara.push({
          judul: kali ? 'Trik: selisihnya ikut dikali' : 'Trik: selisihnya ikut dibagi',
          langkah: [`Selisih: ${dif.map(sgn).join(', ')}. Selisihnya sendiri ${kali ? 'dikali' : 'dibagi'} ${r} setiap langkah.`, `Selisih berikutnya ${tb(ld)} ${op} ${r} = ${tb(nd)}, jadi ${last} ${kali ? '+' : '−'} ${Math.abs(nd)} = ${ans}.`],
        });
        salah.push({ nilai: last + (last - u[i - 2]), pesan: `Selisihnya tidak tetap. Coba bandingkan dua suku berurutan dengan membagi: selalu ${op} ${r}.` });
      } else {
        cara.push({ judul: 'Trik: hitung mundur', langkah: [`Mundur satu langkah dari suku sesudah ?: kebalikan dari ${op} ${r} adalah ${kali ? '÷' : '×'} ${r}.`, `? = ${u[i + 1]} ${kali ? '÷' : '×'} ${r} = ${ans}.`] });
      }
      break;
    }
    case 'bertingkat': {
      const dif = u.slice(1).map((x, k) => x - u[k]);
      penjelasan = `Polanya: selisihnya bertambah ${p.c} setiap langkah (${dif.join(', ')}).`;
      if (lanjut) {
        const ld = dif[i - 2];
        cara.push({ judul: 'Selisih bertingkat', langkah: [`Selisih: ${dif.slice(0, i - 1).map(sgn).join(', ')}. Selisihnya bertambah ${p.c} setiap langkah.`, `Selisih berikutnya ${ld} + ${p.c} = ${dif[i - 1]}, jadi ${last} + ${dif[i - 1]} = ${ans}.`] });
        salah.push({ nilai: last + ld, pesan: `Selisihnya tidak tetap: selisih itu sendiri bertambah ${p.c}. Selisih berikutnya ${ld} + ${p.c} = ${dif[i - 1]}.` });
      } else {
        cara.push({
          judul: 'Selisih bertingkat',
          langkah: [`Selisihnya mulai dari ${dif[0]} lalu bertambah ${p.c}: ${dif.join(', ')}.`, `? = ${last} + ${dif[i - 1]} = ${ans}.`, `Cek: ${ans} + ${dif[i]} = ${u[i + 1]} ✓`],
        });
      }
      cara.push({ judul: 'Trik: jumlahkan semua selisih', langkah: [`Suku ke-${i + 1} = suku pertama + semua selisih sebelumnya.`, `${u[0]} + ${dif.slice(0, i).join(' + ')} = ${ans}.`] });
      break;
    }
    case 'selang': {
      const ganjil = i % 2 === 0, d = ganjil ? p.d1 : p.d2, op = d > 0 ? '+' : '−', ad = Math.abs(d);
      const posG = u.map((_, k) => k).filter((k) => k % 2 === 0 && (lanjut ? k < i : true));
      const posH = u.map((_, k) => k).filter((k) => k % 2 === 1 && (lanjut ? k < i : true));
      const tulisPos = (ks: number[]) => ks.map((k) => (k === i ? '?' : u[k])).join(', ');
      const hitung = i >= 2 ? `? = ${u[i - 2]} ${op} ${ad} = ${ans}.` : `? = ${u[i + 2]} ${d > 0 ? '−' : '+'} ${ad} = ${ans} (mundur dari suku ke-${i + 3}).`;
      penjelasan = `Ada dua deret yang berselang-seling: suku ganjil ${sgn(p.d1)} terus, suku genap ${sgn(p.d2)} terus.`;
      cara.push({
        judul: 'Trik: pisahkan dua deret',
        langkah: [
          `Suku ke-1, 3, 5, …: ${tulisPos(posG)} → selalu ${sgn(p.d1)}.`,
          `Suku ke-2, 4, 6, …: ${tulisPos(posH)} → selalu ${sgn(p.d2)}.`,
          `? ada di posisi ke-${i + 1}, termasuk deret suku ${ganjil ? 'ganjil' : 'genap'}.`,
          hitung,
        ],
      });
      const batas = lanjut ? i : u.length;
      const ks = u.map((_, k) => k).filter((k) => k % 2 === i % 2 && k + 2 < batas && k !== i && k + 2 !== i).slice(0, 2);
      const lompat = ks.length
        ? `${ks.map((k) => `${u[k]} → ${u[k + 2]} (${sgn(d)})`).join(', ')}.`
        : `${u[i - 2]} → ? → ${u[i + 2]}: berubah ${sgn(2 * d)} dalam dua lompatan, jadi tiap lompatan ${sgn(d)}.`;
      cara.push({
        judul: 'Lompat satu suku',
        langkah: ['Selisih berurutan naik-turun tidak teratur, jadi bandingkan setiap suku dengan suku dua langkah sebelumnya.', lompat, hitung.replace('? =', `Suku ke-${i + 1} =`)],
      });
      if (lanjut) salah.push({ nilai: last + (last - u[i - 2]), pesan: 'Deret ini sebenarnya dua deret yang berselang-seling. Pisahkan suku ganjil dan suku genap.' });
      break;
    }
    case 'kuadrat': {
      const dif = u.slice(1).map((x, k) => x - u[k]);
      const c = p.c, tc = c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${-c}`;
      penjelasan = `Polanya: bilangan kuadrat${c === 0 ? '' : c > 0 ? ` ditambah ${c}` : ` dikurang ${-c}`} (${p.s}², ${p.s + 1}², ${p.s + 2}², …).`;
      if (lanjut) {
        const ld = dif[i - 2];
        cara.push({ judul: 'Lihat selisihnya', langkah: [`Selisih: ${dif.slice(0, i - 1).map(sgn).join(', ')}. Selisihnya bertambah 2 setiap langkah.`, `Selisih berikutnya ${ld} + 2 = ${dif[i - 1]}, jadi ${last} + ${dif[i - 1]} = ${ans}.`] });
        salah.push({ nilai: last + ld, pesan: 'Selisihnya tidak tetap: bertambah 2 setiap langkah. Coba perhatikan, deret ini berisi bilangan kuadrat.' });
      } else {
        cara.push({ judul: 'Lihat selisihnya', langkah: [`Selisihnya: ${dif.join(', ')} (bertambah 2 setiap langkah).`, `? = ${last} + ${dif[i - 1]} = ${ans}.`, `Cek: ${ans} + ${dif[i]} = ${u[i + 1]} ✓`] });
      }
      const contoh = [0, 1, 2].filter((k) => k !== i).map((k) => `${u[k]} = ${p.s + k}²${tc}`).join(', ');
      cara.push({ judul: 'Trik: kenali bilangan kuadrat', langkah: [`${contoh}, dan seterusnya.`, `Suku ke-${i + 1} = ${p.s + i}²${tc} = ${(p.s + i) ** 2}${tc} = ${ans}.`] });
      break;
    }
    case 'prima': {
      penjelasan = 'Polanya: bilangan prima berurutan (hanya habis dibagi 1 dan dirinya sendiri).';
      const dari = last, sampai = lanjut ? ans : u[i + 1];
      const periksa: string[] = [];
      for (let k = dari + 1; k < sampai; k++) {
        if (k === ans) periksa.push(`${k} prima.`);
        else {
          const q = faktorKecil(k);
          periksa.push(`${k} = ${q} × ${k / q}, bukan prima.`);
        }
      }
      if (lanjut) periksa.push(`${ans} prima.`);
      cara.push({
        judul: 'Periksa bilangan prima',
        langkah: [
          `Selisihnya ${selisihTampil} tidak berpola tetap. Ternyata semua suku bilangan prima.`,
          lanjut ? `Cari bilangan prima sesudah ${dari}:` : `Cari bilangan prima di antara ${dari} dan ${sampai}:`,
          periksa.join(' '),
          `Jadi ? = ${ans}.`,
        ],
      });
      const sampaiIdx = PRIMA.indexOf(u[u.length - 1]) + 1;
      cara.push({ judul: 'Trik: hafalkan bilangan prima', langkah: [`Bilangan prima: ${PRIMA.slice(0, sampaiIdx + 1).join(', ')}, …`, `Deret ini bagian dari daftar itu, jadi ? = ${ans}.`] });
      break;
    }
  }
  return {
    tanya: lanjut ? `Tentukan bilangan berikutnya: ${tampil}` : `Tentukan bilangan yang hilang: ${tampil}`,
    jawab: String(ans),
    masukan: 'angka',
    cocok: cocokAngka(ans),
    petunjuk: (m) => {
      const v = nilaiKetik(m);
      if (v === null) return null;
      if (Math.abs(v - ans) < EPS) return null;
      const s = salah.find((x) => Math.abs(x.nilai - v) < EPS);
      if (s) return s.pesan;
      if (jenis === 'prima' && bulat(v) && v > 1 && !adalahPrima(v)) return `${v} bukan prima: ${v} = ${faktorKecil(v)} × ${v / faktorKecil(v)}.`;
      if (u.includes(v) && u.indexOf(v) !== i) return 'Bilangan itu sudah ada di deret. Cari bilangan yang ada di tempat tanda tanya.';
      return null;
    },
    penjelasan,
    cara,
  };
}

function acakDeret(acak: () => number): Soal {
  const jenis = pilihAcak(acak, ['tetap', 'kali', 'bertingkat', 'selang', 'kuadrat', 'prima'] as JenisDeret[]);
  let D: Deret;
  switch (jenis) {
    case 'tetap': {
      const d = acakBulat(acak, 2, 15);
      D = acak() < 0.25 ? buatDeret('tetap', { a: acakBulat(acak, 5 * d + 1, 5 * d + 60), d: -d }) : buatDeret('tetap', { a: acakBulat(acak, 1, 40), d });
      break;
    }
    case 'kali': {
      const r = pilihAcak(acak, [2, 2, 3]);
      const a = r === 2 ? acakBulat(acak, 1, 9) : acakBulat(acak, 1, 4);
      D = acak() < 0.25 ? buatDeret('kali', { a: a * r ** 5, r: -r }) : buatDeret('kali', { a, r });
      break;
    }
    case 'bertingkat':
      D = buatDeret('bertingkat', { a: acakBulat(acak, 1, 20), d: acakBulat(acak, 1, 6), c: acakBulat(acak, 1, 4) });
      break;
    case 'selang': {
      const d1 = acakBulat(acak, 2, 6);
      let d2: number;
      do d2 = pilihAcak(acak, [-3, -2, 2, 3, 5, 7, 10]);
      while (d2 === d1);
      D = buatDeret('selang', { a: acakBulat(acak, 1, 20), d1, b: d2 < 0 ? acakBulat(acak, 20, 50) : acakBulat(acak, 10, 40), d2 });
      break;
    }
    case 'kuadrat': {
      const c = pilihAcak(acak, [0, 0, 1, -1, 2]);
      D = buatDeret('kuadrat', { s: acakBulat(acak, c < 0 ? 2 : 1, 8), c });
      break;
    }
    default:
      D = buatDeret('prima', { mulai: acakBulat(acak, 0, 14) });
  }
  const L = D.u.length;
  return soalDeret(D, acak() < 0.6 ? L - 1 : acakBulat(acak, 1, L - 2));
}

/* ------------------------------------------------------------ 4. persen bertingkat */

const tulisUbah = (x: number) => (Math.abs(x) < EPS ? 'tidak berubah' : x > 0 ? `naik ${f(x, 2)}%` : `turun ${f(-x, 2)}%`);
const kata = (s: number) => (s > 0 ? 'naik' : 'turun');
const Kata = (s: number) => (s > 0 ? 'Naik' : 'Turun');
/** Bilangan bertanda, negatif diberi kurung: (−40). */
const kurung = (x: number) => (x < 0 ? `(${tb(x)})` : tb(x));
const faktor = (s: number, a: number) => 1 + (s * a) / 100;

/** Perubahan bersih bila naik/turun a% lalu naik/turun b% (s = +1 naik, −1 turun). */
export function ubahBersih(s1: number, a: number, s2: number, b: number): number {
  return bulatkan((faktor(s1, a) * faktor(s2, b) - 1) * 100, 6);
}

export function soalUbahBersih(acak: () => number, s1: number, a: number, s2: number, b: number): Soal {
  const net = ubahBersih(s1, a, s2, b);
  const h1 = 100 * faktor(s1, a), u2 = (h1 * b) / 100, h2 = h1 + s2 * u2;
  const f1 = faktor(s1, a), f2 = faktor(s2, b);
  const cara: Cara[] = [
    {
      judul: 'Pakai harga awal 100',
      langkah: [
        `Misalkan harga awal 100.`,
        `${Kata(s1)} ${a}%: 100 ${s1 > 0 ? '+' : '−'} ${a} = ${f(h1)}.`,
        `${Kata(s2)} ${b}% dari ${f(h1)}: ${f(h1)} × ${b} ÷ 100 = ${f(u2)}, jadi ${f(h1)} ${s2 > 0 ? '+' : '−'} ${f(u2)} = ${f(h2)}.`,
        `Dari 100 menjadi ${f(h2)}: ${tulisUbah(net)}.`,
      ],
    },
    { judul: 'Trik: kalikan faktornya', langkah: [`${Kata(s1)} ${a}% = × ${f(f1)}, ${kata(s2)} ${b}% = × ${f(f2)}.`, `${f(f1)} × ${f(f2)} = ${f(f1 * f2)}.`, `Dibanding 1 (harga awal): ${tulisUbah(net)}.`] },
    {
      judul: 'Rumus cepat a + b + (a × b) ÷ 100',
      langkah: [`Tulis naik sebagai + dan turun sebagai −: a = ${tb(s1 * a)}, b = ${tb(s2 * b)}.`, `${tb(s1 * a)} + ${kurung(s2 * b)} + (${tb(s1 * a)} × ${kurung(s2 * b)}) ÷ 100 = ${tb(s1 * a + s2 * b)} + ${kurung((s1 * s2 * a * b) / 100)} = ${tb(net)}.`, `Jadi ${tulisUbah(net)}.`],
    },
  ];
  const langsung = s1 * a + s2 * b;
  const kecoh: Kecoh[] = [
    { teks: tulisUbah(langsung), pesan: `Persennya tidak boleh langsung dijumlah. ${Kata(s2)} ${b}% dihitung dari harga yang sudah berubah, bukan dari harga awal.` },
    { teks: tulisUbah(-net), pesan: 'Angkanya benar, tapi arahnya terbalik. Cek lagi: harga akhirnya lebih besar atau lebih kecil dari harga awal?' },
    { teks: tulisUbah((s1 * s2 * a * b) / 100), pesan: 'Itu baru bagian (a × b) ÷ 100. Tambahkan juga a dan b.' },
  ];
  const cadangan = [1, -1, 2, -2, 5].map((x) => tulisUbah(net + x));
  return soalPilihan(
    acak,
    { tanya: `Harga sebuah barang ${kata(s1)} ${a}%, lalu ${kata(s2)} ${b}%. Dibanding harga awal, harganya sekarang…`, penjelasan: 'Persen kedua dihitung dari harga yang sudah berubah, jadi persennya tidak bisa langsung dijumlah.', cara, jebakan: s1 !== s2 && a === b },
    tulisUbah(net),
    kecoh,
    cadangan,
  );
}

export function soalHargaAkhir(acak: () => number, H: number, s1: number, a: number, s2: number, b: number): Soal {
  const u1 = (H * a) / 100, H1 = H + s1 * u1, u2 = (H1 * b) / 100, H2 = H1 + s2 * u2;
  const f1 = faktor(s1, a), f2 = faktor(s2, b);
  const kecoh: Kecoh[] = [
    ...(s1 * a + s2 * b > -100 ? [{ teks: rp(H * (1 + (s1 * a + s2 * b) / 100)), pesan: `Persennya tidak boleh langsung dijumlah. ${Kata(s2)} ${b}% dihitung dari ${rp(H1)}, bukan dari ${rp(H)}.` }] : []),
    ...(s1 !== s2 ? [{ teks: rp(H), pesan: `${Kata(s1)} ${a}% lalu ${kata(s2)} ${b}% tidak membuat harga kembali ke awal, karena persen kedua dihitung dari harga yang sudah berubah.` }] : []),
    { teks: rp(H1), pesan: `Itu baru harga setelah ${kata(s1)} ${a}%. Masih ada langkah kedua: ${kata(s2)} ${b}%.` },
    { teks: rp(H * f2), pesan: `Langkah pertama (${kata(s1)} ${a}%) terlewat.` },
  ];
  const cadangan = [1000, -1000, 5000, -5000, 10000].map((x) => H2 + x).filter((x) => x > 0).map(rp);
  return soalPilihan(
    acak,
    {
      tanya: `Harga sebuah barang ${rp(H)}. Harganya ${kata(s1)} ${a}%, lalu ${kata(s2)} ${b}%. Berapa harganya sekarang?`,
      penjelasan: `Harga akhir = ${rp(H)} × ${f(f1)} × ${f(f2)} = ${rp(H2)}.`,
      jebakan: a === b && s1 !== s2,
      cara: [
        {
          judul: 'Hitung bertahap',
          langkah: [`${Kata(s1)} ${a}%: ${a}% dari ${rp(H)} = ${rp(u1)}, jadi harga menjadi ${rp(H1)}.`, `${Kata(s2)} ${b}%: ${b}% dari ${rp(H1)} = ${rp(u2)}, jadi harga menjadi ${rp(H2)}.`],
        },
        { judul: 'Trik: kalikan faktornya', langkah: [`${Kata(s1)} ${a}% = × ${f(f1)}, ${kata(s2)} ${b}% = × ${f(f2)}.`, `${f(f1)} × ${f(f2)} = ${f(f1 * f2)}.`, `${rp(H)} × ${f(f1 * f2)} = ${rp(H2)}.`] },
      ],
    },
    rp(H2),
    kecoh,
    cadangan,
  );
}

export function soalDiskonGanda(acak: () => number, a: number, b: number, H: number | null): Soal {
  const bayar = (100 - a) * (100 - b) / 100, setara = 100 - bayar;
  if (H === null) {
    return soalPilihan(
      acak,
      {
        tanya: `Sebuah toko memberi diskon ${a}% + ${b}% (diskon kedua dihitung dari harga setelah diskon pertama). Diskon itu setara dengan diskon tunggal berapa persen?`,
        penjelasan: `Yang dibayar ${f(bayar)}% dari harga awal, jadi diskonnya ${f(setara)}%, bukan ${a + b}%.`,
        jebakan: true,
        cara: [
          {
            judul: 'Pakai harga 100',
            langkah: [`Misalkan harga 100. Diskon ${a}%: 100 − ${a} = ${100 - a}.`, `Diskon ${b}% dari ${100 - a}: ${100 - a} × ${b} ÷ 100 = ${f(((100 - a) * b) / 100)}, jadi ${100 - a} − ${f(((100 - a) * b) / 100)} = ${f(bayar)}.`, `Total diskon: 100 − ${f(bayar)} = ${f(setara)}%.`],
          },
          { judul: 'Trik: kalikan yang dibayar', langkah: [`Diskon ${a}% = bayar ${f((100 - a) / 100)}, diskon ${b}% = bayar ${f((100 - b) / 100)}.`, `${f((100 - a) / 100)} × ${f((100 - b) / 100)} = ${f(bayar / 100)}, artinya bayar ${f(bayar)}%.`, `Diskonnya 100% − ${f(bayar)}% = ${f(setara)}%.`] },
        ],
      },
      `${f(setara)}%`,
      [
        { teks: `${a + b}%`, pesan: 'Diskon kedua dihitung dari harga yang sudah didiskon, jadi persennya tidak boleh langsung dijumlah.' },
        { teks: `${f(bayar)}%`, pesan: `Itu persen yang dibayar. Diskonnya 100% − ${f(bayar)}%.` },
        { teks: `${f((a * b) / 100)}%`, pesan: 'Persennya tidak dikali langsung. Coba pakai harga awal 100.' },
      ],
      [1, -1, 2, -2].map((x) => `${f(setara + x)}%`),
    );
  }
  const H1 = H * (100 - a) / 100, H2 = (H1 * (100 - b)) / 100;
  return soalPilihan(
    acak,
    {
      tanya: `Harga sepatu ${rp(H)} mendapat diskon ${a}% + ${b}% (diskon kedua dihitung dari harga setelah diskon pertama). Berapa yang harus dibayar?`,
      penjelasan: `${rp(H)} × ${f((100 - a) / 100)} × ${f((100 - b) / 100)} = ${rp(H2)}.`,
      cara: [
        { judul: 'Diskon satu per satu', langkah: [`Diskon ${a}%: ${a}% dari ${rp(H)} = ${rp(H - H1)}, sisa ${rp(H1)}.`, `Diskon ${b}%: ${b}% dari ${rp(H1)} = ${rp(H1 - H2)}, sisa ${rp(H2)}.`] },
        { judul: 'Trik: kalikan yang dibayar', langkah: [`Setelah diskon ${a}% kamu bayar ${100 - a}% = × ${f((100 - a) / 100)}; setelah diskon ${b}% bayar × ${f((100 - b) / 100)}.`, `${rp(H)} × ${f((100 - a) / 100)} × ${f((100 - b) / 100)} = ${rp(H)} × ${f(bayar / 100)} = ${rp(H2)}.`] },
      ],
    },
    rp(H2),
    [
      { teks: rp((H * (100 - a - b)) / 100), pesan: 'Diskonnya tidak boleh langsung dijumlah. Diskon kedua dihitung dari harga setelah diskon pertama.' },
      { teks: rp(H1), pesan: `Itu baru setelah diskon ${a}%. Masih ada diskon ${b}%.` },
      { teks: rp(H - H2), pesan: 'Itu besar potongannya. Yang ditanya harga yang dibayar.' },
    ],
    [1000, -1000, 5000, -5000].map((x) => H2 + x).filter((x) => x > 0).map(rp),
  );
}

export function soalPersenUbah(acak: () => number, L: number, p: number): Soal {
  const B = (L * (100 + p)) / 100, sel = B - L;
  const keBaru = (sel / B) * 100;
  return soalPilihan(
    acak,
    {
      tanya: `Harga sebuah barang berubah dari ${rp(L)} menjadi ${rp(B)}. Berapa persen perubahannya?`,
      penjelasan: 'Persen perubahan selalu dibandingkan dengan harga lama.',
      cara: [
        { judul: 'Selisih ÷ harga lama', langkah: [`Selisih: ${rp(B)} − ${rp(L)} = ${rp(Math.abs(sel))} (${sel > 0 ? 'naik' : 'turun'}).`, `${f(Math.abs(sel))} ÷ ${f(L)} × 100% = ${f(Math.abs(p))}%.`, `Jadi ${tulisUbah(p)}.`] },
        { judul: 'Trik: bagi harga baru dengan harga lama', langkah: [`${f(B)} ÷ ${f(L)} = ${f(B / L)}.`, `${f(B / L)} dibanding 1 berarti ${tulisUbah(p)}.`] },
      ],
    },
    tulisUbah(p),
    [
      { teks: tulisUbah(Math.sign(p) * bulatkan(Math.abs(keBaru), 1)), pesan: 'Selisihnya dibagi harga baru. Persen perubahan dibandingkan dengan harga lama.' },
      { teks: tulisUbah(-p), pesan: 'Angkanya benar, tapi arahnya terbalik.' },
      { teks: tulisUbah(Math.sign(p) * (100 + Math.abs(p))), pesan: `Itu perbandingan harga baru dengan harga lama (${f(B / L * 100)}%). Perubahannya ${f(B / L * 100)}% − 100%.` },
    ],
    [5, -5, 10, -10].map((x) => tulisUbah(p + x)),
  );
}

const HARGA = [40000, 50000, 80000, 100000, 120000, 150000, 200000, 250000, 400000, 500000];

function acakPersen(acak: () => number): Soal {
  const jenis = acakBulat(acak, 1, 4);
  const P = [10, 20, 25, 30, 40, 50];
  if (jenis === 1 || jenis === 2) {
    for (;;) {
      const s1 = pilihAcak(acak, [1, -1]), s2 = acak() < 0.75 ? -s1 : s1;
      const a = pilihAcak(acak, P), b = acak() < 0.4 ? a : pilihAcak(acak, P);
      if (jenis === 2) return soalUbahBersih(acak, s1, a, s2, b);
      const H = pilihAcak(acak, HARGA);
      const H2 = H * faktor(s1, a) * faktor(s2, b);
      if (bulat(H2 / 100) && bulat((H * a) / 100)) return soalHargaAkhir(acak, H, s1, a, s2, b);
    }
  }
  if (jenis === 3) {
    const a = pilihAcak(acak, [10, 20, 25, 30, 40, 50]), b = pilihAcak(acak, [10, 20, 25, 50]);
    if (acak() < 0.5) return soalDiskonGanda(acak, a, b, null);
    for (;;) {
      const H = pilihAcak(acak, HARGA);
      if (bulat((H * (100 - a) * (100 - b)) / 10000 / 100)) return soalDiskonGanda(acak, a, b, H);
    }
  }
  for (;;) {
    const L = pilihAcak(acak, HARGA), p = pilihAcak(acak, [10, 20, 25, 40, 50, 60, 75, 100, -10, -20, -25, -40, -50]);
    if (bulat((L * (100 + p)) / 100 / 100)) return soalPersenUbah(acak, L, p);
  }
}

/* ------------------------------------------------------------ 5. taksiran */

interface Taksiran {
  tanya: string;
  tepat: number;
  R: number;
  kecoh: Kecoh[];
  cara: Cara[];
}

function soalTaksiran(acak: () => number, t: Taksiran): Soal {
  // Hanya pakai pengecoh yang jelas lebih jauh dari hasil tepat daripada jawaban benar.
  const jarakBenar = Math.abs(t.R - t.tepat);
  const aman = (x: number) => x > 0 && Math.abs(x - t.tepat) > 2 * jarakBenar + EPS && Math.abs(x - t.R) > EPS;
  const kecoh = t.kecoh.filter((k) => aman(nilaiKetik(k.teks)!));
  const cadangan = [10, 0.1, 2, 0.5, 3, 5, 0.2].map((k) => t.R * k).filter((x) => bulat(x) && aman(x)).map((x) => f(x));
  return soalPilihan(acak, { tanya: t.tanya, penjelasan: `Hasil tepatnya ${f(t.tepat, 2)}, paling dekat dengan ${f(t.R)}.`, cara: t.cara }, f(t.R), kecoh, cadangan);
}

export function taksirKali(a0: number, da: number, b0: number, db: number): Taksiran {
  const A = bulatkan(a0 + da, 2), B = bulatkan(b0 + db, 2), R = a0 * b0;
  const lo = Math.floor(A) * Math.floor(B), hi = Math.ceil(A) * Math.ceil(B);
  return {
    tanya: `Pilih jawaban yang paling dekat: ${f(A)} × ${f(B)} ≈ …`,
    tepat: A * B,
    R,
    kecoh: [
      { teks: f(R / 10), pesan: 'Cek banyak angkanya. Bulatkan dulu, lalu kalikan dengan teliti.' },
      { teks: f(R * 10), pesan: 'Terlalu besar sepuluh kali lipat. Cek lagi banyak nolnya.' },
      { teks: f(R / 2), pesan: `Bulatkan: ${f(A)} ≈ ${a0} dan ${f(B)} ≈ ${b0}, lalu kalikan.` },
      { teks: f(R * 1.5), pesan: `Bulatkan: ${f(A)} ≈ ${a0} dan ${f(B)} ≈ ${b0}, lalu kalikan.` },
    ],
    cara: [
      { judul: 'Bulatkan dulu', langkah: [`${f(A)} ≈ ${a0} dan ${f(B)} ≈ ${b0}.`, `${a0} × ${b0} = ${f(R)}.`, `Pilihan yang paling dekat: ${f(R)}.`] },
      {
        judul: 'Trik: apit dengan batas',
        langkah: [`Bulatkan ke bawah: ${Math.floor(A)} × ${Math.floor(B)} = ${f(lo)}.`, `Bulatkan ke atas: ${Math.ceil(A)} × ${Math.ceil(B)} = ${f(hi)}.`, `Hasilnya ada di antara ${f(lo)} dan ${f(hi)}, jadi pilih ${f(R)}.`],
      },
    ],
  };
}

export function taksirBagi(n0: number, dn: number, d0: number, dd: number): Taksiran {
  const N = n0 + dn, D = bulatkan(d0 + dd, 3), R = n0 / d0, kali = Math.round(1 / d0);
  return {
    tanya: `Pilih jawaban yang paling dekat: ${N} ÷ ${f(D)} ≈ …`,
    tepat: N / D,
    R,
    kecoh: [
      { teks: f(n0 * d0), pesan: `Itu hasil kali, bukan bagi. Membagi dengan bilangan kurang dari 1 membuat hasilnya lebih besar: ÷ ${f(d0)} = × ${kali}.` },
      { teks: f(R / 10), pesan: 'Cek banyak angkanya: ada kesalahan letak koma.' },
      { teks: f(R * 10), pesan: 'Cek banyak angkanya: ada kesalahan letak koma.' },
      { teks: f(n0), pesan: `Pembaginya ${f(D)}, bukan 1. ÷ ${f(d0)} sama dengan × ${kali}.` },
    ],
    cara: [
      { judul: 'Bulatkan dulu', langkah: [`${N} ≈ ${n0} dan ${f(D)} ≈ ${f(d0)}.`, `${n0} ÷ ${f(d0)}: geser koma agar pembaginya bulat, ${f(n0 * 100)} ÷ ${f(d0 * 100)} = ${f(R)}.`, `Pilihan yang paling dekat: ${f(R)}.`] },
      { judul: `Trik: ÷ ${f(d0)} = × ${kali}`, langkah: [`${f(d0)} = 1/${kali}, jadi membagi dengan ${f(d0)} sama dengan mengali ${kali}.`, `${n0} × ${kali} = ${f(R)}.`] },
    ],
  };
}

const PECAHAN_PERSEN: Record<number, [number, number]> = { 10: [1, 10], 20: [1, 5], 25: [1, 4], 50: [1, 2], 75: [3, 4] };

export function taksirPersen(p0: number, dp: number, n0: number, dn: number): Taksiran {
  const p = bulatkan(p0 + dp, 2), N = n0 + dn, R = (p0 * n0) / 100, [a, b] = PECAHAN_PERSEN[p0];
  return {
    tanya: `Pilih jawaban yang paling dekat: ${f(p)}% dari ${N} ≈ …`,
    tepat: (p * N) / 100,
    R,
    kecoh: [
      { teks: f(R * 10), pesan: 'Persen dibagi 100, bukan 10.' },
      { teks: f(n0 - R), pesan: `Itu sisanya (${100 - p0}%). Yang ditanya ${f(p)}%.` },
      { teks: f(R / 10), pesan: 'Cek banyak angkanya: hasilnya terlalu kecil.' },
      { teks: f(R * 2), pesan: `Bulatkan: ${f(p)}% ≈ ${p0}% dan ${N} ≈ ${n0}.` },
    ],
    cara: [
      { judul: 'Bulatkan dulu', langkah: [`${f(p)}% ≈ ${p0}% dan ${N} ≈ ${n0}.`, `${p0} × ${n0} ÷ 100 = ${f(p0 * n0)} ÷ 100 = ${f(R)}.`] },
      { judul: 'Trik: persen jadi pecahan', langkah: [`${p0}% = ${a}/${b}.`, `${n0} ÷ ${b}${a > 1 ? ` × ${a}` : ''} = ${f(R)}.`] },
    ],
  };
}

export function taksirAkar(N: number): Taksiran {
  const k = Math.round(Math.sqrt(N)), bawah = Math.floor(Math.sqrt(N)), atas = bawah + 1;
  const dekat = N - bawah * bawah <= atas * atas - N ? bawah : atas;
  return {
    tanya: `Pilih jawaban yang paling dekat: √${N} ≈ …`,
    tepat: Math.sqrt(N),
    R: k,
    kecoh: [
      { teks: f(N / 2), pesan: 'Akar bukan dibagi 2. Cari bilangan yang jika dikuadratkan mendekati ' + N + '.' },
      { teks: f(k + 1), pesan: `${k + 1}² = ${(k + 1) ** 2}, lebih jauh dari ${N} daripada ${k}² = ${k * k}.` },
      { teks: f(k - 1), pesan: `${k - 1}² = ${(k - 1) ** 2}, lebih jauh dari ${N} daripada ${k}² = ${k * k}.` },
      { teks: f(k * 2), pesan: `${k * 2}² = ${(k * 2) ** 2}, jauh lebih besar dari ${N}.` },
    ],
    cara: [
      {
        judul: 'Apit dengan bilangan kuadrat',
        langkah: [`${bawah}² = ${bawah * bawah} dan ${atas}² = ${atas * atas}. ${N} ada di antara keduanya.`, `${N} − ${bawah * bawah} = ${N - bawah * bawah} dan ${atas * atas} − ${N} = ${atas * atas - N}.`, `${N} lebih dekat ke ${dekat}², jadi √${N} ≈ ${dekat}.`],
      },
      {
        judul: 'Trik: taksiran akar',
        langkah: [`√${N} ≈ ${k} + (${N} − ${k * k}) ÷ (2 × ${k}) = ${k} ${N >= k * k ? '+' : '−'} ${Math.abs(N - k * k)} ÷ ${2 * k} ≈ ${f(k + (N - k * k) / (2 * k), 2)}.`, `Bilangan bulat terdekat: ${k}.`],
      },
    ],
  };
}

function acakTaksiran(acak: () => number): Soal {
  const jenis = acakBulat(acak, 1, 4);
  const geser = () => pilihAcak(acak, [-0.3, -0.2, -0.1, 0.1, 0.2, 0.3]);
  if (jenis === 1) return soalTaksiran(acak, taksirKali(pilihAcak(acak, [20, 25, 40, 50, 60, 75, 80, 99, 101]), geser(), pilihAcak(acak, [4, 8, 12, 20, 30, 40, 50]), geser()));
  if (jenis === 2) {
    const d0 = pilihAcak(acak, [0.5, 0.25, 0.2]);
    return soalTaksiran(acak, taksirBagi(pilihAcak(acak, [100, 150, 200, 240, 300, 360, 400, 480, 600, 800]), pilihAcak(acak, [-2, -1, 1, 2]), d0, pilihAcak(acak, [-0.01, 0.01])));
  }
  if (jenis === 3) {
    const p0 = pilihAcak(acak, [10, 20, 25, 50, 75]);
    let n0: number;
    do n0 = acakBulat(acak, 2, 30) * 40;
    while (((p0 * n0) / 100) % 1);
    return soalTaksiran(acak, taksirPersen(p0, pilihAcak(acak, [-0.3, -0.2, 0.2, 0.3]), n0, pilihAcak(acak, [-3, -2, -1, 1, 2, 3])));
  }
  const k = acakBulat(acak, 5, 20), d = acakBulat(acak, 1, Math.floor(k / 2)) * pilihAcak(acak, [-1, 1]);
  return soalTaksiran(acak, taksirAkar(k * k + d));
}

/* ------------------------------------------------------------ 6. soal cerita */

const tulisPec = (n: number, d: number, satuan: string) => {
  const g = fpb(n, d), N = n / g, D = d / g;
  if (D === 1) return `${N} ${satuan}`;
  const w = Math.floor(N / D), r = N % D;
  return `${w ? `${w} ` : ''}${r}/${D} ${satuan}`;
};

const satuPer = (x: number) => (x === 1 ? '1' : `1/${x}`);

/** Pekerjaan bersama: A selesai a hari, B selesai b hari. */
export function soalKerja(acak: () => number, a: number, b: number): Soal {
  const L = kpk(a, b), pa = L / a, pb = L / b, tot = pa + pb;
  const benar = tulisPec(L, tot, 'hari');
  const kecoh: Kecoh[] = [
    { teks: tulisPec(a + b, 2, 'hari'), pesan: 'Itu rata-rata waktunya. Kalau bekerja bersama, hasilnya pasti lebih cepat daripada yang tercepat.' },
    { teks: `${a + b} hari`, pesan: 'Waktunya tidak dijumlah. Bekerja berdua justru membuat pekerjaan lebih cepat selesai.' },
    { teks: `${Math.min(a, b)} hari`, pesan: `Itu waktu kalau yang tercepat bekerja sendirian. Dibantu temannya, pasti kurang dari ${Math.min(a, b)} hari.` },
  ];
  if (a !== b) kecoh.push({ teks: `${Math.abs(a - b)} hari`, pesan: 'Waktunya tidak dikurangkan. Jumlahkan bagian pekerjaan per hari: 1/a + 1/b.' });
  const t = tulisPec(L, tot, 'hari');
  return soalPilihan(
    acak,
    {
      tanya: `Dimas dapat mengecat pagar sendirian dalam ${a} hari, sedangkan Rani dapat mengecat pagar yang sama dalam ${b} hari. Jika mereka bekerja bersama, berapa lama pagar itu selesai?`,
      penjelasan: 'Yang dijumlah adalah bagian pekerjaan per hari, bukan lamanya.',
      jebakan: true,
      pahami: { diketahui: [`Dimas sendirian: ${a} hari.`, `Rani sendirian: ${b} hari.`], ditanya: 'Lama pengecatan jika dikerjakan bersama.' },
      cara: [
        {
          judul: 'Trik: 1/t = 1/a + 1/b',
          langkah: [
            `Per hari Dimas mengerjakan ${satuPer(a)} pagar, Rani ${satuPer(b)} pagar.`,
            `Bersama: ${satuPer(a)} + ${satuPer(b)} = ${(pa === 1 && pb === 1) || L === 1 ? '' : `${pa}/${L} + ${pb}/${L} = `}${L === 1 ? tot : `${tot}/${L}`} pagar per hari.`,
            fpb(L, tot) === 1 && L < tot ? `Lama = kebalikannya: ${L}/${tot} hari.` : `Lama = kebalikannya: ${L}/${tot} = ${t}.`,
            `Jadi, pagar selesai dalam ${t}.`,
          ],
        },
        {
          judul: 'Bagian pekerjaan per hari',
          langkah: [
            `Misalkan pagar terdiri dari ${L} bagian (KPK dari ${a} dan ${b}).`,
            `Dimas: ${L} ÷ ${a} = ${pa} bagian per hari. Rani: ${L} ÷ ${b} = ${pb} bagian per hari.`,
            `Bersama: ${pa} + ${pb} = ${tot} bagian per hari, jadi ${L} ÷ ${tot} = ${t}.`,
            `Jadi, pagar selesai dalam ${t}.`,
          ],
        },
        { judul: 'Rumus a × b ÷ (a + b)', langkah: [`${a} × ${b} ÷ (${a} + ${b}) = ${f(a * b)} ÷ ${a + b} = ${t}.`, `Jadi, pagar selesai dalam ${t}.`] },
      ],
    },
    benar,
    kecoh,
    [1, 2, -1, 3, 0.5].map((x) => L / tot + x).filter((x) => x > 0).map((x) => tulisPec(Math.round(x * tot), tot, 'hari')),
  );
}

export function soalPerbandingan(acak: () => number, p: number, q: number, k: number, pakaiJumlah: boolean): Soal {
  const A = p * k, B = q * k, J = A + B, S = A - B;
  const info = pakaiJumlah ? `Jumlah umur mereka ${J} tahun.` : `Selisih umur mereka ${S} tahun.`;
  const cara: Cara[] = pakaiJumlah
    ? [
        { judul: 'Hitung satu bagian', langkah: [`Jumlah bagian: ${p} + ${q} = ${p + q}.`, `Satu bagian: ${J} ÷ ${p + q} = ${k} tahun.`, `Adik = ${q} bagian = ${q} × ${k} = ${B}.`, `Jadi, umur adik ${B} tahun.`] },
        { judul: 'Trik: pecahan dari jumlah', langkah: [`Bagian adik ${q} dari ${p + q}, yaitu ${q}/${p + q} dari jumlah umur.`, `${q}/${p + q} × ${J} = ${J} ÷ ${p + q} × ${q} = ${B}.`, `Jadi, umur adik ${B} tahun.`] },
      ]
    : [
        { judul: 'Trik: selisih bagian', langkah: [`Selisih bagian: ${p} − ${q} = ${p - q} bagian, sama dengan ${S} tahun.`, `Satu bagian: ${S} ÷ ${p - q} = ${k} tahun.`, `Adik = ${q} × ${k} = ${B}.`, `Jadi, umur adik ${B} tahun.`] },
        {
          judul: 'Tabel kelipatan',
          langkah: [
            `Umur kakak dan adik selalu kelipatan ${p} dan ${q} yang sama: ${[1, 2, 3].map((m) => `(${p * m}, ${q * m}) selisih ${(p - q) * m}`).join('; ')}; …`,
            `Selisih bertambah ${p - q} setiap baris. Selisih ${S} tercapai pada baris ke-${k}: (${A}, ${B}).`,
            `Jadi, umur adik ${B} tahun.`,
          ],
        },
      ];
  return soalPilihan(
    acak,
    {
      tanya: `Perbandingan umur kakak dan adik ${p} : ${q}. ${info} Berapa umur adik?`,
      penjelasan: `Satu bagian = ${k} tahun, jadi kakak ${A} tahun dan adik ${B} tahun.`,
      pahami: { diketahui: [`Umur kakak : umur adik = ${p} : ${q}.`, pakaiJumlah ? `Jumlah umur = ${J} tahun.` : `Selisih umur = ${S} tahun.`], ditanya: 'Umur adik.' },
      cara,
    },
    `${B} tahun`,
    [
      { teks: `${A} tahun`, pesan: 'Itu umur kakak. Yang ditanya umur adik.' },
      { teks: `${k} tahun`, pesan: `Itu baru satu bagian. Adik punya ${q} bagian.` },
      ...(pakaiJumlah ? [] : [{ teks: `${S * q} tahun`, pesan: `Selisih ${S} tahun itu sama dengan ${p - q} bagian, bukan 1 bagian.` }]),
      ...(pakaiJumlah && J % q === 0 ? [{ teks: `${J / q} tahun`, pesan: `Jumlah umur dibagi jumlah bagian (${p + q}), bukan dibagi ${q}.` }] : []),
    ],
    [B + k, B - k, B + 2, B - 2, B + 1, B - 1, B + 3].filter((x) => x > 0).map((x) => `${x} tahun`),
  );
}

export function soalRataRata(acak: () => number, n: number, r: number, t: number): Soal {
  const x = (n + 1) * t - n * r;
  return soalPilihan(
    acak,
    {
      tanya: `Rata-rata nilai ${n} ulangan Sinta adalah ${r}. Berapa nilai ulangan berikutnya agar rata-rata ${n + 1} ulangannya menjadi ${t}?`,
      penjelasan: `Nilai baru harus menutup kekurangan ${n} ulangan lama, masing-masing ${t - r} poin.`,
      pahami: { diketahui: [`${n} ulangan, rata-rata ${r}.`, `Target rata-rata ${n + 1} ulangan: ${t}.`], ditanya: `Nilai ulangan ke-${n + 1}.` },
      cara: [
        { judul: 'Hitung jumlah nilai', langkah: [`Jumlah nilai yang dibutuhkan: ${n + 1} × ${t} = ${(n + 1) * t}.`, `Jumlah nilai sekarang: ${n} × ${r} = ${n * r}.`, `Nilai berikutnya: ${(n + 1) * t} − ${n * r} = ${x}.`, `Jadi, Sinta butuh nilai ${x}.`] },
        { judul: 'Trik: hitung kekurangannya', langkah: [`Setiap ulangan lama kurang ${t} − ${r} = ${t - r} dari target.`, `Total kekurangan: ${n} × ${t - r} = ${n * (t - r)}.`, `Nilai baru = target + kekurangan = ${t} + ${n * (t - r)} = ${x}.`, `Jadi, Sinta butuh nilai ${x}.`] },
      ],
    },
    String(x),
    [
      { teks: String(t), pesan: `Itu rata-rata yang diinginkan. Nilai baru harus lebih tinggi lagi untuk menutup kekurangan ${n} ulangan lama.` },
      { teks: String(t + (t - r)), pesan: `Kekurangan ${t - r} poin terjadi di setiap ulangan lama (${n} ulangan), jadi totalnya ${n} × ${t - r}.` },
      { teks: String((n + 1) * t), pesan: 'Itu jumlah nilai yang dibutuhkan. Kurangi dulu dengan jumlah nilai sekarang.' },
    ],
    [x - 5, x + 5, x - 2, x + 2].filter((v) => v > 0 && v <= 100).map(String),
  );
}

const tulisJam = (menit: number) => `${Math.floor(menit / 60)} jam${menit % 60 ? ` ${menit % 60} menit` : ''}`;

export function soalWaktuTempuh(acak: () => number, v: number, menit: number): Soal {
  const s = (v * menit) / 60, jam = Math.floor(menit / 60), sisa = s - v * jam;
  const desimal = menit / 60, salahDes = Math.round((desimal - jam) * 100);
  return soalPilihan(
    acak,
    {
      tanya: `Sebuah bus melaju dengan kecepatan rata-rata ${v} km/jam. Berapa lama bus itu menempuh jarak ${s} km?`,
      penjelasan: `Waktu = jarak ÷ kecepatan = ${f(desimal)} jam. Bagian desimal jam dikali 60 untuk menjadi menit.`,
      pahami: { diketahui: [`Kecepatan: ${v} km/jam.`, `Jarak: ${s} km.`], ditanya: 'Lama perjalanan.' },
      cara: [
        { judul: 'Waktu = jarak ÷ kecepatan', langkah: [`${s} ÷ ${v} = ${f(desimal)} jam.`, `${f(desimal - jam)} jam = ${f(desimal - jam)} × 60 = ${menit % 60} menit.`, `Jadi, lamanya ${tulisJam(menit)}.`] },
        {
          judul: 'Trik: sisa jarak jadi menit',
          langkah: [`Dalam ${jam} jam bus menempuh ${jam} × ${v} = ${v * jam} km.`, `Sisa jarak ${s} − ${v * jam} = ${sisa} km. Tiap menit bus menempuh ${v} ÷ 60 km, jadi ${sisa} km butuh ${sisa} × 60 ÷ ${v} = ${menit % 60} menit.`, `Jadi, lamanya ${tulisJam(menit)}.`],
        },
      ],
    },
    tulisJam(menit),
    [
      ...(salahDes !== menit % 60 ? [{ teks: `${jam} jam ${salahDes} menit`, pesan: `${f(desimal - jam)} jam bukan ${salahDes} menit. 1 jam = 60 menit, jadi ${f(desimal - jam)} jam = ${menit % 60} menit.` }] : []),
      { teks: `${jam} jam`, pesan: `Masih ada sisa jarak ${sisa} km setelah ${jam} jam.` },
      { teks: `${jam + 1} jam`, pesan: `Dalam ${jam + 1} jam bus sudah menempuh ${(jam + 1) * v} km, lebih dari ${s} km.` },
    ],
    [15, -15, 30, 10].map((x) => menit + x).filter((x) => x > 60 && x % 60).map(tulisJam),
  );
}

export function soalRataKecepatan(acak: () => number, v1: number, v2: number): Soal {
  const d = kpk(v1, v2), t1 = d / v1, t2 = d / v2, rata = (2 * d) / (t1 + t2);
  return soalPilihan(
    acak,
    {
      tanya: `Rudi bersepeda motor ke rumah nenek dengan kecepatan ${v1} km/jam dan pulang lewat jalan yang sama dengan kecepatan ${v2} km/jam. Berapa kecepatan rata-rata seluruh perjalanan pergi-pulang?`,
      penjelasan: 'Kecepatan rata-rata = total jarak ÷ total waktu, bukan rata-rata kedua kecepatan.',
      jebakan: true,
      pahami: { diketahui: [`Pergi: ${v1} km/jam.`, `Pulang: ${v2} km/jam, jaraknya sama.`], ditanya: 'Kecepatan rata-rata pergi-pulang.' },
      cara: [
        {
          judul: 'Total jarak ÷ total waktu',
          langkah: [
            `Jaraknya tidak diketahui, jadi misalkan ${d} km (KPK dari ${v1} dan ${v2}).`,
            `Pergi: ${d} ÷ ${v1} = ${t1} jam. Pulang: ${d} ÷ ${v2} = ${t2} jam.`,
            `Total: ${2 * d} km dalam ${t1 + t2} jam, jadi ${2 * d} ÷ ${t1 + t2} = ${f(rata)} km/jam.`,
            `Jadi, kecepatan rata-ratanya ${f(rata)} km/jam.`,
          ],
        },
        {
          judul: 'Trik: 2 × v1 × v2 ÷ (v1 + v2)',
          langkah: [`2 × ${v1} × ${v2} ÷ (${v1} + ${v2}) = ${f(2 * v1 * v2)} ÷ ${v1 + v2} = ${f(rata)}.`, `Jadi, kecepatan rata-ratanya ${f(rata)} km/jam.`],
        },
      ],
    },
    `${f(rata)} km/jam`,
    [
      { teks: `${f((v1 + v2) / 2)} km/jam`, pesan: 'Kedua kecepatan tidak bisa langsung dirata-rata, karena waktu yang dipakai untuk masing-masing berbeda. Hitung total jarak ÷ total waktu.' },
      { teks: `${v1 + v2} km/jam`, pesan: 'Kecepatannya tidak dijumlah. Hitung total jarak ÷ total waktu.' },
      { teks: `${v2 - v1} km/jam`, pesan: 'Kecepatannya tidak dikurangkan. Hitung total jarak ÷ total waktu.' },
    ],
    [2, -2, 4].map((x) => `${f(rata + x)} km/jam`),
  );
}

const tulisUntung = (p: number) => (p > 0 ? `untung ${f(p, 1)}%` : `rugi ${f(-p, 1)}%`);

export function soalUntungPersen(acak: () => number, B: number, p: number): Soal {
  const J = (B * (100 + p)) / 100, sel = J - B;
  return soalPilihan(
    acak,
    {
      tanya: `Pedagang membeli tas seharga ${rp(B)} dan menjualnya ${rp(J)}. Berapa persen untung atau ruginya?`,
      penjelasan: 'Persen untung atau rugi dihitung dari harga beli.',
      pahami: { diketahui: [`Harga beli: ${rp(B)}.`, `Harga jual: ${rp(J)}.`], ditanya: 'Persen untung atau rugi.' },
      cara: [
        { judul: 'Selisih ÷ harga beli', langkah: [`${p > 0 ? 'Untung' : 'Rugi'}: ${rp(Math.max(J, B))} − ${rp(Math.min(J, B))} = ${rp(Math.abs(sel))}.`, `${f(Math.abs(sel))} ÷ ${f(B)} × 100% = ${f(Math.abs(p))}%.`, `Jadi, pedagang ${tulisUntung(p)}.`] },
        { judul: 'Trik: bandingkan jual dengan beli', langkah: [`${f(J)} ÷ ${f(B)} = ${f(J / B)}.`, `${f(J / B)} dibanding 1 berarti ${p > 0 ? 'lebih' : 'kurang'} ${f(Math.abs(p))}%.`, `Jadi, pedagang ${tulisUntung(p)}.`] },
      ],
    },
    tulisUntung(p),
    [
      { teks: tulisUntung(Math.sign(p) * bulatkan((Math.abs(sel) / J) * 100, 1)), pesan: 'Selisihnya dibagi harga jual. Persen untung atau rugi dihitung dari harga beli.' },
      { teks: tulisUntung(-p), pesan: 'Angkanya benar, tapi kebalik: cek lagi, harga jualnya lebih tinggi atau lebih rendah dari harga beli?' },
      { teks: tulisUntung(Math.sign(p) * (100 + Math.abs(p))), pesan: `Itu perbandingan harga jual dengan harga beli. Untung atau ruginya dihitung dari selisihnya.` },
    ],
    [5, -5, 10].map((x) => p + x).filter((x) => x !== 0).map(tulisUntung),
  );
}

export function soalHargaBeli(acak: () => number, B: number, p: number): Soal {
  const J = (B * (100 + p)) / 100, [a, b] = [(100 + p) / fpb(100 + p, 100), 100 / fpb(100 + p, 100)];
  return soalPilihan(
    acak,
    {
      tanya: `Sebuah sepeda dijual ${rp(J)} dan pedagangnya mendapat untung ${p}%. Berapa harga belinya?`,
      penjelasan: `Untung ${p}% dihitung dari harga beli, jadi harga jual = ${100 + p}% dari harga beli.`,
      jebakan: true,
      pahami: { diketahui: [`Harga jual: ${rp(J)}.`, `Untung: ${p}% dari harga beli.`], ditanya: 'Harga beli.' },
      cara: [
        { judul: `Harga jual = ${100 + p}% harga beli`, langkah: [`Harga beli = 100%, harga jual = 100% + ${p}% = ${100 + p}%.`, `1% = ${rp(J)} ÷ ${100 + p} = ${rp(J / (100 + p))}.`, `100% = ${rp(J / (100 + p))} × 100 = ${rp(B)}.`, `Jadi, harga belinya ${rp(B)}.`] },
        { judul: 'Trik: ubah ke pecahan', langkah: [`${100 + p}% = ${a}/${b}, jadi harga jual = ${a}/${b} × harga beli.`, `Harga beli = ${f(J)} × ${b}/${a} = ${f(J)} ÷ ${a} × ${b} = ${f(B)}.`, `Jadi, harga belinya ${rp(B)}.`] },
      ],
    },
    rp(B),
    [
      { teks: rp((J * (100 - p)) / 100), pesan: `Untung ${p}% dihitung dari harga beli, bukan dari harga jual. Jadi tidak bisa langsung mengurangi ${p}% dari ${rp(J)}.` },
      { teks: rp(J - B), pesan: 'Itu besar untungnya. Yang ditanya harga beli: harga jual dikurangi untung.' },
      ...(bulat((J * 100) / (100 - p)) ? [{ teks: rp((J * 100) / (100 - p)), pesan: `Harga jual = ${100 + p}% dari harga beli, jadi bagi dengan ${100 + p}%, bukan dengan ${100 - p}%.` }] : []),
    ],
    [5000, -5000, 10000].map((x) => rp(B + x)),
  );
}

function acakCerita(acak: () => number): Soal {
  const jenis = acakBulat(acak, 1, 7);
  if (jenis === 1) {
    for (;;) {
      const p = acakBulat(acak, 3, 9), q = acakBulat(acak, 2, p - 1);
      if (fpb(p, q) === 1) return soalPerbandingan(acak, p, q, acakBulat(acak, 3, 8), acak() < 0.5);
    }
  }
  if (jenis === 2) {
    for (;;) {
      const n = acakBulat(acak, 3, 5), r = acakBulat(acak, 60, 85), t = r + acakBulat(acak, 2, 6);
      const x = (n + 1) * t - n * r;
      if (x <= 100) return soalRataRata(acak, n, r, t);
    }
  }
  if (jenis === 3) {
    for (;;) {
      const a = acakBulat(acak, 2, 30), b = acakBulat(acak, 2, 30);
      if ((a * b) % (a + b) === 0) return soalKerja(acak, a, b);
    }
  }
  if (jenis === 4) {
    for (;;) {
      const v = pilihAcak(acak, [30, 40, 45, 60, 80, 90, 120]), m = acakBulat(acak, 5, 20) * 15;
      if (m % 60 && (v * m) % 60 === 0) return soalWaktuTempuh(acak, v, m);
    }
  }
  if (jenis === 5) {
    for (;;) {
      const v1 = acakBulat(acak, 2, 12) * 10, v2 = acakBulat(acak, 2, 12) * 10;
      if (v1 < v2 && (2 * v1 * v2) % (v1 + v2) === 0) return soalRataKecepatan(acak, v1, v2);
    }
  }
  const B = pilihAcak(acak, [40000, 50000, 60000, 80000, 100000, 120000, 150000, 200000, 250000]);
  if (jenis === 6) return soalUntungPersen(acak, B, pilihAcak(acak, [10, 20, 25, 40, 50, -10, -20, -25]));
  return soalHargaBeli(acak, B, pilihAcak(acak, [10, 20, 25, 40, 50]));
}

/* ------------------------------------------------------------ mode */

export const MODE_TANTANGAN: ModeArena[] = [
  {
    id: 'campuran',
    nama: 'Hitung campuran',
    penjelasan: [
      'Satu soal berisi desimal, pecahan, dan persen sekaligus. Kerjakan kali dan "dari" lebih dulu, baru tambah dan kurang.',
      'Contoh: 0,25 × 48 + 3/8 × 64 − 12,5% dari 80 = 12 + 24 − 10 = 26.',
    ],
    trik: ['0,5 = 50% = 1/2 dan 0,25 = 25% = 1/4: bagi 2 atau bagi 4.', '0,125 = 12,5% = 1/8, dan 0,375 = 37,5% = 3/8.', '0,2 = 20% = 1/5: bagi 5. 0,05 = 5% = 1/20.', 'Bagi dulu baru kali supaya angkanya tetap kecil: 3/8 × 64 = 64 ÷ 8 × 3.'],
    acak: acakCampuran,
  },
  {
    id: 'banding',
    nama: 'Bandingkan P dan Q',
    penjelasan: [
      'Tentukan mana yang lebih besar: P atau Q. Kalau hubungannya bergantung pada nilai yang belum diketahui, pilih "tidak bisa ditentukan".',
      'Contoh: x² = 16, P = x, Q = 3. Kalau x = 4 maka P > Q, tapi kalau x = −4 maka P < Q. Jadi hubungannya tidak bisa ditentukan.',
    ],
    trik: [
      'a% dari b = b% dari a. Contoh: 8% dari 50 = 50% dari 8 = 4.',
      'x² = 16 punya dua jawaban: 4 dan −4. Selalu coba keduanya.',
      'Pangkat dengan bilangan pokok berbeda? Samakan dulu: 4³ = (2²)³ = 2⁶.',
      'Pecahan vs desimal: kali silang, atau hafalkan 1/8 = 0,125 dan 3/8 = 0,375.',
    ],
    acak: acakBanding,
  },
  {
    id: 'deret',
    nama: 'Deret angka',
    penjelasan: [
      'Cari polanya, lalu tentukan bilangan berikutnya atau yang hilang. Mulailah dari selisih dua suku yang berdampingan.',
      'Contoh: 3, 5, 9, 15, 23, ? → selisihnya 2, 4, 6, 8 (bertambah 2), jadi berikutnya 23 + 10 = 33.',
    ],
    trik: [
      'Selisih tetap → tambah tetap. Selisih bertambah teratur → selisih bertingkat.',
      'Selisihnya makin cepat membesar? Coba bagi: mungkin dikali 2 atau 3.',
      'Selisih naik-turun tidak teratur? Pisahkan suku ganjil dan suku genap.',
      'Hafalkan kuadrat (1, 4, 9, 16, 25, …) dan prima (2, 3, 5, 7, 11, 13, …).',
    ],
    acak: acakDeret,
  },
  {
    id: 'persen',
    nama: 'Persen bertingkat',
    penjelasan: [
      'Persen kedua dihitung dari hasil persen pertama, jadi persennya tidak bisa langsung dijumlah.',
      'Contoh: naik 20% lalu turun 20% → 100 → 120 → 96, jadi turun 4%. Diskon 20% + 10% setara diskon 28%, bukan 30%.',
    ],
    trik: [
      'Naik a% = × (1 + a/100), turun b% = × (1 − b/100). Contoh: naik 20% = × 1,2.',
      'Naik 20% lalu turun 20% tidak kembali ke awal: 1,2 × 0,8 = 0,96.',
      'Rumus cepat perubahan bersih: a + b + (a × b) ÷ 100, dengan turun ditulis negatif.',
      'Persen perubahan = selisih ÷ harga lama × 100%.',
    ],
    acak: acakPersen,
    isian: {
      bagian: [
        { jenis: 'teks', teks: 'Harga' },
        { jenis: 'tanda', id: 't1', pilihan: ['naik', 'turun'] },
        { jenis: 'angka', id: 'a', label: 'persen' },
        { jenis: 'teks', teks: '% lalu' },
        { jenis: 'tanda', id: 't2', pilihan: ['naik', 'turun'] },
        { jenis: 'angka', id: 'b', label: 'persen' },
        { jenis: 'teks', teks: '%' },
      ],
      awal: { t1: 'naik', a: '20', t2: 'turun', b: '20' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        const s1 = v.t1 === 'turun' ? -1 : 1, s2 = v.t2 === 'turun' ? -1 : 1;
        if (Number.isNaN(a) || Number.isNaN(b)) return 'Isi kedua persennya dulu, ya.';
        if (a < 1 || b < 1) return 'Persennya minimal 1%.';
        if ((s1 < 0 && a > 100) || (s2 < 0 && b > 100)) return 'Turun lebih dari 100% tidak mungkin, karena harganya jadi di bawah nol. Pakai angka 1 sampai 100.';
        if (a > 1000 || b > 1000) return 'Persennya terlalu besar. Pakai angka sampai 1000%.';
        return soalUbahBersih(() => 0.5, s1, a, s2, b);
      },
    },
  },
  {
    id: 'taksiran',
    nama: 'Taksiran cepat',
    penjelasan: [
      'Tidak perlu menghitung tepat. Bulatkan angkanya ke bilangan yang enak, hitung, lalu pilih jawaban yang paling dekat.',
      'Contoh: 49,8 × 20,3 ≈ 50 × 20 = 1.000. Contoh lain: 198 ÷ 0,49 ≈ 200 ÷ 0,5 = 400.',
    ],
    trik: ['÷ 0,5 = × 2, ÷ 0,25 = × 4, ÷ 0,2 = × 5.', 'Bulatkan ke angka yang mudah dikali: 49,8 ≈ 50, 24,9% ≈ 25% = 1/4.', 'Cek banyak angkanya dulu: pilihan yang beda 10 kali lipat bisa langsung dicoret.', '√80: 9² = 81 paling dekat, jadi √80 ≈ 9.'],
    acak: acakTaksiran,
  },
  {
    id: 'cerita',
    nama: 'Soal cerita',
    penjelasan: [
      'Tulis dulu yang diketahui dan yang ditanya, baru pilih cara tercepat: perbandingan, rata-rata, pekerjaan bersama, kecepatan, atau untung-rugi.',
      'Contoh: Dimas mengecat pagar dalam 6 hari, Rani dalam 3 hari. Bersama: 1/6 + 1/3 = 1/2 pagar per hari, jadi selesai dalam 2 hari.',
    ],
    trik: [
      'Pekerjaan bersama: 1/t = 1/a + 1/b, atau langsung t = a × b ÷ (a + b).',
      'Perbandingan p : q dengan jumlah J: satu bagian = J ÷ (p + q).',
      'Pergi-pulang dengan kecepatan v1 dan v2: rata-rata = 2 × v1 × v2 ÷ (v1 + v2), bukan (v1 + v2) ÷ 2.',
      'Untung dan rugi selalu dihitung dari harga beli.',
      'Nilai yang dibutuhkan = target + banyak ulangan lama × kekurangannya.',
    ],
    acak: acakCerita,
    isian: {
      bagian: [
        { jenis: 'teks', teks: 'Dimas selesai dalam' },
        { jenis: 'angka', id: 'a', label: 'hari' },
        { jenis: 'teks', teks: 'hari, Rani dalam' },
        { jenis: 'angka', id: 'b', label: 'hari' },
        { jenis: 'teks', teks: 'hari. Bersama?' },
      ],
      awal: { a: '6', b: '3' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        if (Number.isNaN(a) || Number.isNaN(b)) return 'Isi lama kerja Dimas dan Rani dulu, ya.';
        if (a < 1 || b < 1) return 'Lamanya minimal 1 hari.';
        if (a > 365 || b > 365) return 'Angkanya terlalu besar. Coba paling lama 365 hari.';
        return soalKerja(() => 0.5, a, b);
      },
    },
  },
];

export const ARENA_TANTANGAN: BabArena = {
  id: 'tantangan',
  judul: 'Tantangan hitung cepat',
  ajakan: 'Latih hitung cepat dan tepat dengan soal campuran dari semua bab. Pilih jenis soal, jawab, lalu intip jalan pintasnya: setiap soal punya beberapa cara, termasuk trik hitung cepat.',
  warna: '#6fd3c7',
  mode: MODE_TANTANGAN,
};
