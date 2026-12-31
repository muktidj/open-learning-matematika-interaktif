/** Fungsi matematika murni yang dipakai komponen visual dan pembangkit soal. Semua diuji di matematika.test.ts. */

export function fpb(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function kpk(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / fpb(a, b);
}

export function adalahPrima(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

/** Faktor prima berurutan, mis. 12 → [2, 2, 3]. */
export function faktorisasiPrima(n: number): number[] {
  const hasil: number[] = [];
  let sisa = Math.abs(Math.trunc(n));
  for (let p = 2; p * p <= sisa; p++) {
    while (sisa % p === 0) {
      hasil.push(p);
      sisa /= p;
    }
  }
  if (sisa > 1) hasil.push(sisa);
  return hasil;
}

/** Semua faktor positif, terurut. */
export function daftarFaktor(n: number): number[] {
  const kecil: number[] = [];
  const besar: number[] = [];
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      kecil.push(i);
      if (i !== n / i) besar.unshift(n / i);
    }
  }
  return [...kecil, ...besar];
}

export interface Pecahan {
  a: number; // pembilang
  b: number; // penyebut
}

export function sederhanakan({ a, b }: Pecahan): Pecahan {
  if (b === 0) throw new Error('penyebut tidak boleh 0');
  const g = fpb(a, b) || 1;
  const tanda = b < 0 ? -1 : 1;
  return { a: (tanda * a) / g, b: (tanda * b) / g };
}

export function samaNilai(x: Pecahan, y: Pecahan): boolean {
  return x.a * y.b === y.a * x.b;
}

/** Ubah teks jawaban seperti "3/4", "1 1/2", "0,75", "75%" menjadi bilangan. null bila tidak terbaca. */
export function bacaBilangan(teks: string): number | null {
  const t = teks.trim().replace(/\s+/g, ' ').replace(',', '.');
  if (!t) return null;
  let m = t.match(/^(-?\d+) (\d+)\/(\d+)$/);
  if (m) {
    const bulat = Number(m[1]);
    const pec = Number(m[2]) / Number(m[3]);
    return bulat < 0 ? bulat - pec : bulat + pec;
  }
  m = t.match(/^(-?\d+)\/(-?\d+)$/);
  if (m) return Number(m[2]) === 0 ? null : Number(m[1]) / Number(m[2]);
  m = t.match(/^(-?\d+(?:\.\d+)?)%$/);
  if (m) return Number(m[1]) / 100;
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  return null;
}

/** Format desimal gaya Indonesia (koma), tanpa nol berlebih. */
export function formatDesimal(x: number, maksDigit = 4): string {
  return Number(x.toFixed(maksDigit)).toString().replace('.', ',');
}

/** Bilangan acak bulat di [min, maks]. `acak` menghasilkan [0,1). */
export function acakBulat(acak: () => number, min: number, maks: number): number {
  return min + Math.floor(acak() * (maks - min + 1));
}

export function pilihAcak<T>(acak: () => number, daftar: readonly T[]): T {
  return daftar[Math.floor(acak() * daftar.length)];
}

/** Bentuk akar sederhana: √n = k√m. */
export function sederhanakanAkar(n: number): { luar: number; dalam: number } {
  let luar = 1;
  let dalam = n;
  for (let i = 2; i * i <= dalam; i++) {
    while (dalam % (i * i) === 0) {
      luar *= i;
      dalam /= i * i;
    }
  }
  return { luar, dalam };
}
