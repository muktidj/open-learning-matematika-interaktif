/**
 * Fungsi murni untuk bab "dasar" dan cara hitung Mesir, luas, Weda, dan trik cepat.
 * Dipakai oleh komponen viz (ArrayTitik, PerkalianLuas, PerkalianMesir, TrikHitung)
 * dan pembangkit soal (src/lib/soal/dasar.ts, src/lib/soal/cara-hitung.ts).
 */

export interface BarisGanda {
  /** Kolom kiri: 1, 2, 4, 8, ... */
  kiri: number;
  /** Kolom kanan: b, 2b, 4b, ... */
  kanan: number;
}

/** Tabel menggandakan: kiri 1, 2, 4, ... selama kiri ≤ batasKiri. */
export function tabelGanda(b: number, batasKiri: number): BarisGanda[] {
  const hasil: BarisGanda[] = [];
  for (let k = 1; k <= Math.max(1, batasKiri); k *= 2) hasil.push({ kiri: k, kanan: k * b });
  return hasil;
}

/** Pecah n menjadi jumlah pangkat dua yang berbeda (dari besar ke kecil), mis. 13 → [8, 4, 1]. */
export function pecahBiner(n: number): number[] {
  const hasil: number[] = [];
  let p = 1;
  while (p * 2 <= n) p *= 2;
  let sisa = n;
  for (; p >= 1; p /= 2) {
    if (p <= sisa) {
      hasil.push(p);
      sisa -= p;
    }
  }
  return hasil;
}

/** Perkalian cara Mesir a × b: tabel, baris yang dicentang, dan hasilnya. */
export function perkalianMesir(a: number, b: number) {
  const baris = tabelGanda(b, a);
  const bagian = pecahBiner(a);
  const dicentang = baris.map((r) => bagian.includes(r.kiri));
  const hasil = baris.reduce((s, r, i) => (dicentang[i] ? s + r.kanan : s), 0);
  return { baris, dicentang, hasil };
}

/**
 * Pembagian cara Mesir n ÷ d: gandakan d selama ≤ n, lalu ambil baris dari yang terbesar
 * selama jumlah kolom kanan tidak melewati n. Hasil bagi = jumlah kolom kiri yang dicentang.
 */
export function pembagianMesir(n: number, d: number) {
  const baris: BarisGanda[] = [];
  for (let k = 1; k * d <= n; k *= 2) baris.push({ kiri: k, kanan: k * d });
  if (!baris.length) baris.push({ kiri: 1, kanan: d });
  const dicentang = baris.map(() => false);
  let terpakai = 0;
  let hasilBagi = 0;
  for (let i = baris.length - 1; i >= 0; i--) {
    if (terpakai + baris[i].kanan <= n) {
      dicentang[i] = true;
      terpakai += baris[i].kanan;
      hasilBagi += baris[i].kiri;
    }
  }
  return { baris, dicentang, hasilBagi, sisa: n - terpakai };
}

/** Pecah bilangan per nilai tempat, tanpa bagian nol: 23 → [20, 3], 105 → [100, 5], 7 → [7]. */
export function pecahNilaiTempat(n: number): number[] {
  const digit = String(Math.abs(Math.trunc(n))).split('').map(Number);
  const hasil = digit.map((d, i) => d * 10 ** (digit.length - 1 - i)).filter((x) => x > 0);
  return hasil.length ? hasil : [0];
}

/** Semua hasil kali parsial cara kotak: baris = bagian b, kolom = bagian a. */
export function perkalianLuas(a: number, b: number) {
  const kolom = pecahNilaiTempat(a);
  const baris = pecahNilaiTempat(b);
  const kotak = baris.map((y) => kolom.map((x) => x * y));
  const hasil = kotak.flat().reduce((s, x) => s + x, 0);
  return { kolom, baris, kotak, hasil };
}

/** Basis (10 atau 100) yang paling dekat dengan kedua bilangan. */
export function basisTerdekat(a: number, b: number): 10 | 100 {
  const jarak = (B: number) => Math.abs(a - B) + Math.abs(b - B);
  return jarak(10) <= jarak(100) ? 10 : 100;
}

/**
 * Metode Nikhilam (Matematika Weda) untuk a × b di dekat basis B:
 * selisih da = a − B, db = b − B; kiri = a + db (= b + da); kanan = da × db;
 * hasil = kiri × B + kanan. Bila 0 ≤ kanan < B, hasil cukup ditulis "kiri|kanan".
 */
export function nikhilam(a: number, b: number, basis: number = basisTerdekat(a, b)) {
  const da = a - basis;
  const db = b - basis;
  const kiri = a + db;
  const kanan = da * db;
  const hasil = kiri * basis + kanan;
  const lebarKanan = String(basis).length - 1;
  const bisaTempel = kanan >= 0 && kanan < basis;
  const kananTeks = bisaTempel ? String(kanan).padStart(lebarKanan, '0') : String(kanan);
  return { basis, da, db, kiri, kanan, hasil, bisaTempel, kananTeks };
}

/** Trik ×11 untuk 10 ≤ n ≤ 99: sisipkan jumlah kedua digit di tengah (dengan menyimpan bila ≥ 10). */
export function kali11(n: number) {
  const puluhan = Math.floor(n / 10);
  const satuan = n % 10;
  const jumlah = puluhan + satuan;
  const simpan = jumlah >= 10 ? 1 : 0;
  const tengah = jumlah % 10;
  const depan = puluhan + simpan;
  const hasil = depan * 100 + tengah * 10 + satuan;
  /** Jawaban salah yang sering muncul bila lupa menyimpan, mis. 78 → 7158. */
  const tanpaSimpan = Number(`${puluhan}${jumlah}${satuan}`);
  return { puluhan, satuan, jumlah, simpan, tengah, depan, hasil, tanpaSimpan };
}

/** Trik jari ×9 untuk 1 ≤ n ≤ 10: lipat jari ke-n; kiri = puluhan, kanan = satuan. */
export function kali9Jari(n: number) {
  const kiri = n - 1;
  const kanan = 10 - n;
  return { kiri, kanan, hasil: kiri * 10 + kanan };
}

/** Trik ×5: kali 10 lalu bagi 2. */
export function kali5(n: number) {
  const kaliSepuluh = n * 10;
  return { kaliSepuluh, hasil: kaliSepuluh / 2 };
}

/** Bagi rata n benda ke k kelompok: isi tiap kelompok dan sisa. k = 0 tidak terdefinisi. */
export function bagiRata(n: number, k: number): { tiap: number; sisa: number } | null {
  if (k <= 0) return null;
  return { tiap: Math.floor(n / k), sisa: n % k };
}

/** Format ribuan gaya Indonesia: 12345 → "12.345". */
export function ribuan(n: number): string {
  const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return n < 0 ? `−${s}` : s;
}
