/**
 * Fungsi murni untuk bab "Faktor & kelipatan" dan "Akar" (komponen visual + pembangkit soal).
 * Diuji di faktor-akar.test.ts.
 */
import { faktorisasiPrima } from './matematika.ts';

const PANGKAT = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** 3 → "³", 12 → "¹²". */
export function angkaPangkat(n: number): string {
  return String(n)
    .split('')
    .map((d) => PANGKAT[Number(d)])
    .join('');
}

/** Kelompokkan faktor prima: 72 → [[2,3],[3,2]]. */
export function kelompokPangkat(n: number): [number, number][] {
  const hasil: [number, number][] = [];
  for (const p of faktorisasiPrima(n)) {
    const akhir = hasil[hasil.length - 1];
    if (akhir && akhir[0] === p) akhir[1]++;
    else hasil.push([p, 1]);
  }
  return hasil;
}

/** Tulis daftar faktor prima dalam bentuk pangkat: [2,2,2,3,3] → "2³ × 3²". */
export function tulisPangkat(faktor: number[]): string {
  const urut = [...faktor].sort((a, b) => a - b);
  const kelompok: [number, number][] = [];
  for (const p of urut) {
    const akhir = kelompok[kelompok.length - 1];
    if (akhir && akhir[0] === p) akhir[1]++;
    else kelompok.push([p, 1]);
  }
  return kelompok.map(([p, e]) => (e === 1 ? String(p) : `${p}${angkaPangkat(e)}`)).join(' × ');
}

/** Pasangan faktor (a ≤ b, a × b = n): 12 → [[1,12],[2,6],[3,4]]. */
export function pasanganFaktor(n: number): [number, number][] {
  const hasil: [number, number][] = [];
  for (let i = 1; i * i <= n; i++) if (n % i === 0) hasil.push([i, n / i]);
  return hasil;
}

/** Faktor persekutuan a dan b, terurut. */
export function faktorBersama(a: number, b: number): number[] {
  const hasil: number[] = [];
  for (let i = 1; i <= Math.min(a, b); i++) if (a % i === 0 && b % i === 0) hasil.push(i);
  return hasil;
}

export interface Potongan {
  x: number;
  y: number;
  sisi: number;
}

/**
 * Algoritma Euclid sebagai potongan persegi: dari persegi panjang lebar × tinggi,
 * potong persegi terbesar berulang sampai habis. Persegi terakhir bersisi FPB.
 */
export function potongEuclid(lebar: number, tinggi: number): Potongan[] {
  const hasil: Potongan[] = [];
  let x = 0;
  let y = 0;
  let w = lebar;
  let h = tinggi;
  while (w > 0 && h > 0) {
    if (w >= h) {
      hasil.push({ x, y, sisi: h });
      x += h;
      w -= h;
    } else {
      hasil.push({ x, y, sisi: w });
      y += w;
      h -= w;
    }
  }
  return hasil;
}

export type KeadaanSaringan = 'satu' | 'prima' | 'coret' | 'belum';

/**
 * Saringan Eratosthenes 1..batas setelah `langkah` putaran.
 * Putaran ke-i mencoret kelipatan prima ke-i (2, 3, 5, 7, …) selain dirinya.
 * Setelah semua prima ≤ √batas dipakai, sisa yang belum dicoret = prima.
 */
export function saringan(batas: number, langkah: number): { keadaan: KeadaanSaringan[]; dicoretOleh: number[]; pemakai: number[] } {
  const keadaan: KeadaanSaringan[] = Array(batas + 1).fill('belum');
  const dicoretOleh: number[] = Array(batas + 1).fill(0);
  keadaan[0] = 'coret';
  if (batas >= 1) keadaan[1] = 'satu';
  const pemakai: number[] = [];
  for (let p = 2; p * p <= batas; p++) if (faktorisasiPrima(p).length === 1) pemakai.push(p);
  const dipakai = pemakai.slice(0, langkah);
  for (const p of dipakai) {
    keadaan[p] = 'prima';
    for (let k = 2 * p; k <= batas; k += p) {
      if (keadaan[k] === 'belum') {
        keadaan[k] = 'coret';
        dicoretOleh[k] = p;
      }
    }
  }
  if (langkah > pemakai.length) for (let i = 2; i <= batas; i++) if (keadaan[i] === 'belum') keadaan[i] = 'prima';
  return { keadaan, dicoretOleh, pemakai };
}

/** Bilangan kuadrat sempurna? */
export function kuadratSempurna(n: number): boolean {
  if (n < 0 || !Number.isInteger(n)) return false;
  const r = Math.round(Math.sqrt(n));
  return r * r === n;
}

/** Semua faktor kuadrat > 1 dari n: 72 → [4, 9, 36]. */
export function faktorKuadrat(n: number): number[] {
  const hasil: number[] = [];
  for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) hasil.push(k * k);
  return hasil;
}

/**
 * Baca jawaban bentuk akar: "6√2", "6 √2", "6v2", "6 akar 2", "6*√2", "√2", "6".
 * null bila tidak terbaca.
 */
export function bacaAkar(teks: string): { luar: number; dalam: number } | null {
  const t = teks.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!t) return null;
  let m = t.match(/^(\d+)?\s*[*×x·]?\s*(?:√|v|akar|sqrt)\s*\(?\s*(\d+)\s*\)?$/);
  if (m) return { luar: m[1] ? Number(m[1]) : 1, dalam: Number(m[2]) };
  m = t.match(/^(\d+)$/);
  if (m) return { luar: Number(m[1]), dalam: 1 };
  return null;
}
