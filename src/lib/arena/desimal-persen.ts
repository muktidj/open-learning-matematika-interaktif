/**
 * Arena latihan: Arena desimal & persen. Lihat docs/SPEC.md F9 (dan F6 untuk aturan "banyak cara").
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 *
 * Bilangan desimal di mode operasi dan perbandingan disimpan sebagai bilangan bulat berskala
 * ({ n, k } = n / 10^k) supaya tidak ada galat pembulatan seperti 0,1 + 0,2 = 0,30000000000000004.
 */
import { acakBulat, fpb, pilihAcak, sederhanakan } from '../matematika.ts';
import { bacaRupiah, bulatkan, formatAngka, formatRupiah } from '../desimal-persen.ts';
import type { Cara, Soal } from '../soal/jenis.ts';
import { angka, type BabArena, type ModeArena } from './jenis.ts';

/* ------------------------------------------------------------ alat bantu */

/** Angka gaya Indonesia: koma desimal, titik ribuan, tanpa nol berlebih. */
const D = (x: number) => formatAngka(x, 8);
const Rp = formatRupiah;
const P = (a: number, b: number) => `${a}/${b}`;
const EPS = 1e-9;
const sama = (x: number, y: number) => Math.abs(x - y) < EPS;

/**
 * Semua cara membaca jawaban angka siswa: "0,75", "0.75", ",75", "1.250" (titik ribuan), "1 250".
 * Bila `persen`, tanda "%" di belakang diabaikan. Hasilnya bisa lebih dari satu bacaan.
 */
export function bacaAngka(m: string, persen = false): number[] {
  let t = m.trim().replace(/\s+/g, '');
  if (persen) t = t.replace(/%$/, '');
  const hasil: number[] = [];
  if (/^(\d+|\d*[.,]\d+)$/.test(t)) hasil.push(Number(t.replace(',', '.')));
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) hasil.push(Number(t.replace(/\./g, '').replace(',', '.')));
  return hasil;
}
/** Cocok bila salah satu bacaan jawaban bernilai `target`. */
export const cocokAngka = (target: number, persen = false) => (m: string) => bacaAngka(m, persen).some((x) => sama(x, target));
/** Cocok untuk jawaban bilangan bulat / uang: "64000", "64.000", "Rp64.000". */
const cocokUang = (target: number) => (m: string) => {
  const x = bacaRupiah(m);
  return x !== null && Math.abs(x - target) < 0.5;
};
/** true bila salah satu bacaan jawaban sama dengan salah satu nilai. */
const kena = (m: string, persen: boolean, ...nilai: number[]) => bacaAngka(m, persen).some((x) => nilai.some((y) => sama(x, y)));
const kenaUang = (m: string, ...nilai: number[]) => {
  const x = bacaRupiah(m);
  return x !== null && nilai.some((y) => Math.abs(x - y) < 0.5);
};

const FORMAT_DESIMAL = 'contoh: 0,75 (boleh pakai koma atau titik)';
const FORMAT_PERSEN = 'jawab dengan angka saja, mis. 25 atau 12,5';
const FORMAT_UANG = 'jawab dengan angka saja, mis. 64000';

/** Desimal berskala: nilai = n / 10^k, n bulat ≥ 0. */
export interface Des {
  n: number;
  k: number;
}
const nilai = (x: Des) => x.n / 10 ** x.k;
/** Buang nol di ujung kanan: {120, 2} → {12, 1}. */
function rapikan(x: Des): Des {
  let { n, k } = x;
  while (k > 0 && n % 10 === 0) {
    n /= 10;
    k--;
  }
  return { n, k };
}
/** Tulis desimal berskala. `nolUjung` = pertahankan nol di belakang (0,50 tetap 0,50). */
export function tulis(x: Des, nolUjung = false): string {
  const y = nolUjung ? x : rapikan(x);
  const s = String(y.n).padStart(y.k + 1, '0');
  return y.k ? `${s.slice(0, s.length - y.k)},${s.slice(-y.k)}` : s;
}
/** n bila desimal ditulis dengan K angka di belakang koma. */
const skala = (x: Des, K: number) => x.n * 10 ** (K - x.k);
/** Tulis dengan tepat K angka di belakang koma. */
const tulisK = (x: Des, K: number) => tulis({ n: skala(x, K), k: K }, true);
/** Bentuk pecahan per 10, 100, …: {35, 2} → "35/100"; bilangan bulat ditulis apa adanya. */
const perSepuluh = (x: Des) => (x.k ? P(x.n, 10 ** x.k) : `${x.n}`);
/** "0,4 = 4/10 dan 0,6 = 6/10." (bilangan bulat tidak perlu ditulis ulang). */
function tulisPecahan(x: Des, y: Des): string {
  const d = [x, y].filter((z) => z.k > 0).map((z) => `${tulis(z)} = ${perSepuluh(z)}`);
  return `Tulis desimalnya sebagai pecahan: ${d.join(' dan ')}.`;
}
const banyakKoma = (z: Des) => (z.k ? `punya ${z.k} angka di belakang koma` : 'tidak punya angka di belakang koma');

/** Pecahan num/den → desimal berskala bila berhenti dalam `maks` angka. */
export function keDes(num: number, den: number, maks = 8): Des | null {
  if (den === 0) return null;
  const g = fpb(num, den) || 1;
  num /= g;
  den /= g;
  for (let k = 0; k <= maks; k++) {
    const t = num * 10 ** k;
    if (!Number.isSafeInteger(t)) return null;
    if (t % den === 0) return { n: t / den, k };
  }
  return null;
}

const TEMPAT = ['persepuluhan', 'perseratusan', 'perseribuan', 'persepuluh ribuan', 'perseratus ribuan'];

/** Angka acak sepanjang `len`, angka terakhir bukan 0. */
function angkaAcak(r: () => number, len: number): string {
  let s = '';
  for (let i = 0; i < len; i++) s += i === len - 1 ? acakBulat(r, 1, 9) : acakBulat(r, 0, 9);
  return s;
}

/** Bagi panjang a ÷ b (bulat, b > 0) yang desimalnya berhenti. */
function porogapit(a: number, b: number): string[] {
  const q = Math.floor(a / b);
  let s = a % b;
  const l = [q > 0 ? `${a} ÷ ${b} = ${q} sisa ${s}. Tulis ${q}, lalu koma.` : `${a} lebih kecil dari ${b}, jadi tulis 0 lalu koma. Sisanya ${a}.`];
  const ds: number[] = [];
  while (s !== 0 && ds.length < 8) {
    const t = s * 10;
    const d = Math.floor(t / b);
    s = t % b;
    ds.push(d);
    l.push(`Beri 0 di belakang sisa: ${t} ÷ ${b} = ${d}, sisa ${s}.`);
  }
  l.push(`Sisanya 0, pembagian berhenti: ${a} ÷ ${b} = ${q},${ds.join('')}.`);
  return l;
}

/** Banyak angka di belakang koma untuk pecahan sederhana A/B (B hanya berfaktor 2 dan 5). null bila tidak berhenti. */
function angkaBelakang(B: number, maks = 6): number | null {
  for (let k = 0; k <= maks; k++) if (10 ** k % B === 0) return k;
  return null;
}

/** Sederhanakan N/D (D = 10^k) bertahap: bagi 10, 5, atau 2. Kosong bila cukup satu langkah. */
function bertahap(N: number, Dn: number): string[] {
  const l: string[] = [];
  let n = N,
    d = Dn;
  while (fpb(n, d) > 1) {
    const f = [10, 5, 2].find((x) => n % x === 0 && d % x === 0) ?? fpb(n, d);
    l.push(`Bagi ${f}: ${P(n, d)} = ${P(n / f, d / f)}.`);
    n /= f;
    d /= f;
  }
  if (l.length < 2) return [];
  l.push(`${n} dan ${d} tidak bisa dibagi bilangan yang sama lagi, jadi ${P(n, d)} sudah paling sederhana.`);
  return l;
}

/** Baca jawaban kotak pecahan "a/b". */
function bacaPecahan(m: string): [number, number] | null {
  const r = m.replace(/\s/g, '').match(/^(\d+)\/(\d+)$/);
  return r && +r[2] > 0 ? [+r[1], +r[2]] : null;
}

/* ------------------------------------------------------------ 1. ubah bentuk */

export type Arah = 'p-d' | 'p-%' | 'd-%' | '%-d' | 'd-p' | '%-p';

/** Soal ubah bentuk untuk pecahan a/b (desimalnya harus berhenti). */
export function soalUbah(arah: Arah, a: number, b: number): Soal {
  const { a: A, b: B } = sederhanakan({ a, b });
  const x = bulatkan(A / B, 10);
  const pr = bulatkan((A * 100) / B, 10); // nilai persen
  const k = angkaBelakang(B) ?? 0;
  const T = 10 ** k;
  const N = (A * T) / B; // x = N / T
  const sederhana = a !== A ? [`Sederhanakan dulu: ${P(a, b)} = ${P(A, B)}.`] : [];
  const cek = (isi: string): Cara => ({ judul: 'Cek dengan perkalian', langkah: [`Kalau ${P(a, b)} = ${isi}, maka ${isi} × ${b} harus ${a}.`, `${D(x)} × ${b} = ${D(bulatkan(x * b))}. Cocok.`] });

  if (arah === 'p-d') {
    return {
      tanya: `Ubah ${P(a, b)} menjadi bilangan desimal.`,
      jawab: D(x),
      cocok: cocokAngka(x),
      format: FORMAT_DESIMAL,
      petunjuk: (m) => {
        if (kena(m, false, Number(`0.${a}`), Number(`0.${b}`), Number(`${a}.${b}`), Number(`0.${a}${b}`)) && !kena(m, false, x))
          return `Pecahan bukan "pembilang koma penyebut". ${P(a, b)} artinya ${a} dibagi ${b}.`;
        if (kena(m, false, pr) && !sama(pr, x)) return `Itu bentuk persennya (${D(pr)}%). Desimalnya masih harus dibagi 100.`;
        return null;
      },
      penjelasan: `${P(a, b)} artinya ${a} ÷ ${b} = ${D(x)}.`,
      cara: [
        {
          judul: 'Jadikan per 10, 100, atau 1000',
          langkah: [
            ...sederhana,
            `Penyebut ${B} bisa dijadikan ${T}: ${T} ÷ ${B} = ${T / B}. Kali atas dan bawah dengan ${T / B}: ${P(A, B)} = ${P(N, T)}.`,
            `Penyebut ${T} berarti ${k} angka di belakang koma: ${P(N, T)} = ${D(x)}.`,
          ],
        },
        { judul: 'Bagi panjang', langkah: [`${P(a, b)} artinya ${a} ÷ ${b}.`, ...porogapit(a, b)] },
        cek(D(x)),
      ],
    };
  }

  if (arah === 'p-%') {
    const T2 = Math.max(T, 100);
    const N2 = (A * T2) / B;
    return {
      tanya: `Ubah ${P(a, b)} menjadi persen.`,
      jawab: `${D(pr)}%`,
      cocok: cocokAngka(pr, true),
      format: FORMAT_PERSEN,
      petunjuk: (m) => {
        if (kena(m, true, pr)) return null;
        if (kena(m, true, x)) return `Itu bentuk desimalnya. Persen artinya per seratus, jadi kalikan 100: ${D(x)} × 100.`;
        if (kena(m, true, a, b, Number(`${a}${b}`))) return `${P(a, b)} artinya ${a} ÷ ${b}. Ubah dulu supaya penyebutnya 100.`;
        return null;
      },
      penjelasan: `${P(a, b)} = ${D(x)} = ${D(pr)}/100 = ${D(pr)}%.`,
      cara: [
        {
          judul: 'Jadikan per seratus',
          langkah: [
            ...sederhana,
            `Kali atas dan bawah dengan ${T2 / B} supaya penyebutnya ${T2}: ${P(A, B)} = ${P(N2, T2)}.`,
            ...(T2 > 100 ? [`Bagi atas dan bawah dengan ${T2 / 100} supaya penyebutnya 100: ${P(N2, T2)} = ${D(pr)}/100.`] : []),
            `Per seratus = persen: ${D(pr)}/100 = ${D(pr)}%.`,
          ],
        },
        { judul: 'Lewat desimal', langkah: [`${P(a, b)} = ${a} ÷ ${b} = ${D(x)}.`, `Kali 100 (geser koma 2 langkah ke kanan): ${D(x)} × 100 = ${D(pr)}, jadi ${D(pr)}%.`] },
        { judul: 'Kali 100%', langkah: [`Pecahan × 100% = persennya: ${P(a, b)} × 100% = ${P(a * 100, b)}%.`, `${a * 100} ÷ ${b} = ${D(pr)}, jadi ${D(pr)}%.`] },
      ],
    };
  }

  if (arah === 'd-%') {
    const perSeratus =
      k === 2
        ? [`${D(x)} = ${P(N, 100)}, dan per seratus = persen: ${D(pr)}%.`]
        : k < 2
          ? [`${D(x)} = ${P(N, T)} = ${P(N * (100 / T), 100)} (kali atas dan bawah dengan ${100 / T}).`, `Per seratus = persen: ${D(pr)}%.`]
          : [`${D(x)} = ${P(N, T)}.`, `Bagi atas dan bawah dengan ${T / 100} supaya penyebutnya 100: ${D(pr)}/100 = ${D(pr)}%.`];
    return {
      tanya: `Ubah ${D(x)} menjadi persen.`,
      jawab: `${D(pr)}%`,
      cocok: cocokAngka(pr, true),
      format: FORMAT_PERSEN,
      petunjuk: (m) => {
        if (kena(m, true, x * 10, x * 1000, x) && !kena(m, true, pr)) return `Cek lagi letak komanya. Persen = kali 100, artinya koma digeser tepat 2 langkah ke kanan.`;
        return null;
      },
      penjelasan: `Kali 100: ${D(x)} × 100 = ${D(pr)}, jadi ${D(pr)}%.`,
      cara: [
        { judul: 'Geser koma 2 ke kanan', langkah: [`Persen artinya per seratus, jadi kalikan 100.`, `Kali 100 = geser koma 2 langkah ke kanan: ${D(x)} → ${D(pr)}. Jadi ${D(pr)}%.`] },
        { judul: 'Tulis sebagai per seratus', langkah: perSeratus },
        { judul: 'Lewat pecahan', langkah: [`${D(x)} = ${P(A, B)}.`, `${P(A, B)} × 100% = ${P(A * 100, B)}% = ${D(pr)}%.`] },
      ],
    };
  }

  if (arah === '%-d') {
    return {
      tanya: `Ubah ${D(pr)}% menjadi bilangan desimal.`,
      jawab: D(x),
      cocok: cocokAngka(x),
      format: FORMAT_DESIMAL,
      petunjuk: (m) => {
        if (kena(m, false, pr, pr / 10, pr / 1000) && !kena(m, false, x)) return `Cek letak komanya. Persen = per seratus, jadi bagi 100: geser koma tepat 2 langkah ke kiri.`;
        return null;
      },
      penjelasan: `${D(pr)}% = ${D(pr)}/100 = ${D(x)}.`,
      cara: [
        { judul: 'Geser koma 2 ke kiri', langkah: [`${D(pr)}% = ${D(pr)} ÷ 100.`, `Bagi 100 = geser koma 2 langkah ke kiri (tambah 0 di depan bila perlu): ${D(pr)} → ${D(x)}.`] },
        { judul: 'Lewat pecahan', langkah: [`${D(pr)}% = ${D(pr)}/100 = ${P(A, B)}.`, B === 1 ? `${P(A, B)} = ${A}.` : `${P(A, B)} = ${A} ÷ ${B} = ${D(x)}.`] },
        { judul: 'Cek dengan kebalikan', langkah: [`Kalau ${D(x)} benar, maka ${D(x)} × 100 harus ${D(pr)}.`, `${D(x)} × 100 = ${D(bulatkan(x * 100))}. Cocok, jadi ${D(pr)}% = ${D(x)}.`] },
      ],
    };
  }

  // Ke pecahan paling sederhana (d-p dan %-p).
  const cocok = (m: string) => {
    const p = bacaPecahan(m);
    return !!p && p[0] === A && p[1] === B;
  };
  const petunjuk = (m: string) => {
    const p = bacaPecahan(m);
    if (!p) return null;
    if (p[0] * B === A * p[1] && p[1] !== B) return `Nilainya sudah benar! Tinggal disederhanakan: bagi pembilang dan penyebut dengan FPB-nya (${fpb(p[0], p[1])}).`;
    return null;
  };
  const g = fpb(N, T);
  const tahap = bertahap(N, T);
  const cekBagi: Cara = { judul: 'Cek dengan pembagian', langkah: [`Kalau ${P(A, B)} benar, maka ${A} ÷ ${B} harus ${D(x)}.`, `${A} ÷ ${B} = ${D(x)}. Cocok, dan ${A} dan ${B} tidak bisa dibagi bilangan yang sama lagi.`] };
  if (arah === 'd-p') {
    const lewatPersen: Cara[] = Number.isInteger(pr) && k !== 2
      ? [{ judul: 'Lewat persen', langkah: [`${D(x)} = ${pr}% = ${P(pr, 100)}.`, `FPB(${pr}, 100) = ${fpb(pr, 100)}. Bagi atas dan bawah: ${P(pr, 100)} = ${P(A, B)}.`] }]
      : [];
    const kedua = tahap.length ? [{ judul: 'Sederhanakan bertahap', langkah: [`Tulis dulu ${D(x)} = ${P(N, T)}.`, ...tahap] }] : lewatPersen;
    return {
      tanya: `Ubah ${D(x)} menjadi pecahan paling sederhana.`,
      jawab: P(A, B),
      masukan: 'pecahan',
      format: 'Tulis dalam bentuk paling sederhana.',
      cocok,
      petunjuk,
      penjelasan: `${D(x)} = ${P(N, T)} = ${P(A, B)}.`,
      cara: [
        {
          judul: 'Nilai tempat, lalu FPB',
          langkah: [
            `${D(x)} punya ${k} angka di belakang koma, jadi penyebutnya ${T}: ${D(x)} = ${P(N, T)}.`,
            g > 1 ? `FPB(${N}, ${T}) = ${g}. Bagi atas dan bawah dengan ${g}: ${P(N, T)} = ${P(A, B)}.` : `${P(N, T)} sudah paling sederhana.`,
          ],
        },
        ...kedua,
        cekBagi,
      ].slice(0, 3),
    };
  }
  // %-p
  const prDes = keDes(Math.round(pr * 1e6), 1e6)!; // persen sebagai desimal berskala
  const atas = prDes.n, bawah = 100 * 10 ** prDes.k;
  return {
    tanya: `Ubah ${D(pr)}% menjadi pecahan paling sederhana.`,
    jawab: P(A, B),
    masukan: 'pecahan',
    format: 'Tulis dalam bentuk paling sederhana.',
    cocok,
    petunjuk,
    penjelasan: `${D(pr)}% = ${D(pr)}/100 = ${P(A, B)}.`,
    cara: [
      {
        judul: 'Tulis per seratus, lalu FPB',
        langkah: [
          `${D(pr)}% = ${D(pr)}/100.`,
          ...(prDes.k ? [`Supaya pembilangnya bulat, kali atas dan bawah dengan ${10 ** prDes.k}: ${D(pr)}/100 = ${P(atas, bawah)}.`] : []),
          `FPB(${atas}, ${bawah}) = ${fpb(atas, bawah)}. Bagi atas dan bawah: ${P(atas, bawah)} = ${P(A, B)}.`,
        ],
      },
      { judul: 'Lewat desimal', langkah: [`${D(pr)}% = ${D(pr)} ÷ 100 = ${D(x)}.`, `${D(x)} = ${P(N, T)}${g > 1 ? ` = ${P(A, B)} (bagi ${g})` : ''}.`] },
      { judul: 'Cek dengan kebalikan', langkah: [`Kalau ${P(A, B)} benar, maka ${P(A, B)} × 100% harus ${D(pr)}%.`, `${P(A * 100, B)}% = ${D(pr)}%. Cocok, dan ${P(A, B)} tidak bisa disederhanakan lagi.`] },
    ],
  };
}

/* ------------------------------------------------------------ 2. bandingkan desimal */

const tandaDari = (x: number, y: number) => (x > y ? '>' : x < y ? '<' : '=');

/** Bandingkan dua desimal berskala (ditulis apa adanya, nol di ujung tetap tampil). */
export function soalBanding(x: Des, y: Des): Soal {
  const K = Math.max(x.k, y.k);
  const X = skala(x, K), Y = skala(y, K);
  const tanda = tandaDari(X, Y);
  const a = tulis(x, true), b = tulis(y, true);
  const ux = Math.floor(x.n / 10 ** x.k), uy = Math.floor(y.n / 10 ** y.k);
  const dx = a.split(',')[1] ?? '', dy = b.split(',')[1] ?? '';
  // Miskonsepsi: angka di belakang koma dibaca sebagai bilangan bulat ("0,45 > 0,5 karena 45 > 5").
  const naif = ux !== uy ? tanda : tandaDari(Number(dx || 0), Number(dy || 0));
  const jebakan = naif !== tanda;

  const kiri: string[] = [];
  if (ux !== uy) kiri.push(`Bandingkan bagian utuhnya dulu: ${ux} ${tanda} ${uy}.`, `Bagian utuh sudah berbeda, jadi angka di belakang koma tidak perlu dilihat.`);
  else {
    kiri.push(`Bagian utuhnya sama-sama ${ux}.`);
    const px = dx.padEnd(K, '0'), py = dy.padEnd(K, '0');
    let i = 0;
    while (i < K && px[i] === py[i]) {
      kiri.push(`${TEMPAT[i][0].toUpperCase() + TEMPAT[i].slice(1)} sama-sama ${px[i]}.`);
      i++;
    }
    if (i < K) kiri.push(`${TEMPAT[i][0].toUpperCase() + TEMPAT[i].slice(1)}: ${px[i]} ${tanda} ${py[i]}. Begitu ada yang berbeda, angka sesudahnya tidak perlu dilihat.`);
    else kiri.push('Semua angkanya sama. Nol di ujung kanan tidak mengubah nilai.');
  }
  kiri.push(`Jadi ${a} ${tanda} ${b}.`);

  return {
    tanya: `${a}  ?  ${b}   Pilih tanda yang benar.`,
    jawab: `${a} ${tanda} ${b}`,
    pilihan: ['<', '=', '>'],
    cocok: (m) => m.trim() === tanda,
    jebakan,
    petunjuk: (m) => {
      if (jebakan && m.trim() === naif)
        return tanda === '='
          ? `Nol di ujung kanan tidak mengubah nilai: ${tulisK(x, K)} dan ${tulisK(y, K)} sama besar.`
          : `Angka di belakang koma yang lebih panjang bukan berarti lebih besar. Samakan dulu banyak angkanya: ${tulisK(x, K)} dan ${tulisK(y, K)}.`;
      if (ux !== uy && m.trim() !== tanda) return 'Lihat bagian utuhnya dulu (angka di depan koma). Yang utuhnya lebih besar, bilangannya lebih besar.';
      return null;
    },
    penjelasan: `Dengan ${K} angka di belakang koma: ${tulisK(x, K)} ${tanda} ${tulisK(y, K)}.`,
    cara: [
      { judul: 'Bandingkan dari kiri', langkah: kiri },
      {
        judul: 'Samakan banyak angka di belakang koma',
        langkah: [
          `Tambah nol di belakang (nilainya tetap) supaya sama-sama ${K} angka di belakang koma: ${tulisK(x, K)} dan ${tulisK(y, K)}.`,
          `Abaikan komanya, bandingkan seperti bilangan bulat: ${X} ${tanda} ${Y}.`,
          `Jadi ${a} ${tanda} ${b}.`,
        ],
      },
      {
        judul: 'Ubah ke persen',
        langkah: [`Kali 100 (geser koma 2 ke kanan): ${a} = ${D(nilai(x) * 100)}% dan ${b} = ${D(nilai(y) * 100)}%.`, `${D(nilai(x) * 100)}% ${tanda} ${D(nilai(y) * 100)}%, jadi ${a} ${tanda} ${b}.`],
      },
    ],
  };
}

function acakBanding(r: () => number): Soal {
  const jenis = acakBulat(r, 1, 20);
  const u = acakBulat(r, 0, 9);
  let x: Des, y: Des;
  if (jenis <= 7) {
    // Yang lebih pendek justru lebih besar: 0,5 vs 0,45.
    const p = acakBulat(r, 2, 9), q = acakBulat(r, 0, p - 1), len = acakBulat(r, 1, 2);
    x = { n: Number(`${u}${p}`), k: 1 };
    y = { n: Number(`${u}${q}${angkaAcak(r, len)}`), k: 1 + len };
  } else if (jenis <= 10) {
    // Sama besar: 0,3 vs 0,30.
    const d = angkaAcak(r, acakBulat(r, 1, 2)), nol = acakBulat(r, 1, 2);
    x = { n: Number(`${u}${d}`), k: d.length };
    y = { n: Number(`${u}${d}${'0'.repeat(nol)}`), k: d.length + nol };
  } else if (jenis <= 13) {
    // Bagian utuh berbeda: 2,09 vs 1,9.
    const u2 = acakBulat(r, 0, 8), u1 = acakBulat(r, u2 + 1, 9), dx = angkaAcak(r, 2), dy = angkaAcak(r, 1);
    x = { n: Number(`${u1}0${dx.slice(1)}`), k: 2 };
    y = { n: Number(`${u2}${dy}`), k: 1 };
  } else if (jenis <= 16) {
    // Nol di depan: 0,05 vs 0,4.
    const p = acakBulat(r, 1, 9), q = acakBulat(r, 1, 9);
    x = { n: Number(`${u}0${p}`), k: 2 };
    y = { n: Number(`${u}${q}`), k: 1 };
  } else {
    // Sama di depan, beda di belakang: 0,36 vs 0,352.
    const d1 = acakBulat(r, 1, 9), d2 = acakBulat(r, 1, 9);
    let d3: number;
    do d3 = acakBulat(r, 0, 9);
    while (d3 === d2);
    x = { n: Number(`${u}${d1}${d2}`), k: 2 };
    y = { n: Number(`${u}${d1}${d3}${acakBulat(r, 1, 9)}`), k: 3 };
  }
  return r() < 0.5 ? soalBanding(x, y) : soalBanding(y, x);
}

/* ------------------------------------------------------------ 3. tambah & kurang */

export function soalTambahKurang(x: Des, o: '+' | '−', y: Des): Soal {
  const K = Math.max(x.k, y.k, 1);
  const X = skala(x, K), Y = skala(y, K);
  const H = o === '+' ? X + Y : X - Y;
  const h: Des = { n: H, k: K };
  const hasil = nilai(h);
  const a = tulis(x), b = tulis(y), c = tulis(h);
  // Salah: angka diluruskan dari kanan, bukan komanya.
  const salahN = o === '+' ? x.n + y.n : x.n - y.n;
  const salah = x.k !== y.k && salahN >= 0 ? salahN / 10 ** K : NaN;
  const tempat = TEMPAT[K - 1];
  const cara: Cara[] = [
    {
      judul: 'Luruskan koma',
      langkah: [
        `Samakan banyak angka di belakang koma dengan menambah 0 (nilainya tetap): ${tulisK(x, K)} ${o} ${tulisK(y, K)}.`,
        `Tulis bersusun dengan koma lurus ke bawah, lalu ${o === '+' ? 'jumlahkan' : 'kurangkan'} mulai dari kanan. Koma hasil lurus dengan koma di atasnya: ${tulis(h, true)}.`,
        ...(tulis(h, true) !== c ? [`Nol di ujung kanan boleh dibuang: ${c}.`] : []),
      ],
    },
    {
      judul: `Hitung dalam ${tempat}`,
      langkah: [`${a} = ${X} ${tempat}, ${b} = ${Y} ${tempat}.`, `${X} ${o} ${Y} = ${H} ${tempat}.`, `${H} ${tempat} = ${P(H, 10 ** K)} = ${c}.`],
    },
  ];
  if (o === '+' && x.k > 0 && y.k > 0) {
    const ux = Math.floor(X / 10 ** K), uy = Math.floor(Y / 10 ** K);
    const fx = X - ux * 10 ** K, fy = Y - uy * 10 ** K, F = fx + fy;
    const fxs = tulisK({ n: fx, k: K }, K), fys = tulisK({ n: fy, k: K }, K), Fs = tulis({ n: F, k: K });
    cara.push({
      judul: 'Pisah utuh dan desimal',
      langkah: [
        `Bagian utuh: ${ux} + ${uy} = ${ux + uy}.`,
        `Bagian desimal: ${fxs} + ${fys} = ${Fs}.${F >= 10 ** K ? ' Lebih dari 1, jadi ada 1 utuh yang dibawa.' : ''}`,
        `Gabungkan: ${ux + uy} + ${Fs} = ${c}.`,
      ],
    });
  } else
    cara.push({
      judul: o === '+' ? 'Cek dengan pengurangan' : 'Cek dengan penjumlahan',
      langkah: [`${o === '+' ? 'Penjumlahan dicek dengan pengurangan' : 'Pengurangan dicek dengan penjumlahan'}: ${c} ${o === '+' ? '−' : '+'} ${b} harus ${a}.`, `${c} ${o === '+' ? '−' : '+'} ${b} = ${a}. Cocok, jadi hasilnya ${c}.`],
    });
  return {
    tanya: `${a} ${o} ${b} = ?`,
    jawab: c,
    cocok: cocokAngka(hasil),
    format: FORMAT_DESIMAL,
    petunjuk: (m) => {
      if (!Number.isNaN(salah) && !sama(salah, hasil) && kena(m, false, salah))
        return `Sepertinya angkanya diluruskan dari kanan. Yang harus lurus adalah KOMA-nya: tulis ${tulisK(x, K)} ${o} ${tulisK(y, K)}.`;
      return null;
    },
    penjelasan: `Koma lurus: ${tulisK(x, K)} ${o} ${tulisK(y, K)} = ${c}.`,
    cara,
  };
}

function acakDes(r: () => number, maksUtuh: number, k: number): Des {
  if (k === 0) return { n: acakBulat(r, 1, maksUtuh), k: 0 };
  return { n: Number(`${acakBulat(r, 0, maksUtuh)}${angkaAcak(r, k)}`), k };
}

function acakTambahKurang(r: () => number): Soal {
  const o = r() < 0.5 ? '+' : '−';
  const k1 = pilihAcak(r, [1, 1, 2, 2, 3, 0] as const);
  let k2: number;
  do k2 = acakBulat(r, 1, 3);
  while (k2 === k1 && r() < 0.7);
  let x = acakDes(r, 60, k1), y = acakDes(r, 30, k2);
  if (o === '−' && nilai(x) < nilai(y)) [x, y] = [y, x];
  if (o === '−' && nilai(x) === nilai(y)) x = { n: x.n + 10 ** x.k, k: x.k };
  return soalTambahKurang(x, o, y);
}

/* ------------------------------------------------------------ 4. kali & bagi */

export function soalKali(x: Des, y: Des): Soal {
  const Pn = x.n * y.n, K = x.k + y.k;
  const h: Des = { n: Pn, k: K };
  const hasil = nilai(h);
  const a = tulis(x), b = tulis(y), c = tulis(h);
  return {
    tanya: `${a} × ${b} = ?`,
    jawab: c,
    cocok: cocokAngka(hasil),
    format: FORMAT_DESIMAL,
    jebakan: x.k > 0 && y.k > 0 && nilai(x) < 1 && nilai(y) < 1,
    petunjuk: (m) => {
      if (kena(m, false, Pn, Pn / 10 ** (K - 1), Pn / 10 ** (K + 1)) && !kena(m, false, hasil))
        return `Cek letak komanya. ${a} punya ${x.k} angka di belakang koma, ${b} punya ${y.k}, jadi hasilnya punya ${x.k} + ${y.k} = ${K} angka di belakang koma.`;
      if (nilai(x) < 1 && nilai(y) < 1 && kena(m, false, nilai(x) + nilai(y))) return 'Itu hasil penjumlahan. Kali bilangan yang kurang dari 1 membuat hasilnya mengecil.';
      return null;
    },
    penjelasan: `${x.n} × ${y.n} = ${Pn}, lalu pasang ${K} angka di belakang koma: ${c}.`,
    cara: [
      {
        judul: 'Kali tanpa koma, lalu pasang koma',
        langkah: [
          `Abaikan komanya dulu: ${x.n} × ${y.n} = ${Pn}.`,
          `${a} ${banyakKoma(x)}, ${b} ${banyakKoma(y)}. Totalnya ${x.k} + ${y.k} = ${K}.`,
          `Pasang koma ${K} angka dari kanan: ${tulis(h, true)}${tulis(h, true) !== c ? ` = ${c}` : ''}.`,
        ],
      },
      {
        judul: 'Lewat pecahan',
        langkah: [tulisPecahan(x, y), `Atas × atas, bawah × bawah: ${perSepuluh(x)} × ${perSepuluh(y)} = ${P(Pn, 10 ** K)}.`, `${P(Pn, 10 ** K)} = ${c}.`],
      },
      {
        judul: 'Cek dengan pembagian',
        langkah: [`Kalau ${a} × ${b} = ${c}, maka ${c} ÷ ${b} harus ${a}.`, `${c} ÷ ${b} = ${a}. Cocok, jadi hasilnya ${c}.`],
      },
    ],
  };
}

/** x ÷ y, dengan hasil desimal yang berhenti. */
export function soalBagi(x: Des, y: Des): Soal {
  const num = x.n * 10 ** y.k, den = y.n * 10 ** x.k; // x ÷ y = num / den
  const q = keDes(num, den)!;
  const hasil = nilai(q);
  const a = tulis(x), b = tulis(y), c = tulis(q);
  // Setelah koma digeser y.k langkah: x' ÷ y.n
  const xg: Des = x.k >= y.k ? { n: x.n, k: x.k - y.k } : { n: x.n * 10 ** (y.k - x.k), k: 0 };
  const g = fpb(num, den);
  return {
    tanya: `${a} ÷ ${b} = ?`,
    jawab: c,
    cocok: cocokAngka(hasil),
    format: FORMAT_DESIMAL,
    jebakan: nilai(y) < 1,
    petunjuk: (m) => {
      if (kena(m, false, hasil * 10, hasil / 10, hasil * 100, hasil / 100) && !kena(m, false, hasil))
        return `Cek letak komanya. Geser koma pembagi dan yang dibagi sama banyak (${y.k} langkah), supaya pembaginya bilangan bulat ${y.n}.`;
      if (nilai(y) < 1 && bacaAngka(m).some((v) => v < nilai(x))) return `Membagi dengan bilangan kurang dari 1 membuat hasilnya LEBIH BESAR dari ${a}. Pertanyaannya: ada berapa ${b} di dalam ${a}?`;
      return null;
    },
    penjelasan: y.k ? `Kali keduanya dengan ${10 ** y.k}: ${tulis(xg)} ÷ ${y.n} = ${c}.` : `${a} ÷ ${y.n} = ${c}.`,
    cara: [
      {
        judul: 'Geser koma sampai pembagi bulat',
        langkah: y.k
          ? [
              `Kali yang dibagi dan pembagi dengan ${10 ** y.k} (geser koma ${y.k} langkah ke kanan). Hasil baginya tidak berubah.`,
              `${a} → ${tulis(xg)} dan ${b} → ${y.n}.`,
              `${tulis(xg)} ÷ ${y.n} = ${c}.`,
            ]
          : [`Pembaginya sudah bilangan bulat (${y.n}).`, `Bagi seperti biasa; koma hasil lurus dengan koma yang dibagi: ${a} ÷ ${y.n} = ${c}.`],
      },
      {
        judul: 'Lewat pecahan',
        langkah: [
          tulisPecahan(x, y),
          `Bagi = kali kebalikannya: ${perSepuluh(x)} × ${y.k ? P(10 ** y.k, y.n) : P(1, y.n)} = ${P(num, den)}.`,
          g > 1 && den / g !== 1 ? `${P(num, den)} = ${P(num / g, den / g)} = ${c}.` : `${P(num, den)} = ${c}.`,
        ],
      },
      {
        judul: 'Cek dengan perkalian',
        langkah: [`Cari bilangan yang kalau dikali ${b} hasilnya ${a}.`, `${c} × ${b} = ${tulis({ n: q.n * y.n, k: q.k + y.k })}. Cocok, jadi jawabannya ${c}.`],
      },
    ],
  };
}

function acakKali(r: () => number): Soal {
  const j = acakBulat(r, 1, 4);
  let x: Des, y: Des;
  if (j === 1) [x, y] = [{ n: acakBulat(r, 2, 9), k: 1 }, { n: acakBulat(r, 2, 9), k: 1 }];
  else if (j === 2) [x, y] = [acakDes(r, 9, 2), { n: acakBulat(r, 2, 9), k: 0 }];
  else if (j === 3) [x, y] = [acakDes(r, 9, 1), { n: acakBulat(r, 2, 9), k: 1 }];
  else {
    const [n, k] = pilihAcak(r, [[25, 2], [75, 2], [125, 3], [5, 1], [15, 1], [35, 2]] as const);
    [x, y] = [{ n, k }, { n: acakBulat(r, 2, 12) * 4, k: 0 }];
  }
  return r() < 0.5 ? soalKali(rapikan(x), rapikan(y)) : soalKali(rapikan(y), rapikan(x));
}

function acakBagi(r: () => number): Soal {
  const j = acakBulat(r, 1, 4);
  let q: Des, y: Des;
  if (j === 1) [q, y] = [{ n: acakBulat(r, 2, 15), k: 0 }, { n: acakBulat(r, 2, 9), k: 1 }];
  else if (j === 2) [q, y] = [acakDes(r, 9, acakBulat(r, 1, 2)), { n: acakBulat(r, 2, 9), k: 0 }];
  else if (j === 3) [q, y] = [{ n: acakBulat(r, 2, 12), k: 0 }, { n: pilihAcak(r, [2, 4, 5, 8, 25] as const), k: 2 }];
  else [q, y] = [{ n: acakBulat(r, 2, 9), k: 0 }, { n: pilihAcak(r, [11, 12, 13, 14, 15, 16, 18, 24, 25] as const), k: 1 }];
  q = rapikan(q);
  y = rapikan(y);
  return soalBagi(rapikan({ n: q.n * y.n, k: q.k + y.k }), y);
}

/* ------------------------------------------------------------ 5. persen dari bilangan */

export function soalPersenDari(p: number, n: number): Soal {
  const hasil = bulatkan((p * n) / 100, 8);
  const satu = bulatkan(n / 100, 8), sepuluh = bulatkan(n / 10, 8);
  const s = keDes(Math.round(p * 1000), 100000)!; // p/100 sebagai desimal, lalu pecahan
  const pec = sederhanakan({ a: s.n, b: 10 ** s.k });
  const opsional: Cara[] = [];
  // Tukar: a% dari b = b% dari a, bila b adalah persen yang mudah.
  const MUDAH: Record<number, string> = { 10: 'bagi 10', 20: 'bagi 5', 25: 'bagi 4', 50: 'bagi 2', 5: 'bagi 20', 75: '3/4 dari' };
  if (Number.isInteger(p) && MUDAH[n] && !MUDAH[p] && n !== p)
    opsional.push({
      judul: 'Tukar: a% dari b = b% dari a',
      langkah: [
        `${p}% dari ${n} = ${p} × ${n} ÷ 100 = ${n}% dari ${p}. Urutan kali boleh ditukar.`,
        n === 75 ? `75% = 3/4. 3/4 dari ${p} = ${p} ÷ 4 × 3 = ${D(hasil)}.` : `${n}% dari ${p} artinya ${p} ${MUDAH[n].replace('bagi', '÷')} = ${D(hasil)}.`,
      ],
    });
  if (pec.b <= 20)
    opsional.push({
      judul: 'Lewat pecahan sederhana',
      langkah: [
        `${D(p)}% = ${D(p)}/100 = ${P(pec.a, pec.b)}.`,
        pec.a === 1 ? `${P(1, pec.b)} dari ${D(n)} = ${D(n)} ÷ ${pec.b} = ${D(hasil)}.` : `${P(pec.a, pec.b)} dari ${D(n)}: ${D(n)} ÷ ${pec.b} = ${D(bulatkan(n / pec.b, 8))}, lalu × ${pec.a} = ${D(hasil)}.`,
      ],
    });
  if (Number.isInteger(p) && p % 5 === 0 && p >= 5) {
    const l = [`10% dari ${D(n)} = geser koma 1 langkah ke kiri = ${D(sepuluh)}.`];
    const puluh = Math.floor(p / 10), lima = p % 10 === 5;
    if (lima) l.push(`5% = setengah dari 10% = ${D(sepuluh)} ÷ 2 = ${D(bulatkan(sepuluh / 2, 8))}.`);
    if (p !== 10 && p !== 5)
      l.push(
        lima
          ? puluh === 1
            ? `${p}% = 10% + 5% = ${D(sepuluh)} + ${D(bulatkan(sepuluh / 2, 8))} = ${D(hasil)}.`
            : `${p}% = ${puluh} × 10% + 5% = ${puluh} × ${D(sepuluh)} + ${D(bulatkan(sepuluh / 2, 8))} = ${D(hasil)}.`
          : `${p}% = ${puluh} × 10% = ${puluh} × ${D(sepuluh)} = ${D(hasil)}.`,
      );
    opsional.push({ judul: 'Lewat 10% (geser koma)', langkah: l });
  }
  opsional.push({ judul: 'Kali dulu, baru bagi 100', langkah: [`${D(p)}% dari ${D(n)} = ${D(p)} × ${D(n)} ÷ 100.`, `${D(p)} × ${D(n)} = ${D(bulatkan(p * n, 8))}.`, `Bagi 100 (geser koma 2 ke kiri): ${D(hasil)}.`] });
  return {
    tanya: `Berapa ${D(p)}% dari ${D(n)}?`,
    jawab: D(hasil),
    cocok: cocokAngka(hasil),
    format: 'jawab dengan angka saja, boleh pakai koma atau titik',
    petunjuk: (m) => {
      if (kena(m, false, hasil)) return null;
      if (kena(m, false, bulatkan(p * n, 8)) && !sama(p * n, hasil)) return `Ingat, ${D(p)}% = ${D(p)}/100, bukan ${D(p)}. Hasil kalinya masih harus dibagi 100.`;
      if (p < 100 && kena(m, false, bulatkan(n - hasil, 8))) return `Itu sisanya (${D(100 - p)}% dari ${D(n)}). Yang ditanya ${D(p)}%-nya.`;
      if (kena(m, false, bulatkan(hasil * 10, 8), bulatkan(hasil / 10, 8)) && !kena(m, false, hasil)) return `Cek letak komanya. 1% dari ${D(n)} = ${D(satu)}, lalu kali ${D(p)}.`;
      return null;
    },
    penjelasan: `${D(p)}% dari ${D(n)} = ${D(p)}/100 × ${D(n)} = ${D(hasil)}.`,
    cara: [{ judul: 'Lewat 1%', langkah: [`1% dari ${D(n)} = ${D(n)} ÷ 100 = ${D(satu)}.`, `${D(p)}% = ${D(p)} × ${D(satu)} = ${D(hasil)}.`] }, ...opsional.slice(0, 2)],
  };
}

function acakPersenDari(r: () => number): Soal {
  const j = acakBulat(r, 1, 5);
  if (j === 1) {
    // Latihan trik tukar: 16% dari 25 = 25% dari 16.
    const n = pilihAcak(r, [25, 50] as const);
    const kel = n === 25 ? 4 : 2;
    let p: number;
    do p = kel * acakBulat(r, 2, Math.floor(96 / kel));
    while ([10, 20, 25, 50, 75].includes(p) || p % 5 === 0);
    return soalPersenDari(p, n);
  }
  if (j === 2) return soalPersenDari(12.5, 8 * acakBulat(r, 2, 40));
  const p = pilihAcak(r, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80, 1, 2, 4, 8] as const);
  const n = pilihAcak(r, [acakBulat(r, 2, 40) * 10, acakBulat(r, 11, 99) * 20, acakBulat(r, 3, 60) * 100, acakBulat(r, 21, 99)]);
  return soalPersenDari(p, n);
}

/* ------------------------------------------------------------ 6. diskon */

const BARANG = ['tas sekolah', 'sepatu olahraga', 'jaket', 'helm sepeda', 'kipas angin', 'botol minum', 'jam tangan', 'kotak pensil'];

export function soalDiskon(harga: number, p: number, tanya: 'bayar' | 'hemat', barang = 'tas sekolah'): Soal {
  const pot = (harga * p) / 100, bayar = harga - pot;
  const target = tanya === 'bayar' ? bayar : pot;
  const jadi = tanya === 'bayar' ? `Jadi, kamu membayar ${Rp(bayar)}.` : `Jadi, kamu hemat ${Rp(pot)}.`;
  const s = sederhanakan({ a: p, b: 100 });
  const sepuluh = harga / 10;
  const lewat10: string[] = [`10% dari ${Rp(harga)} = ${Rp(harga)} ÷ 10 (buang satu angka 0) = ${Rp(sepuluh)}.`];
  if (p % 10 === 5) lewat10.push(`5% = setengah dari 10% = ${Rp(sepuluh / 2)}.`);
  if (p !== 10 && p !== 5) lewat10.push(`${p}% = ${p % 10 === 5 ? `${p < 20 ? Rp(sepuluh) : `${Math.floor(p / 10)} × ${Rp(sepuluh)}`} + ${Rp(sepuluh / 2)}` : `${p / 10} × ${Rp(sepuluh)}`} = ${Rp(pot)}.`);
  if (tanya === 'bayar') lewat10.push(`Yang dibayar: ${Rp(harga)} − ${Rp(pot)} = ${Rp(bayar)}.`);
  const cara: Cara[] =
    tanya === 'bayar'
      ? [
          { judul: 'Hitung potongan dulu', langkah: [`Potongan = ${p}% × ${Rp(harga)} = ${Rp(harga)} ÷ 100 × ${p} = ${Rp(pot)}.`, `Yang dibayar = harga − potongan = ${Rp(harga)} − ${Rp(pot)} = ${Rp(bayar)}.`, jadi] },
          { judul: 'Kali persen yang dibayar', langkah: [`Diskon ${p}% berarti kamu membayar 100% − ${p}% = ${100 - p}%.`, `${100 - p}% × ${Rp(harga)} = ${Rp(harga)} ÷ 100 × ${100 - p} = ${Rp(bayar)}.`, jadi] },
        ]
      : [
          { judul: 'Lewat 1%', langkah: [`1% dari ${Rp(harga)} = ${Rp(harga)} ÷ 100 = ${Rp(harga / 100)}.`, `${p}% = ${p} × ${Rp(harga / 100)} = ${Rp(pot)}.`, jadi] },
          {
            judul: 'Lewat pecahan',
            langkah: [`${p}% = ${P(p, 100)} = ${P(s.a, s.b)}.`, s.a === 1 ? `${P(1, s.b)} dari ${Rp(harga)} = ${Rp(harga)} ÷ ${s.b} = ${Rp(pot)}.` : `${P(s.a, s.b)} dari ${Rp(harga)} = ${Rp(harga)} ÷ ${s.b} × ${s.a} = ${Rp(pot)}.`, jadi],
          },
        ];
  if (p % 5 === 0 && Number.isInteger(sepuluh * 2)) cara.push({ judul: 'Lewat 10% (geser koma)', langkah: [...lewat10, jadi] });
  return {
    tanya: `Sebuah ${barang} seharga ${Rp(harga)} didiskon ${p}%. ${tanya === 'bayar' ? 'Berapa yang harus kamu bayar?' : 'Berapa rupiah yang kamu hemat?'}`,
    jawab: Rp(target),
    cocok: cocokUang(target),
    format: FORMAT_UANG,
    petunjuk: (m) => {
      if (kenaUang(m, target)) return null;
      if (tanya === 'bayar' && kenaUang(m, pot) && pot !== bayar) return `Itu besar potongannya. Yang dibayar = harga − potongan, atau langsung ${100 - p}% dari harga.`;
      if (tanya === 'hemat' && kenaUang(m, bayar) && pot !== bayar) return `Itu harga setelah diskon. Yang ditanya besar potongannya: ${p}% dari ${Rp(harga)}.`;
      if (kenaUang(m, harga - p)) return `Diskon ${p}% bukan potongan ${p} rupiah. Hitung ${p}% dari ${Rp(harga)} dulu.`;
      if (kenaUang(m, target * 10, target / 10)) return `Cek banyak nolnya. 1% dari ${Rp(harga)} = ${Rp(harga / 100)}.`;
      return null;
    },
    penjelasan: `Potongan = ${p}% × ${Rp(harga)} = ${Rp(pot)}. Yang dibayar = ${Rp(harga)} − ${Rp(pot)} = ${Rp(bayar)} (${100 - p}% dari harga).`,
    pahami: { diketahui: [`Harga ${barang} ${Rp(harga)}`, `Diskon ${p}%`], ditanya: tanya === 'bayar' ? 'Berapa yang harus dibayar?' : 'Berapa rupiah potongannya?' },
    cara: cara.slice(0, 3),
  };
}

function acakDiskon(r: () => number): Soal {
  const p = pilihAcak(r, [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75] as const);
  const harga = pilihAcak(r, [acakBulat(r, 3, 40) * 5000, acakBulat(r, 2, 50) * 10000, acakBulat(r, 5, 30) * 20000]);
  return soalDiskon(harga, p, r() < 0.7 ? 'bayar' : 'hemat', pilihAcak(r, BARANG));
}

/* ------------------------------------------------------------ 7. naik & turun */

interface Konteks {
  nama: string;
  uang: boolean;
  satuan?: string;
}
const KONTEKS: Konteks[] = [
  { nama: 'harga sekilo cabai', uang: true },
  { nama: 'harga tiket bioskop', uang: true },
  { nama: 'ongkos kirim paket', uang: true },
  { nama: 'jumlah pengunjung perpustakaan sebulan', uang: false, satuan: 'orang' },
  { nama: 'jumlah peserta lomba lari', uang: false, satuan: 'orang' },
  { nama: 'jumlah buku di pojok baca kelas', uang: false, satuan: 'buku' },
];
const tulisNilai = (x: number, kt: Konteks) => (kt.uang ? Rp(x) : kt.satuan ? `${formatAngka(x)} ${kt.satuan}` : formatAngka(x));

/** Nilai baru setelah naik/turun p%. */
export function soalNaikTurunNilai(awal: number, p: number, naik: boolean, kt: Konteks = KONTEKS[0]): Soal {
  const ubah = (awal * p) / 100, akhir = naik ? awal + ubah : awal - ubah;
  const T = (x: number) => tulisNilai(x, kt);
  const kata = naik ? 'naik' : 'turun';
  const jadi = `Jadi, ${kt.nama} sekarang ${T(akhir)}.`;
  const faktor = (100 + (naik ? p : -p)) / 100;
  return {
    tanya: `${kt.nama[0].toUpperCase() + kt.nama.slice(1)} semula ${T(awal)}, lalu ${kata} ${p}%. Berapa sekarang?`,
    jawab: kt.uang ? Rp(akhir) : formatAngka(akhir),
    cocok: cocokUang(akhir),
    format: 'jawab dengan angka saja',
    petunjuk: (m) => {
      if (kenaUang(m, akhir)) return null;
      if (kenaUang(m, ubah)) return `Itu besar ${naik ? 'kenaikan' : 'penurunan'}nya saja. ${naik ? 'Tambahkan ke' : 'Kurangkan dari'} nilai semula.`;
      if (kenaUang(m, naik ? awal - ubah : awal + ubah)) return `Arahnya terbalik: nilainya ${kata}, jadi ${naik ? 'bertambah' : 'berkurang'}.`;
      if (kenaUang(m, naik ? awal + p : awal - p)) return `${kata[0].toUpperCase() + kata.slice(1)} ${p}% bukan ${kata} ${p}. Hitung dulu ${p}% dari ${T(awal)}.`;
      return null;
    },
    penjelasan: `${p}% dari ${T(awal)} = ${T(ubah)}. ${naik ? `${T(awal)} + ${T(ubah)}` : `${T(awal)} − ${T(ubah)}`} = ${T(akhir)}.`,
    pahami: { diketahui: [`Semula ${T(awal)}`, `${kata[0].toUpperCase() + kata.slice(1)} ${p}%`], ditanya: `Berapa ${kt.nama} sekarang?` },
    cara: [
      {
        judul: `Hitung ${naik ? 'kenaikan' : 'penurunan'}nya dulu`,
        langkah: [`${naik ? 'Kenaikan' : 'Penurunan'} = ${p}% × ${T(awal)} = ${formatAngka(awal)} ÷ 100 × ${p} = ${T(ubah)}.`, `${naik ? `${T(awal)} + ${T(ubah)}` : `${T(awal)} − ${T(ubah)}`} = ${T(akhir)}.`, jadi],
      },
      {
        judul: 'Kali dengan persen baru',
        langkah: [`${kata[0].toUpperCase() + kata.slice(1)} ${p}% berarti menjadi 100% ${naik ? '+' : '−'} ${p}% = ${100 + (naik ? p : -p)}% = ${D(faktor)}.`, `${formatAngka(awal)} × ${D(faktor)} = ${formatAngka(akhir)}.`, jadi],
      },
    ],
  };
}

/** Berapa persen perubahan dari awal ke akhir. */
export function soalPersenUbah(awal: number, akhir: number, kt: Konteks = KONTEKS[0]): Soal {
  const naik = akhir > awal;
  const s = Math.abs(akhir - awal);
  const p = bulatkan((s * 100) / awal, 8);
  const R = bulatkan((akhir * 100) / awal, 8);
  const T = (x: number) => tulisNilai(x, kt);
  const kata = naik ? 'kenaikan' : 'penurunan';
  const jadi = `Jadi, ${kata}nya ${D(p)}%.`;
  return {
    tanya: `${kt.nama[0].toUpperCase() + kt.nama.slice(1)} berubah dari ${T(awal)} menjadi ${T(akhir)}. Berapa persen ${kata}nya?`,
    jawab: `${D(p)}%`,
    cocok: (m) => cocokAngka(p, true)(m.replace(/^\s*[-−]/, naik ? 'x' : '')),
    format: FORMAT_PERSEN,
    petunjuk: (m) => {
      if (kena(m, true, bulatkan((s * 100) / akhir, 8)) && !kena(m, true, p)) return `Persen perubahan dihitung dari nilai AWAL (${T(awal)}), bukan nilai akhir.`;
      if (kena(m, true, s) && !kena(m, true, p)) return `Itu selisihnya. Ubah ke persen: selisih ÷ nilai awal × 100%.`;
      if (kena(m, true, R) && !kena(m, true, p)) return `Itu berarti nilai akhir = ${D(R)}% dari nilai awal. ${kata[0].toUpperCase() + kata.slice(1)}nya selisih dari 100%.`;
      return null;
    },
    penjelasan: `Selisih ${T(s)} dibagi nilai awal ${T(awal)}, lalu dikali 100%: ${D(p)}%.`,
    pahami: { diketahui: [`Nilai awal ${T(awal)}`, `Nilai akhir ${T(akhir)}`], ditanya: `Berapa persen ${kata}nya?` },
    cara: [
      {
        judul: 'Selisih ÷ awal × 100%',
        langkah: [`Selisih = ${formatAngka(Math.max(awal, akhir))} − ${formatAngka(Math.min(awal, akhir))} = ${formatAngka(s)}.`, `${formatAngka(s)} ÷ ${formatAngka(awal)} = ${D(bulatkan(s / awal, 8))}.`, `× 100% = ${D(p)}%.`, jadi],
      },
      {
        judul: 'Bandingkan akhir dengan awal',
        langkah: [`${formatAngka(akhir)} ÷ ${formatAngka(awal)} = ${D(bulatkan(akhir / awal, 8))} = ${D(R)}%. Nilai akhir adalah ${D(R)}% dari nilai awal.`, naik ? `${D(R)}% − 100% = ${D(p)}%.` : `100% − ${D(R)}% = ${D(p)}%.`, jadi],
      },
      {
        judul: 'Cek dengan hitung maju',
        langkah: [`${D(p)}% dari ${formatAngka(awal)} = ${formatAngka(awal)} ÷ 100 × ${D(p)} = ${formatAngka(s)}.`, `${formatAngka(awal)} ${naik ? '+' : '−'} ${formatAngka(s)} = ${formatAngka(akhir)}. Cocok dengan nilai akhirnya.`, jadi],
      },
    ],
  };
}

/** Naik p% lalu turun p% (jebakan "kembali semula"). */
export function soalNaikLaluTurun(awal: number, p: number, kt: Konteks = KONTEKS[0]): Soal {
  const h1 = (awal * (100 + p)) / 100, akhir = (h1 * (100 - p)) / 100;
  const T = (x: number) => tulisNilai(x, kt);
  const f = bulatkan(((100 + p) * (100 - p)) / 10000, 8);
  const jadi = `Jadi, ${kt.nama} sekarang ${T(akhir)}.`;
  return {
    tanya: `${kt.nama[0].toUpperCase() + kt.nama.slice(1)} semula ${T(awal)}. Bulan ini naik ${p}%, bulan depan turun ${p}%. Berapa nilainya sesudah itu?`,
    jawab: kt.uang ? Rp(akhir) : formatAngka(akhir),
    cocok: cocokUang(akhir),
    format: 'jawab dengan angka saja',
    jebakan: true,
    petunjuk: (m) => {
      if (kenaUang(m, awal)) return `Kelihatannya kembali ke semula, ya? Tapi turun ${p}% dihitung dari nilai yang SUDAH naik (${T(h1)}), jadi penurunannya lebih besar dari kenaikannya.`;
      if (kenaUang(m, h1)) return `Itu baru setelah naik. Masih ada turun ${p}% dari ${T(h1)}.`;
      return null;
    },
    penjelasan: `Naik ${p}%: ${T(h1)}. Turun ${p}% dari ${T(h1)}: ${T(akhir)}. Hasilnya ${D(bulatkan(100 - f * 100, 8))}% lebih kecil dari semula.`,
    pahami: { diketahui: [`Semula ${T(awal)}`, `Naik ${p}%, lalu turun ${p}% dari nilai yang sudah naik`], ditanya: `Berapa ${kt.nama} sesudahnya?` },
    cara: [
      {
        judul: 'Hitung bertahap',
        langkah: [
          `Naik: ${p}% × ${formatAngka(awal)} = ${formatAngka(h1 - awal)}. Menjadi ${formatAngka(awal)} + ${formatAngka(h1 - awal)} = ${formatAngka(h1)}.`,
          `Turun: ${p}% × ${formatAngka(h1)} = ${formatAngka(h1 - akhir)}. Menjadi ${formatAngka(h1)} − ${formatAngka(h1 - akhir)} = ${formatAngka(akhir)}.`,
          jadi,
        ],
      },
      {
        judul: 'Kali dengan persen baru',
        langkah: [`Naik ${p}%: × ${D((100 + p) / 100)} → ${formatAngka(awal)} × ${D((100 + p) / 100)} = ${formatAngka(h1)}.`, `Turun ${p}%: × ${D((100 - p) / 100)} → ${formatAngka(h1)} × ${D((100 - p) / 100)} = ${formatAngka(akhir)}.`, jadi],
      },
      {
        judul: 'Gabungkan pengalinya',
        langkah: [`${D((100 + p) / 100)} × ${D((100 - p) / 100)} = ${D(f)}, artinya hasil akhirnya ${D(bulatkan(f * 100, 8))}% dari semula.`, `${formatAngka(awal)} × ${D(f)} = ${formatAngka(akhir)}.`, jadi],
      },
    ],
  };
}

function acakNaikTurun(r: () => number): Soal {
  const kt = pilihAcak(r, KONTEKS);
  const j = acakBulat(r, 1, 5);
  const satuan = kt.uang ? 1000 : 20;
  if (j <= 2) {
    const p = pilihAcak(r, [5, 10, 15, 20, 25, 30, 40, 50] as const);
    const awal = kt.uang ? acakBulat(r, 5, 80) * 1000 : acakBulat(r, 3, 40) * 20;
    return soalNaikTurunNilai(awal, p, r() < 0.5, kt);
  }
  if (j <= 4) {
    const p = pilihAcak(r, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75] as const);
    const awal = acakBulat(r, kt.uang ? 5 : 3, kt.uang ? 80 : 40) * satuan;
    const naik = r() < 0.5 || p > 60;
    return soalPersenUbah(awal, (awal * (100 + (naik ? p : -p))) / 100, kt);
  }
  const p = pilihAcak(r, [10, 20, 25, 50] as const);
  return soalNaikLaluTurun(kt.uang ? acakBulat(r, 1, 9) * 10000 : acakBulat(r, 1, 9) * 400, p, kt);
}

/* ------------------------------------------------------------ 8. bilangan asal */

/** p% dari suatu bilangan = bagian. */
export function soalAsal(p: number, bagian: number): Soal {
  const X = bulatkan((bagian * 100) / p, 8);
  const satu = bulatkan(bagian / p, 8);
  const s = keDes(Math.round(p * 1000), 100000)!;
  const pec = sederhanakan({ a: s.n, b: 10 ** s.k });
  return {
    tanya: `${D(p)}% dari suatu bilangan adalah ${D(bagian)}. Berapa bilangan itu?`,
    jawab: D(X),
    cocok: cocokAngka(X),
    format: 'jawab dengan angka saja, boleh pakai koma atau titik',
    jebakan: true,
    petunjuk: (m) => {
      if (kena(m, false, bulatkan((p * bagian) / 100, 8)) && !kena(m, false, X))
        return `Itu ${D(p)}% dari ${D(bagian)}. Kebalikannya: ${D(bagian)} adalah bagian dari bilangan yang dicari, jadi bilangannya ${p < 100 ? 'LEBIH BESAR' : 'lebih kecil'} dari ${D(bagian)}.`;
      if (kena(m, false, satu) && !kena(m, false, X)) return `Itu baru 1%-nya. Kalikan 100 untuk mendapat 100%.`;
      return null;
    },
    penjelasan: `${D(p)}% → ${D(bagian)}, jadi 1% → ${D(satu)}, dan 100% → ${D(X)}.`,
    cara: [
      { judul: 'Lewat 1%', langkah: [`${D(p)}% → ${D(bagian)}.`, `1% → ${D(bagian)} ÷ ${D(p)} = ${D(satu)}.`, `100% → ${D(satu)} × 100 = ${D(X)}.`] },
      {
        judul: 'Lewat pecahan',
        langkah: [
          `${D(p)}% = ${P(pec.a, pec.b)}. Bayangkan bilangan itu dibagi ${pec.b} bagian sama besar; ${pec.a} bagian = ${D(bagian)}.`,
          ...(pec.a === 1 ? [] : [`1 bagian = ${D(bagian)} ÷ ${pec.a} = ${D(bulatkan(bagian / pec.a, 8))}.`]),
          `Seluruhnya ${pec.b} bagian: ${D(bulatkan(bagian / pec.a, 8))} × ${pec.b} = ${D(X)}.`,
        ],
      },
      { judul: 'Cek dengan hitung maju', langkah: [`${D(p)}% dari ${D(X)} = ${D(X)} ÷ 100 × ${D(p)} = ${D(bagian)}.`, `Sama dengan di soal, jadi bilangannya ${D(X)}.`] },
    ],
  };
}

/** Harga awal bila setelah diskon p% (atau naik p%) menjadi `akhir`. */
export function soalAsalHarga(akhir: number, p: number, naik: boolean, barang = 'tas sekolah'): Soal {
  const persen = naik ? 100 + p : 100 - p;
  const awal = (akhir * 100) / persen;
  const satu = akhir / persen;
  const pec = sederhanakan({ a: persen, b: 100 });
  const salah = naik ? akhir - (akhir * p) / 100 : akhir + (akhir * p) / 100;
  const jadi = `Jadi, harga ${barang} semula ${Rp(awal)}.`;
  const kata = naik ? `naik ${p}%` : `didiskon ${p}%`;
  return {
    tanya: naik ? `Harga sebuah ${barang} naik ${p}% menjadi ${Rp(akhir)}. Berapa harga semula?` : `Setelah didiskon ${p}%, harga sebuah ${barang} menjadi ${Rp(akhir)}. Berapa harga sebelum diskon?`,
    jawab: Rp(awal),
    cocok: cocokUang(awal),
    format: FORMAT_UANG,
    jebakan: true,
    petunjuk: (m) => {
      if (kenaUang(m, salah) && Math.abs(salah - awal) > 0.5)
        return `Persen ${naik ? 'kenaikan' : 'diskon'} dihitung dari harga SEMULA, bukan dari ${Rp(akhir)}. Jadi tidak cukup ${naik ? 'mengurangi' : 'menambah'} ${p}% dari ${Rp(akhir)}. ${Rp(akhir)} itu ${persen}% dari harga semula.`;
      if (kenaUang(m, (akhir * persen) / 100)) return `Itu ${persen}% dari ${Rp(akhir)}. Yang dicari kebalikannya: ${Rp(akhir)} adalah ${persen}% dari harga semula.`;
      return null;
    },
    penjelasan: `${Rp(akhir)} = ${persen}% dari harga semula. 1% = ${Rp(akhir)} ÷ ${persen} = ${Rp(satu)}, jadi 100% = ${Rp(awal)}.`,
    pahami: { diketahui: [`Harga ${kata}`, `Harga sekarang ${Rp(akhir)}`], ditanya: 'Berapa harga semula?' },
    cara: [
      {
        judul: 'Lewat 1%',
        langkah: [`Setelah ${kata}, harganya menjadi 100% ${naik ? '+' : '−'} ${p}% = ${persen}% dari harga semula.`, `${persen}% → ${Rp(akhir)}, jadi 1% → ${Rp(akhir)} ÷ ${persen} = ${Rp(satu)}.`, `100% → ${Rp(satu)} × 100 = ${Rp(awal)}.`, jadi],
      },
      {
        judul: 'Lewat pecahan',
        langkah: [
          `${persen}% = ${P(pec.a, pec.b)}. Harga semula dibagi ${pec.b} bagian; ${Rp(akhir)} sama dengan ${pec.a} bagian.`,
          `1 bagian = ${Rp(akhir)} ÷ ${pec.a} = ${Rp(akhir / pec.a)}.`,
          `${pec.b} bagian = ${Rp(akhir / pec.a)} × ${pec.b} = ${Rp(awal)}.`,
          jadi,
        ],
      },
      {
        judul: 'Cek dengan hitung maju',
        langkah: [`${p}% dari ${Rp(awal)} = ${Rp((awal * p) / 100)}.`, `${Rp(awal)} ${naik ? '+' : '−'} ${Rp((awal * p) / 100)} = ${Rp(akhir)}. Cocok dengan soal.`, jadi],
      },
    ],
  };
}

function acakAsal(r: () => number): Soal {
  const j = acakBulat(r, 1, 10);
  if (j <= 4) {
    const p = pilihAcak(r, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 12.5] as const);
    const s = keDes(Math.round(p * 1000), 100000)!;
    const pec = sederhanakan({ a: s.n, b: 10 ** s.k });
    const X = pec.b * acakBulat(r, 2, Math.max(3, Math.floor(600 / pec.b)));
    return soalAsal(p, bulatkan((X * p) / 100, 8));
  }
  const naik = j > 7;
  const p = naik ? pilihAcak(r, [5, 10, 20, 25, 50] as const) : pilihAcak(r, [10, 20, 25, 30, 40, 50, 60, 75] as const);
  const awal = acakBulat(r, 5, 40) * (p === 5 ? 20000 : 10000);
  return soalAsalHarga((awal * (naik ? 100 + p : 100 - p)) / 100, p, naik, pilihAcak(r, BARANG));
}

/* ------------------------------------------------------------ isian */

/** Baca desimal dari dua kotak: utuh dan angka di belakang koma (nol di depan tetap). */
function bacaIsianDes(v: Record<string, string>, u: string, d: string): Des | null {
  const su = (v[u] ?? '').trim(), sd = (v[d] ?? '').trim();
  if (!su && !sd) return null;
  if (!/^\d*$/.test(su) || !/^\d*$/.test(sd)) return null;
  return { n: Number((su || '0') + sd), k: sd.length };
}
const bagianDes = (u: string, d: string) =>
  [
    { jenis: 'angka', id: u, label: 'utuh' },
    { jenis: 'teks', teks: ',' },
    { jenis: 'angka', id: d, label: 'di belakang koma' },
  ] as const;
const DARI_TANDA: Record<string, '+' | '−' | '×' | '÷'> = { '+': '+', '−': '−', '-': '−', '×': '×', '÷': '÷' };

/* ------------------------------------------------------------ mode */

export const MODE_DESIMAL_PERSEN: ModeArena[] = [
  {
    id: 'ubah',
    nama: 'Pecahan ↔ desimal ↔ persen',
    penjelasan: [
      'Pecahan, desimal, dan persen hanyalah cara menulis yang berbeda untuk nilai yang sama. Contoh: 3/4 = 0,75 = 75%.',
      'Pecahan → desimal: jadikan penyebutnya 10, 100, atau 1000, atau bagi pembilang dengan penyebut. Desimal → persen: kali 100.',
    ],
    trik: [
      'Hafalkan pasangan kunci: 1/2 = 0,5 = 50%, 1/4 = 0,25 = 25%, 1/5 = 0,2 = 20%, 1/8 = 0,125 = 12,5%.',
      'Turunkan dari yang sudah hafal: 3/8 = 3 × 0,125 = 0,375 = 37,5%.',
      'Desimal → persen: geser koma 2 langkah ke kanan (0,375 → 37,5%). Persen → desimal: geser 2 langkah ke kiri (8% → 0,08).',
      'Penyebut 20, 25, atau 50? Kali supaya jadi 100: 7/20 = 35/100 = 0,35 = 35%.',
    ],
    acak: (r) => {
      const arah = pilihAcak(r, ['p-d', 'p-%', 'd-%', '%-d', 'd-p', '%-p'] as const);
      const b = pilihAcak(r, [2, 4, 5, 8, 10, 20, 25, 50] as const);
      let a: number;
      do a = acakBulat(r, 1, b - 1);
      while (fpb(a, b) > 1 && r() < 0.8);
      if ((arah === 'p-d' || arah === 'd-%' || arah === '%-d') && r() < 0.15) a += b; // lebih dari 1
      let m = 1;
      if ((arah === 'p-d' || arah === 'p-%') && r() < 0.2) m = pilihAcak(r, [2, 3] as const); // pecahan belum sederhana
      return soalUbah(arah, a * m, b * m);
    },
    isian: {
      bagian: [{ jenis: 'pecahan', atas: 'a', bawah: 'b' }, { jenis: 'teks', teks: 'ubah ke' }, { jenis: 'tanda', id: 'ke', pilihan: ['desimal', 'persen'] }],
      awal: { a: '3', b: '8', ke: 'desimal' },
      buat: (v) => {
        const [a, b] = ['a', 'b'].map((k) => angka(v, k));
        if ([a, b].some(Number.isNaN)) return 'Isi pembilang dan penyebutnya dulu.';
        if (b < 1) return 'Penyebut tidak boleh 0.';
        if (a < 1) return 'Pembilangnya minimal 1, ya.';
        if (a / b > 1000) return 'Angkanya terlalu besar. Coba pecahan yang nilainya di bawah 1000.';
        const { a: A, b: B } = sederhanakan({ a, b });
        if (B === 1) return `${P(a, b)} = ${A}, bilangan bulat. Coba pecahan yang tidak habis dibagi, misalnya 3/8.`;
        const k = angkaBelakang(B, 12);
        if (k === null) return `${P(a, b)} desimalnya berulang terus (seperti 1/3 = 0,333…). Pilih penyebut yang faktornya hanya 2 dan 5, misalnya 4, 8, 20, atau 25.`;
        if (k > 4) return `Desimal ${P(a, b)} terlalu panjang (${k} angka di belakang koma). Coba penyebut yang lebih kecil, misalnya 8, 20, atau 40.`;
        return soalUbah(v.ke === 'persen' ? 'p-%' : 'p-d', a, b);
      },
    },
  },
  {
    id: 'banding',
    nama: 'Bandingkan desimal',
    penjelasan: [
      'Bandingkan dari kiri: bagian utuh dulu, lalu persepuluhan, perseratusan, dan seterusnya. Begitu ada yang berbeda, itulah jawabannya.',
      'Contoh: 0,5 dan 0,45. Persepuluhannya 5 dan 4, jadi 0,5 > 0,45, walaupun 0,45 angkanya lebih banyak.',
    ],
    trik: [
      'Tambahkan nol di belakang supaya panjangnya sama: 0,5 = 0,50, jadi 0,50 dan 0,45 tinggal dibandingkan seperti 50 dan 45.',
      'Angka yang lebih panjang bukan berarti lebih besar: 0,125 < 0,2.',
      'Nol di ujung kanan tidak mengubah nilai: 0,30 = 0,3. Tapi nol tepat setelah koma mengubah nilai: 0,05 < 0,5.',
    ],
    acak: acakBanding,
    isian: {
      bagian: [...bagianDes('u1', 'd1'), { jenis: 'teks', teks: '?' }, ...bagianDes('u2', 'd2')],
      awal: { u1: '0', d1: '5', u2: '0', d2: '45' },
      buat: (v) => {
        const x = bacaIsianDes(v, 'u1', 'd1'), y = bacaIsianDes(v, 'u2', 'd2');
        if (!x || !y) return 'Isi kedua bilangannya dulu. Kotak utuh boleh 0.';
        if (x.k > 5 || y.k > 5) return 'Cukup sampai 5 angka di belakang koma, ya.';
        if (x.k === 0 && y.k === 0) return 'Isi angka di belakang koma untuk salah satu bilangan, ya. Ini latihan desimal.';
        return soalBanding(x, y);
      },
    },
  },
  {
    id: 'tambah-kurang',
    nama: 'Tambah & kurang desimal',
    penjelasan: [
      'Tulis bersusun dengan koma lurus ke bawah, isi tempat kosong dengan 0, lalu hitung seperti biasa.',
      'Contoh: 4,2 − 1,35 → 4,20 − 1,35 = 2,85.',
    ],
    trik: [
      'Yang diluruskan komanya, bukan angka paling kanan.',
      'Bulatkan dulu lalu koreksi: 2,98 + 1,45 = 3 + 1,45 − 0,02 = 4,43.',
      'Cari pasangan yang pas jadi bilangan bulat: 0,25 + 0,75 = 1 dan 0,6 + 0,4 = 1.',
      'Cek hasil pengurangan dengan penjumlahan: 2,85 + 1,35 = 4,2.',
    ],
    acak: acakTambahKurang,
    isian: {
      bagian: [...bagianDes('u1', 'd1'), { jenis: 'tanda', id: 'o', pilihan: ['+', '−'] }, ...bagianDes('u2', 'd2')],
      awal: { u1: '4', d1: '2', o: '−', u2: '1', d2: '35' },
      buat: (v) => {
        const x = bacaIsianDes(v, 'u1', 'd1'), y = bacaIsianDes(v, 'u2', 'd2');
        const o = DARI_TANDA[v.o] === '−' ? '−' : '+';
        if (!x || !y) return 'Isi kedua bilangannya dulu. Kotak utuh boleh 0.';
        if (x.k > 4 || y.k > 4) return 'Cukup sampai 4 angka di belakang koma, ya.';
        if (x.k === 0 && y.k === 0) return 'Isi angka di belakang koma untuk salah satu bilangan, ya. Ini latihan desimal.';
        if (o === '−' && nilai(x) < nilai(y)) return 'Hasilnya akan negatif. Tukar urutan kedua bilangan, ya.';
        return soalTambahKurang(x, o, y);
      },
    },
  },
  {
    id: 'kali-bagi',
    nama: 'Kali & bagi desimal',
    penjelasan: [
      'Kali: abaikan koma, kalikan, lalu pasang koma sebanyak jumlah angka di belakang koma kedua bilangan. Contoh: 0,3 × 0,2 → 3 × 2 = 6 → 0,06.',
      'Bagi: geser koma pembagi dan yang dibagi sama banyak sampai pembaginya bulat. Contoh: 1,2 ÷ 0,04 = 120 ÷ 4 = 30.',
    ],
    trik: [
      '× 0,5 sama dengan ÷ 2, dan × 0,25 sama dengan ÷ 4. Sebaliknya ÷ 0,5 sama dengan × 2.',
      'Kali dengan bilangan kurang dari 1 membuat hasilnya mengecil; bagi dengan bilangan kurang dari 1 membuat hasilnya membesar.',
      '× 10, × 100, × 1000: geser koma 1, 2, 3 langkah ke kanan. ÷ 10, ÷ 100, ÷ 1000: geser ke kiri.',
      'Taksir dulu untuk cek letak koma: 3,25 × 4 kira-kira 3 × 4 = 12, jadi 13 masuk akal, bukan 1,3 atau 130.',
    ],
    acak: (r) => (r() < 0.5 ? acakKali(r) : acakBagi(r)),
    isian: {
      bagian: [...bagianDes('u1', 'd1'), { jenis: 'tanda', id: 'o', pilihan: ['×', '÷'] }, ...bagianDes('u2', 'd2')],
      awal: { u1: '1', d1: '2', o: '÷', u2: '0', d2: '04' },
      buat: (v) => {
        const x = bacaIsianDes(v, 'u1', 'd1'), y = bacaIsianDes(v, 'u2', 'd2');
        const bagi = DARI_TANDA[v.o] === '÷';
        if (!x || !y) return 'Isi kedua bilangannya dulu. Kotak utuh boleh 0.';
        if (x.k > 3 || y.k > 3) return 'Cukup sampai 3 angka di belakang koma, ya.';
        if (x.k === 0 && y.k === 0) return 'Isi angka di belakang koma untuk salah satu bilangan, ya. Ini latihan desimal.';
        if (bagi && y.n === 0) return 'Tidak bisa dibagi 0. Pembaginya jangan 0, ya.';
        if (!Number.isSafeInteger(x.n * y.n * 10 ** 6)) return 'Angkanya terlalu besar. Coba bilangan yang lebih kecil.';
        if (bagi) {
          const q = keDes(x.n * 10 ** y.k, y.n * 10 ** x.k, 4);
          if (!q) return 'Hasil baginya tidak berhenti atau terlalu panjang (seperti 1 ÷ 3 = 0,333…). Coba angka lain, misalnya 1,2 ÷ 0,04.';
          return soalBagi(x, y);
        }
        return soalKali(x, y);
      },
    },
  },
  {
    id: 'persen-dari',
    nama: 'Persen dari bilangan',
    penjelasan: [
      '"p% dari n" artinya p/100 × n. Cara paling umum: cari 1% dulu (bagi 100), lalu kali p.',
      'Contoh: 15% dari 240 → 1% = 2,4 → 15 × 2,4 = 36. Atau: 10% = 24, 5% = 12, jadi 15% = 36.',
    ],
    trik: [
      '10% = geser koma 1 langkah ke kiri: 10% dari 350 = 35.',
      '5% = setengah dari 10%: 5% dari 350 = 35 ÷ 2 = 17,5.',
      '50% = bagi 2, 25% = bagi 4, 12,5% = 1/8 = bagi 8: 12,5% dari 64 = 8.',
      'a% dari b = b% dari a: 16% dari 25 = 25% dari 16 = 16 ÷ 4 = 4.',
    ],
    acak: acakPersenDari,
    isian: {
      bagian: [{ jenis: 'angka', id: 'p', label: 'persen' }, { jenis: 'teks', teks: '% dari' }, { jenis: 'angka', id: 'n', label: 'bilangan' }],
      awal: { p: '15', n: '240' },
      buat: (v) => {
        const [p, n] = ['p', 'n'].map((k) => angka(v, k));
        if ([p, n].some(Number.isNaN)) return 'Isi persen dan bilangannya dulu.';
        if (p < 1) return 'Persennya minimal 1%.';
        if (p > 1000) return 'Persennya terlalu besar. Coba sampai 1000% saja.';
        if (n < 1) return 'Bilangannya minimal 1.';
        return soalPersenDari(p, n);
      },
    },
  },
  {
    id: 'diskon',
    nama: 'Diskon & harga akhir',
    penjelasan: [
      'Diskon p% artinya harga dipotong p% dari harga awal. Yang dibayar = harga − potongan, atau langsung (100 − p)% dari harga.',
      'Contoh: tas Rp200.000 diskon 30% → potongan Rp60.000 → bayar Rp140.000 (70% dari Rp200.000).',
    ],
    trik: [
      'Diskon p% berarti kamu membayar (100 − p)%: diskon 30% → bayar 70%.',
      'Hitung 10% dulu (geser koma), lalu kalikan: diskon 30% dari Rp80.000 = 3 × Rp8.000 = Rp24.000.',
      'Diskon 25% = potong 1/4 harga; diskon 50% = bayar separuhnya.',
    ],
    acak: acakDiskon,
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Harga Rp' }, { jenis: 'angka', id: 'h', label: 'ribu rupiah' }, { jenis: 'teks', teks: '.000, diskon' }, { jenis: 'angka', id: 'p', label: 'persen' }, { jenis: 'teks', teks: '%' }],
      awal: { h: '200', p: '30' },
      buat: (v) => {
        const [h, p] = ['h', 'p'].map((k) => angka(v, k));
        if ([h, p].some(Number.isNaN)) return 'Isi harga dan besar diskonnya dulu.';
        if (h < 1) return 'Harganya minimal Rp1.000.';
        if (p < 1) return 'Diskonnya minimal 1%.';
        if (p === 100) return 'Diskon 100% berarti gratis, jadi tidak ada yang perlu dihitung. Coba di bawah 100%.';
        if (p > 100) return 'Diskon tidak bisa lebih dari 100%, nanti tokonya malah membayarmu.';
        return soalDiskon(h * 1000, p, 'bayar', 'barang');
      },
    },
  },
  {
    id: 'naik-turun',
    nama: 'Kenaikan & penurunan persen',
    penjelasan: [
      'Persen perubahan = selisih ÷ nilai AWAL × 100%. Contoh: dari 80 menjadi 100 → selisih 20 → 20 ÷ 80 = 0,25 = naik 25%.',
      'Naik p% berarti dikali (100 + p)%; turun p% berarti dikali (100 − p)%.',
    ],
    trik: [
      'Naik 20% = × 1,2. Turun 20% = × 0,8.',
      'Selalu bagi dengan nilai AWAL, bukan nilai akhir.',
      'Naik 20% lalu turun 20% tidak kembali ke semula: 1,2 × 0,8 = 0,96, jadi hasilnya turun 4%.',
    ],
    acak: acakNaikTurun,
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'nilai awal' }, { jenis: 'teks', teks: 'menjadi' }, { jenis: 'angka', id: 'b', label: 'nilai akhir' }],
      awal: { a: '80', b: '100' },
      buat: (v) => {
        const [a, b] = ['a', 'b'].map((k) => angka(v, k));
        if ([a, b].some(Number.isNaN)) return 'Isi nilai awal dan nilai akhirnya dulu.';
        if (a < 1) return 'Nilai awal tidak boleh 0, karena persen perubahan dihitung dari nilai awal.';
        if (a === b) return 'Nilainya sama, jadi tidak ada perubahan (0%). Coba angka yang berbeda.';
        if ((Math.abs(b - a) * 10000) % a !== 0) return `Persennya tidak berhenti atau terlalu panjang. Coba angka lain, misalnya awal 80 dan akhir 100.`;
        return soalPersenUbah(a, b, { nama: 'nilainya', uang: false });
      },
    },
  },
  {
    id: 'asal',
    nama: 'Mencari bilangan asal',
    penjelasan: [
      'Kalau yang diketahui bagiannya, cari dulu 1%, lalu kali 100. Contoh: 20% dari suatu bilangan = 30 → 1% = 1,5 → 100% = 150.',
      'Harga setelah diskon 20% = 80% dari harga awal. Jadi harga awal = harga sekarang ÷ 80 × 100.',
    ],
    trik: [
      'Lewat pecahan: 25% = 1/4, jadi bilangan asal = bagian × 4.',
      'Setelah diskon p%, bagi dengan (100 − p)%, jangan menambah p% dari harga baru.',
      'Bilangan asal lebih besar dari bagiannya bila persennya kurang dari 100%.',
      'Cek jawabanmu dengan hitung maju dari bilangan asal.',
    ],
    acak: acakAsal,
    isian: {
      bagian: [{ jenis: 'angka', id: 'p', label: 'persen' }, { jenis: 'teks', teks: '% dari suatu bilangan adalah' }, { jenis: 'angka', id: 'b', label: 'bagian' }],
      awal: { p: '20', b: '30' },
      buat: (v) => {
        const [p, b] = ['p', 'b'].map((k) => angka(v, k));
        if ([p, b].some(Number.isNaN)) return 'Isi persen dan bagiannya dulu.';
        if (p < 1) return 'Persennya minimal 1%. Kalau 0%, bilangan asalnya tidak bisa dicari.';
        if (p > 1000) return 'Persennya terlalu besar. Coba sampai 1000% saja.';
        if (b < 1) return 'Bagiannya minimal 1.';
        if ((b * 10000) % p !== 0) return `Bilangan asalnya tidak berhenti atau terlalu panjang. Coba persen 10, 20, 25, atau 50.`;
        return soalAsal(p, b);
      },
    },
  },
];

export const ARENA_DESIMAL_PERSEN: BabArena = {
  id: 'desimal-persen',
  judul: 'Arena desimal & persen',
  ajakan: 'Pilih jenis soal, ambil soal acak sepuasnya, atau tulis soalmu sendiri. Jawaban desimal boleh memakai koma atau titik, dan setiap jawaban diberi beberapa cara penyelesaiannya.',
  warna: 'var(--bab-desimal-persen)',
  mode: MODE_DESIMAL_PERSEN,
};
