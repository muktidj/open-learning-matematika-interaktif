/** Fungsi murni khusus bab Pecahan (dipakai komponen viz pecahan dan pembangkit soal). Diuji di pecahan.test.ts. */
import { formatDesimal, fpb, kpk, type Pecahan } from './matematika.ts';

export type Operasi = '+' | '−' | '×' | '÷';

/** Teks pecahan "a/b"; bila b = 1 cukup "a". */
export function teksPecahan(a: number, b: number): string {
  return b === 1 ? String(a) : `${a}/${b}`;
}

/** Pecahan tidak murni → {bulat, sisa, b}. Mis. 7/3 → 2 sisa 1 (2 1/3). */
export function keCampuran(a: number, b: number): { bulat: number; sisa: number; b: number } {
  return { bulat: Math.floor(a / b), sisa: a % b, b };
}

/** Pecahan campuran → pecahan biasa. 2 1/3 → 7/3. */
export function dariCampuran(bulat: number, a: number, b: number): Pecahan {
  return { a: bulat * b + a, b };
}

/** Teks campuran: 7/3 → "2 1/3", 6/3 → "2", 2/3 → "2/3". */
export function teksCampuran(a: number, b: number): string {
  const { bulat, sisa } = keCampuran(a, b);
  if (bulat === 0) return teksPecahan(a, b);
  if (sisa === 0) return String(bulat);
  return `${bulat} ${sisa}/${b}`;
}

/** Nama jenis pecahan untuk ditampilkan. */
export function jenisPecahan(a: number, b: number): string {
  if (a === 0) return 'nol (tidak ada bagian yang diambil)';
  if (a === b) return 'sama dengan 1 utuh';
  if (a % b === 0) return `bilangan bulat (${a / b} utuh)`;
  if (a < b) return 'pecahan biasa (kurang dari 1)';
  return 'pecahan tidak murni (lebih dari 1)';
}

/** Desimal dari pecahan selalu berhenti bila penyebut (bentuk sederhana) hanya punya faktor prima 2 dan 5. */
export function desimalBerhenti(a: number, b: number): boolean {
  let n = b / fpb(a, b);
  while (n % 2 === 0) n /= 2;
  while (n % 5 === 0) n /= 5;
  return n === 1;
}

/** Desimal gaya Indonesia (maks. 4 angka di belakang koma), dengan "≈" bila dibulatkan. */
export function teksDesimal(a: number, b: number): string {
  return ((a * 10000) % b === 0 ? '' : '≈ ') + formatDesimal(a / b, 4);
}

/** Persen gaya Indonesia, dengan "≈" bila tidak tepat. */
export function teksPersen(a: number, b: number): string {
  const tepat = (a * 1000) % b === 0; // tepat sampai satu angka di belakang koma
  return (tepat ? '' : '≈ ') + formatDesimal((a / b) * 100, 1) + '%';
}

/** Bandingkan a/b dengan c/d: -1 (lebih kecil), 0 (sama), 1 (lebih besar). */
export function bandingkan(a: number, b: number, c: number, d: number): -1 | 0 | 1 {
  const kiri = a * d;
  const kanan = c * b;
  return kiri < kanan ? -1 : kiri > kanan ? 1 : 0;
}

export const TANDA = { [-1]: '<', 0: '=', 1: '>' } as const;

/** Menyamakan penyebut b dan d. cara 'kpk' memakai KPK, 'silang' memakai b × d. */
export function samakan(b: number, d: number, cara: 'kpk' | 'silang' = 'kpk') {
  const penyebut = cara === 'kpk' ? kpk(b, d) : b * d;
  return { penyebut, kali1: penyebut / b, kali2: penyebut / d };
}

/** Hasil operasi dua pecahan sebelum disederhanakan (mengikuti langkah buku: + dan − memakai KPK). */
export function hitungMentah(op: Operasi, a: number, b: number, c: number, d: number): Pecahan {
  switch (op) {
    case '+':
    case '−': {
      const { penyebut, kali1, kali2 } = samakan(b, d);
      return { a: op === '+' ? a * kali1 + c * kali2 : a * kali1 - c * kali2, b: penyebut };
    }
    case '×':
      return { a: a * c, b: b * d };
    case '÷':
      if (c === 0) throw new Error('tidak bisa membagi dengan 0');
      return { a: a * d, b: b * c };
  }
}

/** Sederhanakan dan laporkan FPB yang dipakai. */
export function sederhanakanDenganFpb(a: number, b: number): { a: number; b: number; fpb: number } {
  const g = fpb(a, b) || 1;
  return { a: a / g, b: b / g, fpb: g };
}

/** Hasil operasi dalam bentuk paling sederhana. */
export function hitung(op: Operasi, a: number, b: number, c: number, d: number): Pecahan {
  const m = hitungMentah(op, a, b, c, d);
  const s = sederhanakanDenganFpb(m.a, m.b);
  return { a: s.a, b: s.b };
}

/** Faktor persekutuan > 1 dari a dan b (untuk tombol "gabung ÷n"). */
export function faktorBersama(a: number, b: number): number[] {
  const g = fpb(a, b);
  const hasil: number[] = [];
  for (let i = 2; i <= g; i++) if (g % i === 0) hasil.push(i);
  return hasil;
}

/** Baca masukan "a/b" murni (tanpa bulat). null bila bentuknya lain. */
export function bacaPecahanBiasa(teks: string): Pecahan | null {
  const m = teks.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!m || Number(m[2]) === 0) return null;
  return { a: Number(m[1]), b: Number(m[2]) };
}

/** Baca masukan pecahan campuran "n a/b" dengan a < b. null bila bentuknya lain. */
export function bacaCampuran(teks: string): { bulat: number; a: number; b: number } | null {
  const m = teks.trim().replace(/\s+/g, ' ').match(/^(\d+) (\d+)\/(\d+)$/);
  if (!m) return null;
  const [bulat, a, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (b === 0 || a >= b || a === 0) return null;
  return { bulat, a, b };
}
