/** Fungsi murni untuk bab "desimal-persen": format Rupiah, bagi panjang (desimal berulang), desimal → pecahan. */
import { bacaBilangan, sederhanakan, type Pecahan } from './matematika.ts';

/** Bulatkan ke `d` angka di belakang koma (menghindari 0,1 + 0,2 = 0,30000000000000004). */
export function bulatkan(x: number, d = 6): number {
  const k = 10 ** d;
  return Math.round(x * k) / k;
}

/** Sisipkan titik ribuan pada bilangan bulat non-negatif: 1250000 → "1.250.000". */
function titikRibuan(bulat: string): string {
  return bulat.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Format angka gaya Indonesia: titik ribuan, koma desimal, tanpa nol berlebih. 1234,5 → "1.234,5". */
export function formatAngka(x: number, maksDigit = 4): string {
  const tanda = x < 0 ? '-' : '';
  const [b, d] = Math.abs(bulatkan(x, maksDigit)).toString().split('.');
  return tanda + titikRibuan(b) + (d ? ',' + d : '');
}

/** Format Rupiah tanpa sen: 80000 → "Rp80.000". Deterministik (tidak bergantung locale mesin). */
export function formatRupiah(x: number): string {
  const n = Math.round(x);
  return (n < 0 ? '-' : '') + 'Rp' + titikRibuan(String(Math.abs(n)));
}

/**
 * Baca jawaban uang. "64000", "64.000", "Rp64.000", "rp 64.000,-", "64 000" → 64000.
 * Titik dianggap pemisah ribuan bila polanya 1–3 angka lalu kelompok 3 angka.
 */
export function bacaRupiah(teks: string): number | null {
  let t = teks.trim().toLowerCase().replace(/^rp\.?/, '').replace(/,-$/, '').replace(/\s+/g, '');
  if (!t) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d+,\d+$/.test(t)) t = t.replace(',', '.');
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  return null;
}

/**
 * Baca jawaban "berapa persen": "25", "25%", "25 %", "33,3" → 25 / 33.3 (dalam satuan persen).
 */
export function bacaPersen(teks: string): number | null {
  const t = teks.trim().replace(/\s*%$/, '');
  if (t.includes('%')) return null;
  return bacaBilangan(t);
}

export interface HasilBagi {
  /** Bagian bulat. */
  bulat: number;
  /** Angka di belakang koma sebelum bagian berulang. */
  depan: string;
  /** Angka yang berulang terus ('' bila pembagian berhenti). */
  ulang: string;
}

/**
 * Bagi panjang (porogapit) a : b untuk bilangan bulat a ≥ 0, b > 0.
 * Mencatat sisa; begitu sisa yang sama muncul lagi, angkanya akan berulang.
 * 1/8 → {0, '125', ''}, 1/3 → {0, '', '3'}, 1/6 → {0, '1', '6'}.
 */
export function bagiPanjang(a: number, b: number): HasilBagi {
  if (b <= 0 || !Number.isInteger(a) || !Number.isInteger(b) || a < 0) throw new Error('a ≥ 0 dan b > 0 bulat');
  const bulat = Math.floor(a / b);
  let sisa = a % b;
  const angka: string[] = [];
  const posisiSisa = new Map<number, number>();
  while (sisa !== 0 && !posisiSisa.has(sisa)) {
    posisiSisa.set(sisa, angka.length);
    sisa *= 10;
    angka.push(String(Math.floor(sisa / b)));
    sisa %= b;
  }
  if (sisa === 0) return { bulat, depan: angka.join(''), ulang: '' };
  const i = posisiSisa.get(sisa)!;
  return { bulat, depan: angka.slice(0, i).join(''), ulang: angka.slice(i).join('') };
}

/** Tulis hasil bagi panjang: "0,125", atau "0,333…" (bagian berulang ditulis beberapa kali). */
export function tulisDesimal(h: HasilBagi, ulangKali = 3): string {
  if (!h.depan && !h.ulang) return String(h.bulat);
  const ekor = h.ulang ? h.ulang.repeat(Math.max(1, Math.ceil(ulangKali / h.ulang.length))) + '…' : '';
  return `${h.bulat},${h.depan}${ekor}`;
}

/** true bila a/b punya desimal yang berhenti (penyebut sederhananya hanya berfaktor 2 dan 5). */
export function desimalBerhenti(a: number, b: number): boolean {
  let { b: q } = sederhanakan({ a, b });
  q = Math.abs(q);
  while (q % 2 === 0) q /= 2;
  while (q % 5 === 0) q /= 5;
  return q === 1;
}

/** Desimal berhenti → pecahan sederhana. "0,375" atau 0.375 → {3, 8}. Maks 9 angka di belakang koma. */
export function desimalKePecahan(x: number | string): Pecahan {
  const teks = typeof x === 'number' ? bulatkan(x, 9).toString() : x.trim().replace(',', '.');
  const m = teks.match(/^(-?)(\d*)(?:\.(\d+))?$/);
  if (!m) throw new Error(`bukan desimal: ${x}`);
  const d = m[3] ?? '';
  const b = 10 ** d.length;
  const a = Number((m[2] || '0') + d) * (m[1] ? -1 : 1);
  return sederhanakan({ a, b });
}

/** Angka-angka di belakang koma sampai `n` tempat: 0,375 → [3, 7, 5]. */
export function angkaDesimal(x: number, n = 3): number[] {
  const bulatPenuh = Math.round(Math.abs(x) * 10 ** n);
  const s = String(bulatPenuh % 10 ** n).padStart(n, '0');
  return [...s].map(Number);
}
