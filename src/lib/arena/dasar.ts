/**
 * Arena latihan bab Dasar: perkalian & pembagian dari nol. Lihat docs/SPEC.md F9 (dan F6 untuk aturan "banyak cara").
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 * Catatan teks: hindari garis miring "a/b" karena akan tampil sebagai pecahan bertumpuk.
 */
import { acakBulat, bacaBilangan, pilihAcak } from '../matematika.ts';
import type { Cara, Soal } from '../soal/jenis.ts';
import { angka, type BabArena, type ModeArena } from './jenis.ts';

/* ------------------------------------------------------------ bantu */

/** Tulis bilangan bulat dengan titik pemisah ribuan: 15000 → "15.000". */
export const F = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const TEMPAT = ['satuan', 'puluhan', 'ratusan', 'ribuan', 'puluh ribuan', 'ratus ribuan'];
const Besar = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Jumlah berantai: 3 kali 4 → "4 → 8 → 12". */
const berantai = (kali: number, isi: number) => Array.from({ length: kali }, (_, i) => F(isi * (i + 1))).join(' → ');
/** "4 + 4 + 4". */
const jumlahUlang = (kali: number, isi: number) => Array(kali).fill(F(isi)).join(' + ');

/** Pecah bilangan menurut nilai tempat, tanpa bagian nol: 3407 → [3000, 400, 7]. */
function nilaiTempat(x: number): number[] {
  const s = String(x);
  return s
    .split('')
    .map((d, i) => Number(d) * 10 ** (s.length - 1 - i))
    .filter((p) => p > 0);
}

/**
 * Baca bilangan bulat dari jawaban siswa. Titik dianggap pemisah ribuan ("15.000"),
 * spasi, "Rp", dan kata satuan di belakang ("24 donat") diabaikan. Koma/titik desimal tetap terbaca.
 */
export function bacaBulat(m: string): number | null {
  let t = m.trim().toLowerCase();
  t = t.replace(/^rp\.?\s*/, '').replace(/,-$/, '');
  t = t.replace(/\s*[a-z][a-z\s-]*$/, '').replace(/\s+/g, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return bacaBilangan(t);
}

const cocokBulat = (n: number) => (m: string) => {
  const x = bacaBulat(m);
  return x !== null && Math.abs(x - n) < 1e-9;
};

/** Baca "7 sisa 3", "7 s 3", "7 r 3", atau "7" (sisa 0). */
export function bacaSisa(m: string): { q: number; r: number } | null {
  const t = m.trim().toLowerCase().replace(/\s+/g, ' ');
  const x = t.match(/^([\d.]+)\s*,?\s*(?:sisa|sis|s|r)\s*\.?\s*([\d.]+)$/);
  const bulat = (v: number | null): v is number => v !== null && Number.isInteger(v);
  if (x) {
    const q = bacaBulat(x[1]), r = bacaBulat(x[2]);
    return bulat(q) && bulat(r) ? { q, r } : null;
  }
  const q = bacaBulat(t);
  return bulat(q) ? { q, r: 0 } : null;
}

/** Ambil 2–3 cara pertama yang ada, tanpa judul kembar. */
function pilihCara(...daftar: (Cara | null)[]): Cara[] {
  const hasil: Cara[] = [];
  for (const c of daftar) if (c && !hasil.some((h) => h.judul === c.judul)) hasil.push(c);
  return hasil.slice(0, 3);
}

/* ------------------------------------------------------------ tabel perkalian */

/** Pecah faktor yang lebih besar supaya mudah (perlu faktor ≥ 3, bukan 10). */
function caraPecahKecil(a: number, b: number, penutup: string): Cara | null {
  const besar = Math.max(a, b), kecil = Math.min(a, b);
  if (kecil < 2 || besar < 3 || besar === 10) return null;
  const x = besar >= 10 ? 10 : besar >= 6 ? 5 : 2;
  const y = besar - x;
  return {
    judul: 'Pecah jadi bagian mudah',
    langkah: [
      `Pecah ${besar} menjadi ${x} + ${y}.`,
      `${kecil} × ${x} = ${kecil * x} dan ${kecil} × ${y} = ${kecil * y}.`,
      `Jumlahkan: ${kecil * x} + ${kecil * y} = ${a * b}.`,
      penutup,
    ],
  };
}

/** Trik khusus bila salah satu faktornya 0, 1, 10, 9, 5, 11, 8, 4, atau 2. */
function caraTrikKecil(a: number, b: number, penutup: string): Cara | null {
  const lain = (t: number) => (a === t ? b : b === t ? a : null);
  let o: number | null;
  if ((o = lain(0)) !== null) return { judul: 'Sifat kali 0', langkah: ['Salah satu bilangannya 0.', 'Bilangan apa pun dikali 0 hasilnya 0 (kelompoknya kosong, atau tidak ada kelompok).', penutup] };
  if ((o = lain(1)) !== null) return { judul: 'Sifat kali 1', langkah: [`Dikali 1, bilangan tidak berubah: ${o} × 1 = 1 × ${o} = ${o}.`, penutup] };
  if ((o = lain(10)) !== null) return { judul: 'Trik ×10: tambah nol', langkah: [`${o} × 10: tulis ${o}, lalu tambahkan satu angka 0 di belakangnya.`, `${o} → ${o * 10}.`, penutup] };
  if ((o = lain(9)) !== null)
    return { judul: 'Trik ×9: kali 10 lalu kurangi', langkah: [`${o} × 9 = ${o} × 10 − ${o} (sembilan kelompok = sepuluh kelompok dikurangi satu kelompok).`, `${o} × 10 = ${o * 10}, lalu ${o * 10} − ${o} = ${o * 9}.`, penutup] };
  if ((o = lain(5)) !== null)
    return { judul: 'Trik ×5: kali 10 lalu bagi 2', langkah: [`${o} × 5 adalah setengah dari ${o} × 10.`, `${o} × 10 = ${o * 10}, lalu ${o * 10} ÷ 2 = ${o * 5}.`, penutup] };
  if ((o = lain(11)) !== null) return { judul: 'Trik ×11: kali 10 lalu tambah', langkah: [`${o} × 11 = ${o} × 10 + ${o}.`, `${o * 10} + ${o} = ${o * 11}.`, penutup] };
  if ((o = lain(8)) !== null) return { judul: 'Trik ×8: gandakan tiga kali', langkah: [`Kali 8 = kali 2, kali 2, lalu kali 2 lagi.`, `${o} → ${o * 2} → ${o * 4} → ${o * 8}.`, penutup] };
  if ((o = lain(4)) !== null) return { judul: 'Trik ×4: gandakan dua kali', langkah: [`Kali 4 = kali 2, lalu kali 2 lagi.`, `${o} → ${o * 2} → ${o * 4}.`, penutup] };
  if ((o = lain(2)) !== null) return { judul: 'Trik ×2: gandakan', langkah: [`Kali 2 artinya menggandakan: ${o} + ${o} = ${o * 2}.`, penutup] };
  return null;
}

export function caraTabel(a: number, b: number): Cara[] {
  const h = a * b;
  const penutup = `Jadi ${a} × ${b} = ${h}.`;
  const ulang: Cara = {
    judul: 'Penjumlahan berulang',
    langkah:
      a === 0
        ? [`0 × ${b} artinya 0 kelompok berisi ${b}.`, 'Tidak ada kelompok, jadi tidak ada yang dijumlahkan.', penutup]
        : b === 0
          ? [`${a} × 0 artinya ${a} kelompok yang masing-masing kosong.`, `0 + 0 + … (sebanyak ${a} kali) tetap 0.`, penutup]
          : [`${a} × ${b} artinya ${a} kelompok, masing-masing berisi ${b}: ${jumlahUlang(a, b)}.`, `Jumlahkan bertahap: ${berantai(a, b)}.`, penutup],
  };
  const balik: Cara | null =
    a !== b && a >= 1 && b >= 1
      ? { judul: 'Balik urutan', langkah: [`Urutan perkalian boleh ditukar: ${a} × ${b} = ${b} × ${a}.`, `${b} kelompok berisi ${a}: ${berantai(b, a)}.`, penutup] }
      : null;
  const tetangga: Cara | null =
    a >= 1 && b >= 2
      ? { judul: 'Dari fakta tetangga', langkah: [`Mulai dari yang lebih mudah diingat: ${a} × ${b - 1} = ${a * (b - 1)}.`, `Tambah satu kelompok lagi: ${a * (b - 1)} + ${a} = ${h}.`, penutup] }
      : null;
  return pilihCara(ulang, caraPecahKecil(a, b, penutup), caraTrikKecil(a, b, penutup), balik, tetangga);
}

function petunjukTabel(a: number, b: number, x: number): string | null {
  const h = a * b;
  if (x === h) return null;
  if ((a === 0 || b === 0) && x === a + b) return 'Bilangan apa pun dikali 0 hasilnya 0, karena tidak ada yang dihitung.';
  if ((a === 1 || b === 1) && x === a + b) return 'Kali 1 tidak menambah apa-apa: bilangannya tetap.';
  if (x === a + b) return `Itu ${a} + ${b}. Perkalian ${a} × ${b} artinya ${a} kelompok yang masing-masing berisi ${b}.`;
  if (b >= 1 && a >= 1 && (x === a * (b - 1) || x === a * (b + 1) || x === (a - 1) * b || x === (a + 1) * b))
    return 'Hampir! Sepertinya meleset satu kelompok. Coba hitung lagi pelan-pelan dari fakta yang kamu ingat, lalu tambah atau kurangi satu kelompok.';
  return null;
}

export function soalTabel(a: number, b: number): Soal {
  const h = a * b;
  return {
    tanya: `${a} × ${b} = ?`,
    jawab: String(h),
    masukan: 'angka',
    cocok: cocokBulat(h),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      return x === null ? null : petunjukTabel(a, b, x);
    },
    penjelasan: `${a} × ${b} artinya ${a} kelompok berisi ${b}, hasilnya ${h}. Cek balik: ${b === 0 ? `${a} × 0 memang 0` : `${h} ÷ ${b} = ${a}`}.`,
    cara: caraTabel(a, b),
  };
}

/* ------------------------------------------------------------ perkalian bersusun */

/** Langkah bersusun: atas (berapa pun) × bawah (1–2 angka). */
function langkahBersusun(a: number, b: number): string[] {
  const h = a * b;
  if (b < 10) {
    const ds = String(a).split('').reverse().map(Number);
    const l = [`Tulis ${F(a)} di atas dan ${b} di bawahnya. Kalikan ${b} dengan setiap angka ${F(a)}, mulai dari satuan.`];
    let s = 0;
    ds.forEach((d, i) => {
      const p = d * b + s;
      const kali = `${Besar(TEMPAT[i])}: ${d} × ${b} = ${d * b}` + (s ? `, tambah simpanan ${s} → ${p}` : '');
      if (i === ds.length - 1) l.push(`${kali}. Ini angka terakhir, tulis semuanya: ${p}.`);
      else l.push(p >= 10 ? `${kali}. Tulis ${p % 10}, simpan ${Math.floor(p / 10)}.` : `${kali}. Tulis ${p}.`);
      s = Math.floor(p / 10);
    });
    l.push(`Baca hasilnya dari kiri: ${F(h)}.`);
    return l;
  }
  const b0 = b % 10, b1 = Math.floor(b / 10);
  return [
    `Pisahkan ${b} menjadi ${b1} puluhan dan ${b0} satuan, lalu kalikan ${F(a)} dengan masing-masing (satu baris per angka).`,
    `Baris 1 (satuan): ${F(a)} × ${b0} = ${F(a * b0)}.`,
    `Baris 2 (puluhan): ${F(a)} × ${b1} = ${F(a * b1)}. Angka ${b1} bernilai ${b1 * 10}, jadi tulis bergeser satu tempat ke kiri (seperti menambah 0): ${F(a * b1 * 10)}.`,
    `Jumlahkan kedua baris: ${F(a * b0)} + ${F(a * b1 * 10)} = ${F(h)}.`,
  ];
}

function caraNilaiTempat(a: number, b: number): Cara {
  const h = a * b, pa = nilaiTempat(a);
  if (b < 10) {
    if (pa.length === 1) {
      const nol = String(a).length - 1, depan = a / 10 ** nol;
      return {
        judul: 'Kali lalu tambah nol',
        langkah: [`${F(a)} = ${depan} × ${F(10 ** nol)}.`, `${depan} × ${b} = ${depan * b}.`, `Tambahkan ${nol} angka 0 di belakangnya: ${F(h)}.`],
      };
    }
    return {
      judul: 'Pecah nilai tempat',
      langkah: [`${F(a)} = ${pa.map(F).join(' + ')}.`, pa.map((p) => `${F(p)} × ${b} = ${F(p * b)}`).join('; ') + '.', `Jumlahkan: ${pa.map((p) => F(p * b)).join(' + ')} = ${F(h)}.`],
    };
  }
  const pb = nilaiTempat(b);
  if (pa.length === 1 && pb.length === 1) {
    const za = String(a).length - 1, zb = String(b).length - 1, da = a / 10 ** za, db = b / 10 ** zb;
    return {
      judul: 'Kali lalu tambah nol',
      langkah: [`Abaikan dulu angka 0 di belakang: ${da} × ${db} = ${da * db}.`, `Ada ${za + zb} angka 0 yang tadi diabaikan. Tambahkan di belakang: ${F(h)}.`],
    };
  }
  const petak = pa.flatMap((p) => pb.map((q) => [p, q] as const));
  return {
    judul: 'Model luas (kisi)',
    langkah: [
      `Pecah menurut nilai tempat: ${F(a)} = ${pa.map(F).join(' + ')} dan ${b} = ${pb.join(' + ')}.`,
      `Bayangkan persegi panjang yang dipotong-potong. Hitung luas setiap petak: ${petak.map(([p, q]) => `${F(p)} × ${q} = ${F(p * q)}`).join('; ')}.`,
      `Jumlahkan semua petak: ${petak.map(([p, q]) => F(p * q)).join(' + ')} = ${F(h)}.`,
    ],
  };
}

/** Cara ketiga: trik sesuai angka, atau bulatkan, atau balik urutan. */
function caraTrikBesar(a: number, b: number): Cara | null {
  const h = a * b;
  if (b === 11) {
    if (a >= 10 && a < 100) {
      const x = Math.floor(a / 10), y = a % 10, s = x + y;
      return {
        judul: 'Trik ×11: sisipkan jumlahnya',
        langkah:
          s < 10
            ? [`Angka ${a} terdiri dari ${x} dan ${y}. Jumlahkan: ${x} + ${y} = ${s}.`, `Sisipkan ${s} di antara ${x} dan ${y}: tulis ${x}, lalu ${s}, lalu ${y} → ${h}.`, `(Alasannya: ${a} × 11 = ${a} × 10 + ${a} = ${a * 10} + ${a} = ${h}.)`]
            : [`Angka ${a} terdiri dari ${x} dan ${y}. Jumlahkan: ${x} + ${y} = ${s}, lebih dari 9.`, `Sisipkan ${s % 10} di tengah, dan angka 1-nya ditambahkan ke ${x} sehingga jadi ${x + 1}: ${F(h)}.`, `(Alasannya: ${a} × 11 = ${a} × 10 + ${a} = ${a * 10} + ${a} = ${F(h)}.)`],
      };
    }
    return { judul: 'Trik ×11: kali 10 lalu tambah', langkah: [`${F(a)} × 11 = ${F(a)} × 10 + ${F(a)}.`, `${F(a * 10)} + ${F(a)} = ${F(h)}.`] };
  }
  if (b === 25)
    return {
      judul: 'Trik ×25: kali 100 lalu bagi 4',
      langkah: [`25 adalah 100 ÷ 4, jadi ${F(a)} × 25 = ${F(a)} × 100 ÷ 4.`, `${F(a)} × 100 = ${F(a * 100)}.`, `Bagi 4 = bagi 2 dua kali: ${F(a * 100)} → ${F(a * 50)} → ${F(h)}.`],
    };
  if (b === 50) return { judul: 'Trik ×50: kali 100 lalu bagi 2', langkah: [`50 adalah 100 ÷ 2, jadi ${F(a)} × 50 = ${F(a)} × 100 ÷ 2.`, `${F(a * 100)} ÷ 2 = ${F(h)}.`] };
  if (b === 5) return { judul: 'Trik ×5: kali 10 lalu bagi 2', langkah: [`${F(a)} × 5 adalah setengah dari ${F(a)} × 10.`, `${F(a)} × 10 = ${F(a * 10)}, lalu ${F(a * 10)} ÷ 2 = ${F(h)}.`] };
  if (b === 9) return { judul: 'Trik ×9: kali 10 lalu kurangi', langkah: [`${F(a)} × 9 = ${F(a)} × 10 − ${F(a)}.`, `${F(a * 10)} − ${F(a)} = ${F(h)}.`] };
  if (b === 99) return { judul: 'Trik ×99: kali 100 lalu kurangi', langkah: [`${F(a)} × 99 = ${F(a)} × 100 − ${F(a)}.`, `${F(a * 100)} − ${F(a)} = ${F(h)}.`] };
  if (a % 10 >= 6) {
    const T = a + (10 - (a % 10)), d = T - a;
    return {
      judul: 'Bulatkan lalu koreksi',
      langkah: [`${F(a)} dekat dengan ${F(T)}: ${F(a)} = ${F(T)} − ${d}.`, `${F(T)} × ${b} = ${F(T * b)} (mudah karena ada nol di belakang).`, `Kurangi kelebihannya, ${d} × ${b} = ${F(d * b)}: ${F(T * b)} − ${F(d * b)} = ${F(h)}.`],
    };
  }
  if (b >= 10 && b % 10 >= 6) {
    const T = b + (10 - (b % 10)), d = T - b;
    return {
      judul: 'Bulatkan lalu koreksi',
      langkah: [`${b} dekat dengan ${T}: ${b} = ${T} − ${d}.`, `${F(a)} × ${T} = ${F(a * T)}.`, `Kurangi kelebihannya, ${F(a)} × ${d} = ${F(a * d)}: ${F(a * T)} − ${F(a * d)} = ${F(h)}.`],
    };
  }
  if (b === 2) return { judul: 'Trik ×2: gandakan', langkah: [`Kali 2 artinya menggandakan: ${F(a)} + ${F(a)} = ${F(h)}.`] };
  if (b < 10 && b % 2 === 0)
    return {
      judul: 'Gandakan dan bagi dua',
      langkah: [`Gandakan satu bilangan dan bagi dua bilangan lainnya, hasilnya tetap: ${F(a)} × ${b} = ${F(a * 2)} × ${b / 2}.`, `${F(a * 2)} × ${b / 2} = ${F(h)}.`],
    };
  if (b < 10)
    return {
      judul: 'Dari kali 10',
      langkah: [`${b} = 10 − ${10 - b}, jadi ${F(a)} × ${b} = ${F(a)} × 10 − ${F(a)} × ${10 - b}.`, `${F(a * 10)} − ${F(a * (10 - b))} = ${F(h)}.`],
    };
  if (a !== b && a <= 99) return { judul: 'Balik urutan, lalu bersusun', langkah: [`Urutan boleh ditukar: ${F(a)} × ${b} = ${b} × ${F(a)}.`, ...langkahBersusun(b, a)] };
  return null;
}

export function caraKali(a: number, b: number): Cara[] {
  return pilihCara({ judul: 'Bersusun', langkah: langkahBersusun(a, b) }, caraNilaiTempat(a, b), caraTrikBesar(a, b));
}

function petunjukKali(a: number, b: number, x: number): string | null {
  const h = a * b;
  if (x === h) return null;
  if (x === a + b) return `Itu ${a} + ${b}. Yang diminta perkalian: ${a} kelompok berisi ${b}.`;
  if (b < 10) {
    const ds = String(a).split('').reverse().map(Number);
    const lupa = ds.reduce((t, d, i) => t + (i === ds.length - 1 ? d * b : (d * b) % 10) * 10 ** i, 0);
    const tempel = Number([...ds].reverse().map((d) => String(d * b)).join(''));
    if (x === lupa) return 'Simpanannya sepertinya lupa ditambahkan. Kalau hasil satu kolom 10 atau lebih, tulis satuannya saja dan tambahkan puluhannya ke kolom berikutnya.';
    if (x === tempel) return 'Hasil tiap kolom ditulis utuh berdampingan. Tulis satuannya saja, puluhannya disimpan untuk kolom berikutnya.';
  } else {
    const b0 = b % 10, b1 = Math.floor(b / 10);
    if (x === a * b0 + a * b1) return 'Baris kedua lupa digeser satu tempat ke kiri. Angka puluhan bernilai puluhan, jadi hasil baris kedua dikali 10.';
    if (a >= 10 && a < 100 && x === Math.floor(a / 10) * b1 * 100 + (a % 10) * b0)
      return 'Kamu baru menghitung puluhan × puluhan dan satuan × satuan. Masih ada puluhan × satuan dan satuan × puluhan yang belum dihitung.';
  }
  if (x === h * 10 || x * 10 === h) return 'Banyak angka nolnya belum pas. Cek lagi pergeseran tempatnya.';
  return null;
}

export function soalKali(a: number, b: number): Soal {
  const h = a * b;
  return {
    tanya: `${F(a)} × ${b} = ?`,
    jawab: F(h),
    masukan: 'angka',
    cocok: cocokBulat(h),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      return x === null ? null : petunjukKali(a, b, x);
    },
    penjelasan: `${F(a)} × ${b} = ${F(h)}. Taksir dulu supaya yakin: hasilnya harus dekat ${F(Math.round(a / 10) * 10)} × ${b >= 10 ? Math.round(b / 10) * 10 : b} = ${F(Math.round(a / 10) * 10 * (b >= 10 ? Math.round(b / 10) * 10 : b))}.`,
    cara: caraKali(a, b),
  };
}

/* ------------------------------------------------------------ pembagian */

function petunjukBagi(n: number, k: number, m: string): string | null {
  const q = Math.floor(n / k), r = n % k;
  const p = bacaSisa(m);
  if (!p) {
    const x = bacaBilangan(m.replace(/\s/g, ''));
    if (x !== null && r && Math.abs(x - n / k) < 1e-6) return 'Nilainya benar kalau ditulis desimal. Di sini tulis hasil bagi bulat dan sisanya, misalnya "7 sisa 3".';
    return null;
  }
  if (p.q === q && p.r === r) return null;
  if (p.q === q && p.r === 0 && r > 0) return `Hasil baginya sudah benar, tapi masih ada yang tersisa. Cek: ${k} × ${F(q)} = ${F(k * q)}, bandingkan dengan ${F(n)}.`;
  if (p.q === q) return `Hasil baginya sudah benar. Cek lagi sisanya: ${F(n)} − ${k} × ${F(q)}.`;
  if (p.r >= k) return `Sisanya ${p.r} masih lebih besar atau sama dengan ${k}, jadi masih bisa dibagi sekali lagi. Sisa harus lebih kecil dari pembagi.`;
  if (p.r === 0 && p.q === n - k) return `Itu ${F(n)} − ${k}. Pembagian bukan mengurangi sekali, tapi mencari berapa kali ${k} masuk ke ${F(n)}.`;
  if (p.q * k + p.r === n) return null;
  const tanpaNol = Number(String(q).replace(/0/g, ''));
  if (tanpaNol !== q && p.q === tanpaNol) return 'Ada langkah yang hasilnya 0 tapi tidak ditulis. Setiap kali menurunkan satu angka, hasil bagi harus mendapat satu angka, walaupun 0.';
  if (Math.abs(p.q - q) === 1) return `Hampir! Cek dengan perkalian: ${k} × ${F(p.q)} = ${F(k * p.q)}. Apakah itu masih muat di ${F(n)} dan sisanya lebih kecil dari ${k}?`;
  return null;
}

/** Bagian bersama soal pembagian (jawaban "q" atau "q sisa r"). */
function dasarBagi(n: number, k: number) {
  const q = Math.floor(n / k), r = n % k;
  return {
    tanya: `${F(n)} ÷ ${k} = ?`,
    jawab: r ? `${F(q)} sisa ${r}` : F(q),
    format: 'Kalau ada sisa, tulis seperti "7 sisa 3".',
    cocok: (m: string) => {
      const p = bacaSisa(m);
      return !!p && p.q === q && p.r === r;
    },
    petunjuk: (m: string) => petunjukBagi(n, k, m),
    penjelasan: `${F(n)} ÷ ${k} = ${r ? `${F(q)} sisa ${r}` : F(q)}, karena ${k} × ${F(q)}${r ? ` + ${r}` : ''} = ${F(n)}${r ? ` dan sisa ${r} lebih kecil dari ${k}` : ''}.`,
  };
}

const kalimatHasil = (n: number, k: number) => {
  const q = Math.floor(n / k), r = n % k;
  return `Jadi ${F(n)} ÷ ${k} = ${F(q)}${r ? ` sisa ${r}` : ''}.`;
};

function caraCekKali(n: number, k: number): Cara {
  const q = Math.floor(n / k), r = n % k, pq = nilaiTempat(q);
  const kali = pq.length > 1 ? `${k} × ${F(q)} = ${pq.map((p) => `${k} × ${F(p)}`).join(' + ')} = ${pq.map((p) => F(k * p)).join(' + ')} = ${F(k * q)}.` : `${k} × ${F(q)} = ${F(k * q)}.`;
  return {
    judul: 'Cek dengan perkalian',
    langkah: [
      `Tebak: hasilnya ${F(q)}${r ? ` sisa ${r}` : ''}. Cek dengan operasi kebalikannya, yaitu perkalian.`,
      kali,
      r ? `${F(k * q)} + sisa ${r} = ${F(n)}, sama dengan yang dibagi, dan ${r} lebih kecil dari ${k}. Cocok!` : `Hasilnya tepat ${F(n)}, sama dengan yang dibagi. Cocok!`,
      kalimatHasil(n, k),
    ],
  };
}

export function caraBagi(n: number, k: number): Cara[] {
  const q = Math.floor(n / k), r = n % k;
  const tabel: Cara = {
    judul: 'Kebalikan perkalian',
    langkah: [
      `${F(n)} ÷ ${k} = ? artinya mencari: ${k} × ? = ${F(n)}${r ? ' (atau kelipatan yang paling dekat di bawahnya)' : ''}.`,
      `Tabel ${k}: ${q > 0 ? `${k} × ${q} = ${k * q}` : `${k} × 0 = 0`}${r ? ` (masih muat), ${k} × ${q + 1} = ${k * (q + 1)} (kebanyakan)` : ' (pas!)'}.`,
      ...(r ? [`Sisa: ${n} − ${k * q} = ${r}, lebih kecil dari ${k}.`] : []),
      kalimatHasil(n, k),
    ],
  };
  const rantai: number[] = [n];
  while (rantai[rantai.length - 1] >= k) rantai.push(rantai[rantai.length - 1] - k);
  const kurang: Cara | null =
    q >= 1 && q <= 12
      ? {
          judul: 'Pengurangan berulang',
          langkah: [
            `Kurangi ${k} terus sampai tidak bisa lagi: ${rantai.join(' → ')}.`,
            `Banyak pengurangan = ${q} kali${r ? `, dan tersisa ${r} (lebih kecil dari ${k})` : ', dan habis tanpa sisa'}.`,
            kalimatHasil(n, k),
          ],
        }
      : null;
  return pilihCara(tabel, kurang, caraCekKali(n, k));
}

export function soalBagi(n: number, k: number): Soal {
  return { ...dasarBagi(n, k), cara: caraBagi(n, k) };
}

/* ------------------------------------------------------------ porogapit */

function langkahPorogapit(n: number, k: number): string[] {
  const ds = String(n).split('').map(Number);
  const l = [`Tulis ${F(n)} di dalam kurung porogapit dan ${k} di luar. Bagi mulai dari angka paling kiri.`];
  let cur = 0, mulai = false;
  ds.forEach((d, i) => {
    cur = cur * 10 + d;
    const akhir = i === ds.length - 1;
    if (!mulai && cur < k && !akhir) {
      l.push(`${i === 0 ? `Mulai dari ${d}` : `Gabungkan dengan ${d}: ${cur}`}. ${cur} lebih kecil dari ${k}, belum bisa dibagi; gabungkan dengan angka berikutnya.`);
      return;
    }
    const qd = Math.floor(cur / k), sisa = cur - qd * k;
    const kepala = mulai ? `Turunkan ${d}, jadi ${cur}` : i === 0 ? `Mulai dari ${cur}` : `Gabungkan dengan ${d}: ${cur}`;
    l.push(qd === 0 ? `${kepala}. ${cur} lebih kecil dari ${k}, jadi tulis 0 di hasil (jangan dilewati).` : `${kepala}. ${cur} ÷ ${k} = ${qd}, karena ${k} × ${qd} = ${k * qd}. Tulis ${qd} di hasil; ${cur} − ${k * qd} = ${sisa}.`);
    mulai = true;
    cur = sisa;
  });
  l.push(kalimatHasil(n, k));
  return l;
}

function caraKelipatanBesar(n: number, k: number): Cara {
  const q = Math.floor(n / k), r = n % k;
  const l = [`Ambil kelipatan ${k} yang besar dan mudah (berakhiran 0), kurangkan, lalu ulangi dengan sisanya.`];
  const bag: number[] = [];
  let sisa = n;
  for (let j = String(n).length - 1; j >= 0; j--) {
    const m = Math.floor(sisa / (k * 10 ** j));
    if (m > 0) {
      const ambil = k * m * 10 ** j;
      l.push(`${F(sisa)} − ${k} × ${F(m * 10 ** j)} = ${F(sisa)} − ${F(ambil)} = ${F(sisa - ambil)}.`);
      bag.push(m * 10 ** j);
      sisa -= ambil;
    }
  }
  l.push(bag.length > 1 ? `Kumpulkan bagiannya: ${bag.map(F).join(' + ')} = ${F(q)}${r ? `, sisanya ${r}` : ', tanpa sisa'}.` : `Sisanya ${r}${r ? '' : ' (habis)'}.`);
  l.push(kalimatHasil(n, k));
  return { judul: 'Kurangi kelipatan besar', langkah: l };
}

export function caraPorogapit(n: number, k: number): Cara[] {
  return pilihCara({ judul: 'Porogapit (bersusun)', langkah: langkahPorogapit(n, k) }, caraKelipatanBesar(n, k), caraCekKali(n, k));
}

export function soalPorogapit(n: number, k: number, jebakan = false): Soal {
  return { ...dasarBagi(n, k), jebakan, cara: caraPorogapit(n, k) };
}

/* ------------------------------------------------------------ sifat perkalian */

const KOTAK = '☐';

interface SoalKotak {
  tanya: string;
  jawab: number;
  cara: Cara[];
  petunjuk: (x: number) => string | null;
  penjelasan: string;
  jebakan?: boolean;
}

function soalSifatDari(s: SoalKotak): Soal {
  return {
    tanya: `${s.tanya}   Berapa isi ${KOTAK}?`,
    jawab: String(s.jawab),
    masukan: 'angka',
    cocok: cocokBulat(s.jawab),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      return x === null || x === s.jawab ? null : s.petunjuk(x);
    },
    penjelasan: s.penjelasan,
    jebakan: s.jebakan,
    cara: s.cara,
  };
}

export function soalKomutatif(a: number, b: number): Soal {
  const h = a * b;
  return soalSifatDari({
    tanya: `${a} × ${b} = ${b} × ${KOTAK}`,
    jawab: a,
    penjelasan: `Perkalian boleh ditukar urutannya (komutatif): ${a} × ${b} = ${b} × ${a} = ${F(h)}.`,
    petunjuk: (x) => (x === b ? `${b} sudah ada di ruas kanan. Kalau urutannya ditukar, bilangan yang pindah ke kanan adalah bilangan satunya.` : x === h ? `${F(h)} itu hasil perkaliannya. Yang ditanya bilangan yang dikali ${b}.` : null),
    cara: [
      { judul: 'Sifat tukar (komutatif)', langkah: [`Urutan perkalian boleh ditukar tanpa mengubah hasil: ${a} × ${b} = ${b} × ${a}.`, `Jadi ${KOTAK} = ${a}.`] },
      { judul: 'Hitung kedua sisi', langkah: [`Ruas kiri: ${a} × ${b} = ${F(h)}.`, `Ruas kanan harus sama: ${b} × ${KOTAK} = ${F(h)}, jadi ${KOTAK} = ${F(h)} ÷ ${b} = ${a}.`] },
      { judul: 'Putar susunan titik', langkah: [`Bayangkan ${a} baris titik, setiap baris ${b} titik.`, `Putar 90°: sekarang ${b} baris, setiap baris ${a} titik. Banyak titiknya tidak berubah.`, `Jadi ${KOTAK} = ${a}.`] },
    ],
  });
}

export function soalDistributif(a: number, T: number, u: number, tambah: boolean): Soal {
  const N = tambah ? T + u : T - u, h = a * N, tanda = tambah ? '+' : '−';
  return soalSifatDari({
    tanya: `${a} × ${N} = ${a} × ${T} ${tanda} ${a} × ${KOTAK}`,
    jawab: u,
    penjelasan: `${N} = ${T} ${tanda} ${u}, jadi ${a} × ${N} = ${a} × ${T} ${tanda} ${a} × ${u} = ${F(a * T)} ${tanda} ${F(a * u)} = ${F(h)}.`,
    petunjuk: (x) =>
      x === a * u ? `${F(a * u)} itu hasil ${a} × ${u}. Yang ditanya bilangan di dalam kotak, yaitu yang dikali ${a}.` : x === N ? `Kalau kotaknya ${N}, ruas kanan jadi terlalu ${tambah ? 'besar' : 'kecil'}. Pikirkan: ${N} = ${T} ${tanda} ${KOTAK}.` : null,
    cara: [
      {
        judul: 'Sifat sebar (distributif)',
        langkah: [`Tulis ${N} sebagai ${T} ${tanda} ${u}.`, `Perkalian "disebar" ke setiap bagian: ${a} × (${T} ${tanda} ${u}) = ${a} × ${T} ${tanda} ${a} × ${u}.`, `Jadi ${KOTAK} = ${u}.`],
      },
      {
        judul: 'Hitung kedua sisi',
        langkah: [
          `Ruas kiri: ${a} × ${N} = ${F(h)}. Bagian kanan yang sudah diketahui: ${a} × ${T} = ${F(a * T)}.`,
          tambah ? `Selisihnya: ${F(h)} − ${F(a * T)} = ${F(a * u)}, jadi ${a} × ${KOTAK} = ${F(a * u)}.` : `Yang dikurangkan: ${F(a * T)} − ${F(h)} = ${F(a * u)}, jadi ${a} × ${KOTAK} = ${F(a * u)}.`,
          `${KOTAK} = ${F(a * u)} ÷ ${a} = ${u}.`,
        ],
      },
      {
        judul: 'Bayangkan susunan titik',
        langkah: tambah
          ? [`Bayangkan ${a} baris, setiap baris ${N} titik.`, `Potong setiap baris menjadi ${T} titik dan ${u} titik. Bagian kiri ${a} × ${T}, bagian kanan ${a} × ${u}.`, `Jadi ${KOTAK} = ${u}.`]
          : [`Bayangkan ${a} baris, setiap baris ${T} titik.`, `Buang ${u} titik dari setiap baris supaya tinggal ${N}: yang dibuang ${a} × ${u}.`, `Jadi ${KOTAK} = ${u}.`],
      },
    ],
  });
}

export function soalAsosiatif(a: number, b: number, c: number): Soal {
  const L = a * b * c;
  return soalSifatDari({
    tanya: `(${a} × ${b}) × ${c} = ${a} × (${b} × ${KOTAK})`,
    jawab: c,
    penjelasan: `Pengelompokan boleh diubah (asosiatif): (${a} × ${b}) × ${c} = ${a} × (${b} × ${c}) = ${L}.`,
    petunjuk: (x) => (x === b * c ? `${b * c} itu isi seluruh kurung (${b} × ${c}). Kotaknya hanya satu bilangan di dalam kurung.` : x === a * b ? `${a * b} itu hasil kurung di ruas kiri. Lihat bilangan yang belum muncul di ruas kanan.` : null),
    cara: [
      {
        judul: 'Sifat kelompok (asosiatif)',
        langkah: [`Pada perkalian, tanda kurung boleh dipindah: yang dikalikan duluan tidak mengubah hasil.`, `Bilangannya tetap ${a}, ${b}, dan ${c}; hanya pengelompokannya yang berubah.`, `Jadi ${KOTAK} = ${c}.`],
      },
      {
        judul: 'Hitung kedua sisi',
        langkah: [`Ruas kiri: (${a} × ${b}) × ${c} = ${a * b} × ${c} = ${L}.`, `Ruas kanan: ${a} × (isi kurung) = ${L}, jadi isi kurung = ${L} ÷ ${a} = ${b * c}.`, `${b} × ${KOTAK} = ${b * c}, jadi ${KOTAK} = ${b * c} ÷ ${b} = ${c}.`],
      },
    ],
  });
}

export function soalKebalikan(k: number, q: number): Soal {
  const n = k * q;
  return soalSifatDari({
    tanya: `${KOTAK} × ${k} = ${n}`,
    jawab: q,
    penjelasan: `Perkalian dan pembagian saling berkebalikan: ${KOTAK} = ${n} ÷ ${k} = ${q}. Cek: ${q} × ${k} = ${n}.`,
    petunjuk: (x) => (x === n - k ? `Itu ${n} − ${k}. Yang dicari bilangan yang kalau dikali ${k} hasilnya ${n}.` : x === n * k ? `Itu ${n} × ${k}. Kebalikan dari kali adalah bagi: ${n} ÷ ${k}.` : null),
    cara: [
      { judul: 'Kebalikan perkalian', langkah: [`Kebalikan dari "dikali ${k}" adalah "dibagi ${k}".`, `${KOTAK} = ${n} ÷ ${k} = ${q}.`] },
      {
        judul: 'Cari di tabel perkalian',
        langkah: [`Sebutkan kelipatan ${k}: ${berantai(Math.min(q + 1, 12), k)}.`, `${q} × ${k} = ${n} tepat. Jadi ${KOTAK} = ${q}.`],
      },
    ],
  });
}

export function soalIdentitas(a: number, nol: boolean): Soal {
  return soalSifatDari({
    tanya: nol ? `${a} × ${KOTAK} = 0` : `${a} × ${KOTAK} = ${a}`,
    jawab: nol ? 0 : 1,
    jebakan: true,
    penjelasan: nol ? `Hanya kali 0 yang membuat hasilnya 0 (karena ${a} bukan 0).` : 'Dikali 1, bilangan tetap sama. Perkalian tidak selalu membuat bilangan lebih besar.',
    petunjuk: (x) =>
      nol
        ? x === 1
          ? `${a} × 1 = ${a}, bukan 0. Dikali 1 bilangannya tetap.`
          : x === a
            ? `${a} × ${a} jauh lebih besar dari 0.`
            : null
        : x === 0
          ? `${a} × 0 = 0, bukan ${a}. Dikali 0 semuanya habis.`
          : x === a
            ? `${a} × ${a} jauh lebih besar dari ${a}. Bilangan apa yang tidak mengubah apa-apa?`
            : null,
    cara: nol
      ? [
          { judul: 'Sifat kali 0', langkah: ['Bilangan apa pun dikali 0 hasilnya 0.', `${a} bukan 0, jadi supaya hasilnya 0, yang dikali haruslah 0.`, `Jadi ${KOTAK} = 0.`] },
          { judul: 'Coba-coba', langkah: [`${a} × 2 = ${2 * a}, ${a} × 1 = ${a}, ${a} × 0 = 0.`, `Hanya 0 yang menghasilkan 0. Jadi ${KOTAK} = 0.`] },
        ]
      : [
          { judul: 'Sifat kali 1', langkah: ['Dikali 1, bilangan tidak berubah (1 kelompok berisi bilangan itu sendiri).', `${a} × 1 = ${a}. Jadi ${KOTAK} = 1.`] },
          { judul: 'Kebalikan perkalian', langkah: [`${KOTAK} = ${a} ÷ ${a}.`, `Bilangan dibagi dirinya sendiri hasilnya 1. Jadi ${KOTAK} = 1.`] },
        ],
  });
}

/* ------------------------------------------------------------ soal cerita */

const WADAH = [
  { wadah: 'kotak', isi: 'donat' },
  { wadah: 'rak', isi: 'buku' },
  { wadah: 'keranjang', isi: 'jeruk' },
  { wadah: 'baris', isi: 'kursi' },
  { wadah: 'plastik', isi: 'kue lumpur' },
  { wadah: 'ikat', isi: 'tusuk sate' },
] as const;
const BARANG = [
  { nama: 'pensil', harga: [1500, 2000, 2500, 3000] },
  { nama: 'buku tulis', harga: [3500, 4000, 4500, 5000, 6000] },
  { nama: 'roti', harga: [2500, 3000, 3500, 5000, 7500] },
  { nama: 'es teh', harga: [3000, 4000, 5000] },
  { nama: 'penghapus', harga: [500, 1000, 1500, 2000] },
] as const;
const KENDARAAN = [
  { nama: 'mobil', muat: [4, 5, 6, 7] },
  { nama: 'perahu', muat: [3, 4, 5, 6] },
  { nama: 'meja', muat: [4, 6, 8] },
] as const;

export function soalCeritaKali(wadah: string, isi: string, k: number, n: number): Soal {
  const h = k * n, jadi = `Jadi, ada ${h} ${isi} semuanya.`;
  const pecah = caraPecahKecil(k, n, jadi);
  return {
    tanya: `Ada ${k} ${wadah}. Setiap ${wadah} berisi ${n} ${isi}. Berapa banyak ${isi} semuanya?`,
    jawab: `${h} ${isi}`,
    format: 'jawab dengan angka saja',
    cocok: cocokBulat(h),
    petunjuk: (m) => (bacaBulat(m) === k + n ? `Itu ${k} + ${n}. Ada ${k} ${wadah} yang masing-masing berisi ${n}, jadi dikali.` : null),
    penjelasan: `${k} kelompok berisi ${n}: ${k} × ${n} = ${h}.`,
    pahami: { diketahui: [`Ada ${k} ${wadah}.`, `Setiap ${wadah} berisi ${n} ${isi}.`], ditanya: `Banyak ${isi} semuanya.` },
    cara: pilihCara(
      { judul: 'Kelompok sama besar', langkah: [`Ada ${k} kelompok (${wadah}), masing-masing berisi ${n}.`, `Kelompok sama besar dihitung dengan perkalian: ${k} × ${n} = ${h}.`, jadi] },
      pecah,
      { judul: 'Penjumlahan berulang', langkah: [`Jumlahkan isi setiap ${wadah}: ${jumlahUlang(k, n)}.`, `Bertahap: ${berantai(k, n)}.`, jadi] },
    ),
  };
}

export function soalCeritaHarga(barang: string, b: number, harga: number): Soal {
  const h = b * harga, jadi = `Jadi, kamu harus membayar Rp${F(h)}.`;
  const ribu = Math.floor(harga / 1000), ratus = harga % 1000;
  const cara1: Cara =
    ribu && ratus
      ? {
          judul: 'Pecah ribuan dan ratusan',
          langkah: [`Rp${F(harga)} = Rp${F(ribu * 1000)} + Rp${ratus}.`, `${b} × ${F(ribu * 1000)} = ${F(b * ribu * 1000)} dan ${b} × ${ratus} = ${F(b * ratus)}.`, `Jumlahkan: ${F(b * ribu * 1000)} + ${F(b * ratus)} = ${F(h)}.`, jadi],
        }
      : ribu
        ? { judul: 'Hitung dalam ribuan', langkah: [`Rp${F(harga)} = ${ribu} ribu.`, `${b} × ${ribu} ribu = ${b * ribu} ribu = Rp${F(h)}.`, jadi] }
        : harga !== 500
          ? { judul: 'Kali langsung', langkah: [`${b} × ${harga} = ${F(h)}.`, jadi] }
          : { judul: 'Kali 1.000 lalu bagi 2', langkah: [`Rp${harga} adalah setengah dari Rp1.000.`, `${b} × 1.000 = ${F(b * 1000)}, lalu ${F(b * 1000)} ÷ 2 = ${F(h)}.`, jadi] };
  const cara2: Cara = {
    judul: 'Hitung dalam ratusan',
    langkah: [`Rp${F(harga)} = ${harga / 100} ratus rupiah.`, `${b} × ${harga / 100} ratus = ${(b * harga) / 100} ratus.`, `${(b * harga) / 100} ratus = ${(b * harga) / 100} × 100 = ${F(h)}.`, jadi],
  };
  return {
    tanya: `Kamu membeli ${b} ${barang}. Harga satu ${barang} Rp${F(harga)}. Berapa rupiah yang harus kamu bayar?`,
    jawab: `Rp${F(h)}`,
    format: 'jawab dengan angka saja, mis. 12000 atau 12.000',
    cocok: cocokBulat(h),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null) return null;
      if (x === b + harga) return `Itu ${b} + ${F(harga)}. Kamu membeli ${b} buah yang masing-masing Rp${F(harga)}, jadi dikali.`;
      if (x * 10 === h || x === h * 10) return 'Banyak angka nolnya belum pas. Coba hitung dalam ribuan dulu.';
      return null;
    },
    penjelasan: `${b} × Rp${F(harga)} = Rp${F(h)}.`,
    pahami: { diketahui: [`Membeli ${b} ${barang}.`, `Harga satu ${barang} Rp${F(harga)}.`], ditanya: 'Uang yang harus dibayar.' },
    cara: pilihCara(cara1, cara2, {
      judul: 'Penjumlahan berulang',
      langkah: [`Tambahkan harga satu per satu: ${jumlahUlang(b, harga)}.`, `Bertahap: ${berantai(b, harga)}.`, jadi],
    }),
  };
}

export function soalCeritaBagi(wadah: string, isi: string, n: number, k: number): Soal {
  const q = n / k, jadi = `Jadi, setiap ${wadah} berisi ${q} ${isi}.`;
  const rantai: number[] = [n];
  while (rantai[rantai.length - 1] >= k) rantai.push(rantai[rantai.length - 1] - k);
  return {
    tanya: `Ada ${n} ${isi} yang dibagi rata ke ${k} ${wadah}. Berapa ${isi} di setiap ${wadah}?`,
    jawab: `${q} ${isi}`,
    format: 'jawab dengan angka saja',
    cocok: cocokBulat(q),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === n - k) return `Itu ${n} − ${k}. Membagi rata artinya mencari berapa kali ${k} masuk ke ${n}.`;
      if (x === n * k) return `Itu ${n} × ${k}. Kalau dibagi rata, isi setiap ${wadah} pasti lebih sedikit dari ${n}.`;
      return null;
    },
    penjelasan: `${n} ÷ ${k} = ${q}, karena ${k} × ${q} = ${n}.`,
    pahami: { diketahui: [`Ada ${n} ${isi}.`, `Dibagi rata ke ${k} ${wadah}.`], ditanya: `Banyak ${isi} di setiap ${wadah}.` },
    cara: [
      { judul: 'Kebalikan perkalian', langkah: [`${n} ÷ ${k} = ? sama dengan mencari: ${k} × ? = ${n}.`, `${k} × ${q} = ${n}, pas!`, jadi] },
      { judul: 'Bagi satu per satu', langkah: [`Setiap putaran, setiap ${wadah} diberi 1 ${isi}, jadi berkurang ${k}.`, `Sisa setelah tiap putaran: ${rantai.join(' → ')}.`, `Habis setelah ${q} putaran.`, jadi] },
      { judul: 'Cek dengan perkalian', langkah: [`Tebak ${q}, lalu cek dengan kebalikannya: ${k} × ${q} = ${n}. Cocok!`, jadi] },
    ],
  };
}

export function soalCeritaNaik(kendaraan: string, n: number, k: number): Soal {
  const q = Math.floor(n / k), r = n % k, butuh = r ? q + 1 : q;
  const jadi = `Jadi, paling sedikit dibutuhkan ${butuh} ${kendaraan}.`;
  const muat = kendaraan === 'meja' ? 'duduk' : 'naik';
  return {
    tanya: `Ada ${n} anak yang akan ${kendaraan === 'meja' ? 'duduk di meja makan' : `naik ${kendaraan}`}. Setiap ${kendaraan} hanya muat ${k} anak. Paling sedikit berapa ${kendaraan} yang dibutuhkan supaya semua anak kebagian tempat?`,
    jawab: `${butuh} ${kendaraan}`,
    format: 'jawab dengan angka saja',
    cocok: cocokBulat(butuh),
    jebakan: r > 0,
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === butuh) return null;
      if (r && x === q) return `Dengan ${q} ${kendaraan}, masih ada ${r} anak yang belum kebagian tempat. Mereka juga butuh ${kendaraan}!`;
      if (r && x === r) return `${r} itu banyak anak yang tersisa. Yang ditanya banyak ${kendaraan}.`;
      return null;
    },
    penjelasan: r ? `${n} ÷ ${k} = ${q} sisa ${r}. Sisa ${r} anak tetap butuh satu ${kendaraan} lagi, jadi ${butuh}.` : `${n} ÷ ${k} = ${q} tanpa sisa, jadi ${q} ${kendaraan} pas.`,
    pahami: { diketahui: [`Ada ${n} anak.`, `Satu ${kendaraan} muat ${k} anak.`], ditanya: `Banyak ${kendaraan} paling sedikit supaya semua anak ${muat}.` },
    cara: [
      {
        judul: 'Bagi lalu lihat sisanya',
        langkah: [
          `${n} ÷ ${k} = ${q}${r ? ` sisa ${r}` : ' tanpa sisa'} (karena ${k} × ${q} = ${k * q}).`,
          r ? `${q} ${kendaraan} terisi penuh, tapi ${r} anak belum kebagian. Mereka butuh 1 ${kendaraan} lagi: ${q} + 1 = ${butuh}.` : `Semua ${kendaraan} terisi penuh, tidak ada yang tersisa.`,
          jadi,
        ],
      },
      {
        judul: 'Hitung daya tampung',
        langkah: [
          r ? `${q} ${kendaraan} menampung ${k} × ${q} = ${k * q} anak, masih kurang dari ${n}.` : `${q - 1} ${kendaraan} menampung ${k} × ${q - 1} = ${k * (q - 1)} anak, masih kurang dari ${n}.`,
          `${butuh} ${kendaraan} menampung ${k} × ${butuh} = ${k * butuh} anak, cukup untuk ${n} anak.`,
          jadi,
        ],
      },
    ],
  };
}

export function soalCeritaBungkus(isi: string, n: number, k: number): Soal {
  const q = Math.floor(n / k), r = n % k;
  const jadi = `Jadi, ada ${q} bungkus penuh dan sisa ${r} ${isi}.`;
  const rantai: number[] = [n];
  while (rantai[rantai.length - 1] >= k) rantai.push(rantai[rantai.length - 1] - k);
  return {
    tanya: `Ada ${n} ${isi}. Setiap bungkus diisi ${k} ${isi}. Berapa bungkus penuh yang bisa dibuat, dan berapa ${isi} yang tersisa?`,
    jawab: `${q} sisa ${r}`,
    format: 'tulis seperti "7 sisa 3" (bungkus penuh, lalu sisanya)',
    cocok: (m) => {
      const p = bacaSisa(m);
      return !!p && p.q === q && p.r === r;
    },
    petunjuk: (m) => {
      const p = bacaSisa(m);
      if (!p) return null;
      if (p.q === q + 1) return `Bungkus ke-${q + 1} tidak penuh, hanya berisi ${r}. Yang dihitung bungkus yang penuh saja.`;
      return petunjukBagi(n, k, m);
    },
    penjelasan: `${n} ÷ ${k} = ${q} sisa ${r}. Cek: ${k} × ${q} + ${r} = ${n}.`,
    pahami: { diketahui: [`Ada ${n} ${isi}.`, `Setiap bungkus berisi ${k} ${isi}.`], ditanya: `Banyak bungkus penuh dan ${isi} yang tersisa.` },
    cara: [
      {
        judul: 'Kelipatan terdekat',
        langkah: [`Cari kelipatan ${k} terbesar yang tidak lebih dari ${n}: ${k} × ${q} = ${k * q} (${k} × ${q + 1} = ${k * (q + 1)} sudah kebanyakan).`, `Sisa: ${n} − ${k * q} = ${r}.`, jadi],
      },
      { judul: 'Pengurangan berulang', langkah: [`Setiap bungkus mengambil ${k}: ${rantai.join(' → ')}.`, `Ada ${q} kali pengambilan, dan ${r} ${isi} tidak cukup untuk satu bungkus lagi.`, jadi] },
      { judul: 'Cek dengan perkalian', langkah: [`Tebak: ${q} bungkus, sisa ${r}.`, `Cek: ${k} × ${q} + ${r} = ${k * q} + ${r} = ${n}, dan ${r} lebih kecil dari ${k}. Cocok!`, jadi] },
    ],
  };
}

/* ------------------------------------------------------------ mode */

/** Pesan galat umum untuk dua angka isian. */
function cekDua(a: number, b: number): string | null {
  if (Number.isNaN(a) || Number.isNaN(b)) return 'Isi kedua angkanya dulu, ya.';
  if (a < 0 || b < 0) return 'Pakai bilangan 0 atau lebih, ya.';
  return null;
}

export const MODE_DASAR: ModeArena[] = [
  {
    id: 'tabel',
    nama: 'Tabel perkalian',
    penjelasan: [
      'Perkalian adalah penjumlahan berulang. 4 × 6 artinya 4 kelompok berisi 6: 6 + 6 + 6 + 6 = 24.',
      'Kalau lupa satu fakta, bangun dari fakta yang kamu ingat. Contoh: 7 × 8 = 7 × 5 + 7 × 3 = 35 + 21 = 56.',
    ],
    trik: [
      'Kali 5 = kali 10 lalu bagi 2. Contoh: 8 × 5 = 80 ÷ 2 = 40.',
      'Kali 9 = kali 10 lalu kurangi satu kelompok: 7 × 9 = 70 − 7 = 63. Cek: angka-angka hasil kali 9 (sampai 9 × 10) selalu berjumlah 9, misalnya 6 + 3 = 9.',
      'Kali 4 = gandakan dua kali, kali 8 = gandakan tiga kali: 6 × 8 → 12 → 24 → 48.',
      'Urutan boleh ditukar: lupa 8 × 3? Hitung 3 × 8. Cek hasilnya dengan pembagian: 48 ÷ 8 harus 6.',
    ],
    acak: (r) => {
      const a = acakBulat(r, 2, 10), b = acakBulat(r, 2, 10);
      return r() < 0.08 ? soalTabel(a, pilihAcak(r, [0, 1, 11, 12])) : soalTabel(a, b);
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'angka pertama' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'b', label: 'angka kedua' }],
      awal: { a: '7', b: '8' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        const galat = cekDua(a, b);
        if (galat) return galat;
        if (a > 12 || b > 12) return 'Di mode ini angkanya 0 sampai 12 saja. Untuk angka yang lebih besar, coba mode "Perkalian bersusun".';
        return soalTabel(a, b);
      },
    },
  },
  {
    id: 'bersusun',
    nama: 'Perkalian bersusun',
    penjelasan: [
      'Kalikan angka bawah dengan setiap angka atas, mulai dari satuan. Kalau hasilnya 10 atau lebih, tulis satuannya dan simpan puluhannya untuk kolom berikutnya.',
      'Contoh: 47 × 6 → 7 × 6 = 42, tulis 2 simpan 4 → 4 × 6 = 24, tambah 4 = 28 → hasilnya 282.',
      'Pengali dua angka: satu baris untuk satuan, satu baris untuk puluhan (bergeser satu tempat ke kiri), lalu jumlahkan. Contoh: 23 × 14 = 92 + 230 = 322.',
    ],
    trik: [
      'Kali 11 untuk bilangan dua angka: sisipkan jumlah kedua angkanya di tengah. 36 × 11 → 3, (3 + 6), 6 → 396. Kalau jumlahnya lebih dari 9, tambahkan 1 ke angka depan: 58 × 11 → 638.',
      'Kali 25 = kali 100 lalu bagi 4: 36 × 25 = 3.600 ÷ 4 = 900.',
      'Bulatkan lalu koreksi: 49 × 6 = 50 × 6 − 6 = 300 − 6 = 294.',
      'Taksir dulu supaya tahu hasilnya kira-kira: 47 × 6 dekat 50 × 6 = 300, jadi 282 masuk akal.',
    ],
    acak: (r) => {
      const jenis = r();
      if (jenis < 0.4) return soalKali(acakBulat(r, 12, 99), acakBulat(r, 3, 9));
      if (jenis < 0.7) return soalKali(acakBulat(r, 12, 99), acakBulat(r, 12, 49));
      if (jenis < 0.85) return soalKali(acakBulat(r, 11, 99), pilihAcak(r, [11, 25, 5, 9]));
      return soalKali(acakBulat(r, 101, 999), acakBulat(r, 3, 9));
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'bilangan atas' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'b', label: 'bilangan bawah' }],
      awal: { a: '47', b: '36' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        const galat = cekDua(a, b);
        if (galat) return galat;
        if (a < 10) return 'Bilangan atasnya minimal 10 (dua angka). Untuk perkalian satu angka, pakai mode "Tabel perkalian".';
        if (b < 2) return 'Bilangan bawahnya minimal 2. Dikali 0 hasilnya 0, dikali 1 hasilnya tetap.';
        if (a > 9999) return 'Bilangan atasnya maksimal 9.999 supaya langkahnya tetap enak dibaca.';
        if (b > 99) return 'Bilangan bawahnya maksimal 99 (dua angka). Caranya sama untuk angka lebih besar: satu baris per angka, lalu jumlahkan.';
        return soalKali(a, b);
      },
    },
  },
  {
    id: 'bagi',
    nama: 'Pembagian dasar',
    penjelasan: [
      'Pembagian adalah kebalikan perkalian: 24 ÷ 6 = 4 karena 6 × 4 = 24.',
      'Kalau tidak pas, ada sisa. Contoh: 26 ÷ 6 = 4 sisa 2, karena 6 × 4 = 24 dan 26 − 24 = 2. Sisa selalu lebih kecil dari pembaginya.',
    ],
    trik: [
      'Cari di tabel perkalian pembaginya: 56 ÷ 7 → 7 × 8 = 56, jadi 8.',
      'Bagi 5 = bagi 10 lalu kali 2: 90 ÷ 5 → 90 ÷ 10 = 9 → 9 × 2 = 18.',
      'Bagi 4 = bagi 2 dua kali: 72 ÷ 4 → 36 → 18.',
      'Selalu cek dengan kebalikannya: pembagi × hasil + sisa harus sama dengan yang dibagi.',
    ],
    acak: (r) => {
      const k = acakBulat(r, 2, 10), q = acakBulat(r, 1, 10);
      const sisa = r() < 0.5 ? 0 : acakBulat(r, 1, k - 1);
      return soalBagi(k * q + sisa, k);
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'n', label: 'yang dibagi' }, { jenis: 'teks', teks: '÷' }, { jenis: 'angka', id: 'k', label: 'pembagi' }],
      awal: { n: '26', k: '6' },
      buat: (v) => {
        const n = angka(v, 'n'), k = angka(v, 'k');
        const galat = cekDua(n, k);
        if (galat) return galat;
        if (k === 0) return 'Tidak bisa membagi dengan 0: tidak ada bilangan yang kalau dikali 0 hasilnya bukan 0. Coba pembagi 1 atau lebih, ya.';
        if (k === 1) return `Dibagi 1 hasilnya tetap ${n}. Coba pembagi 2 sampai 10 supaya lebih seru.`;
        if (k > 10) return 'Di mode ini pembaginya 2 sampai 10. Untuk pembagi yang lebih besar, coba mode "Pembagian bersusun".';
        if (n < k) return `${n} lebih kecil dari ${k}, jadi hasilnya 0 sisa ${n}. Coba bilangan yang dibagi lebih besar dari pembaginya, ya.`;
        if (n > k * 12 + k - 1) return 'Hasilnya lebih dari 12. Untuk soal sebesar ini, coba mode "Pembagian bersusun", ya.';
        return soalBagi(n, k);
      },
    },
  },
  {
    id: 'porogapit',
    nama: 'Pembagian bersusun',
    penjelasan: [
      'Porogapit: bagi dari angka paling kiri, tulis hasilnya di atas, kurangkan, lalu turunkan angka berikutnya. Ulangi sampai semua angka turun.',
      'Contoh: 738 ÷ 6 → 7 ÷ 6 = 1 sisa 1 → turunkan 3 jadi 13 → 13 ÷ 6 = 2 sisa 1 → turunkan 8 jadi 18 → 18 ÷ 6 = 3. Hasilnya 123.',
      'Hati-hati: kalau setelah menurunkan angka hasilnya belum bisa dibagi, tulis 0 di hasil. Contoh: 618 ÷ 6 = 103, bukan 13.',
    ],
    trik: [
      'Taksir dulu: 738 ÷ 6 sedikit di atas 600 ÷ 6 = 100, jadi hasilnya pasti tiga angka.',
      'Kurangi kelipatan besar: 738 − 6 × 100 = 138, 138 − 6 × 20 = 18, 18 − 6 × 3 = 0 → 100 + 20 + 3 = 123.',
      'Habis dibagi 2 kalau angka terakhirnya genap; habis dibagi 3 kalau jumlah angka-angkanya habis dibagi 3 (7 + 3 + 8 = 18).',
      'Cek dengan perkalian: 6 × 123 = 738.',
    ],
    acak: (r) => {
      const k = acakBulat(r, 2, 9);
      const sisa = r() < 0.5 ? 0 : acakBulat(r, 1, k - 1);
      const jenis = r();
      if (jenis < 0.25) {
        // Hasil bagi dengan 0 di tengah: jebakan "angka 0 terlewat".
        const q = acakBulat(r, 1, 9) * 100 + acakBulat(r, 1, 9);
        return soalPorogapit(k * q + sisa, k, true);
      }
      const q = jenis < 0.65 ? acakBulat(r, 11, 99) : acakBulat(r, 111, 999);
      return soalPorogapit(k * q + sisa, k);
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'n', label: 'yang dibagi' }, { jenis: 'teks', teks: '÷' }, { jenis: 'angka', id: 'k', label: 'pembagi' }],
      awal: { n: '738', k: '6' },
      buat: (v) => {
        const n = angka(v, 'n'), k = angka(v, 'k');
        const galat = cekDua(n, k);
        if (galat) return galat;
        if (k === 0) return 'Tidak bisa membagi dengan 0. Coba pembagi 1 atau lebih, ya.';
        if (k > 99) return 'Pembaginya maksimal 99 (dua angka), supaya langkahnya tetap enak dibaca.';
        if (n > 99999) return 'Bilangan yang dibagi maksimal 99.999.';
        if (n < k) return `${n} lebih kecil dari ${k}, jadi hasilnya 0 sisa ${n}. Coba bilangan yang dibagi lebih besar dari pembaginya, ya.`;
        return soalPorogapit(n, k);
      },
    },
  },
  {
    id: 'sifat',
    nama: 'Sifat perkalian',
    penjelasan: [
      'Isi kotak yang kosong memakai sifat perkalian, tanpa harus menghitung semuanya.',
      'Tukar (komutatif): 6 × 8 = 8 × 6. Kelompok (asosiatif): (2 × 5) × 7 = 2 × (5 × 7). Sebar (distributif): 6 × 23 = 6 × 20 + 6 × 3.',
      'Kali 1 tidak mengubah bilangan, kali 0 membuat hasilnya 0. Perkalian dan pembagian saling berkebalikan: ☐ × 7 = 42 artinya ☐ = 42 ÷ 7.',
    ],
    trik: [
      'Distributif membuat perkalian besar jadi mudah: 7 × 98 = 7 × 100 − 7 × 2 = 700 − 14 = 686.',
      'Asosiatif membantu mencari pasangan 10 atau 100: 4 × 17 × 25 = 17 × (4 × 25) = 17 × 100 = 1.700.',
      'Kalau ragu, hitung ruas kiri dulu, lalu cari isi kotak yang membuat ruas kanan sama.',
    ],
    acak: (r) => {
      const jenis = acakBulat(r, 0, 5);
      if (jenis === 0) return soalKomutatif(acakBulat(r, 12, 49), acakBulat(r, 3, 9));
      if (jenis === 1) return soalDistributif(acakBulat(r, 3, 9), acakBulat(r, 1, 9) * 10, acakBulat(r, 1, 9), true);
      if (jenis === 2) return soalDistributif(acakBulat(r, 3, 9), acakBulat(r, 2, 10) * 10, acakBulat(r, 1, 3), false);
      if (jenis === 3) return soalAsosiatif(acakBulat(r, 2, 9), acakBulat(r, 2, 5), acakBulat(r, 2, 5));
      if (jenis === 4) return soalKebalikan(acakBulat(r, 2, 9), acakBulat(r, 2, 12));
      return soalIdentitas(acakBulat(r, 13, 99), r() < 0.5);
    },
  },
  {
    id: 'cerita',
    nama: 'Soal cerita',
    penjelasan: [
      'Baca pelan-pelan, tulis yang diketahui dan yang ditanya. Kelompok sama besar → kali. Dibagi rata atau dikelompokkan → bagi.',
      'Perhatikan sisanya! 23 anak naik mobil yang muat 5 anak: 23 ÷ 5 = 4 sisa 3, jadi butuh 5 mobil (3 anak sisanya juga perlu mobil).',
    ],
    trik: [
      'Kata kunci "setiap", "masing-masing", atau "per" biasanya tanda perkalian atau pembagian.',
      'Hitung uang dalam ribuan atau ratusan: 6 × Rp2.500 = 6 × 25 ratus = 150 ratus = Rp15.000.',
      'Setelah menjawab, cek apakah jawabannya masuk akal: isi setiap kotak pasti lebih sedikit dari jumlah semuanya.',
    ],
    acak: (r) => {
      const jenis = acakBulat(r, 0, 4);
      if (jenis === 0) {
        const { wadah, isi } = pilihAcak(r, WADAH);
        return soalCeritaKali(wadah, isi, acakBulat(r, 3, 12), acakBulat(r, 4, 15));
      }
      if (jenis === 1) {
        const { nama, harga } = pilihAcak(r, BARANG);
        return soalCeritaHarga(nama, acakBulat(r, 2, 9), pilihAcak(r, harga));
      }
      if (jenis === 2) {
        const { wadah, isi } = pilihAcak(r, WADAH);
        const k = acakBulat(r, 2, 9);
        return soalCeritaBagi(wadah, isi, k * acakBulat(r, 3, 12), k);
      }
      if (jenis === 3) {
        const { nama, muat } = pilihAcak(r, KENDARAAN);
        const k = pilihAcak(r, muat);
        return soalCeritaNaik(nama, k * acakBulat(r, 3, 9) + acakBulat(r, 1, k - 1), k);
      }
      const k = acakBulat(r, 3, 9);
      return soalCeritaBungkus(pilihAcak(r, ['permen', 'kelereng', 'kue kering', 'stiker']), k * acakBulat(r, 3, 12) + acakBulat(r, 1, k - 1), k);
    },
  },
];

export const ARENA_DASAR: BabArena = {
  id: 'dasar',
  judul: 'Arena latihan perkalian & pembagian',
  ajakan: 'Mulai dari tabel perkalian sampai porogapit. Ambil soal acak sepuasnya atau tulis soalmu sendiri; setiap jawaban diberi beberapa cara penyelesaiannya.',
  warna: 'var(--bab-dasar)',
  mode: MODE_DASAR,
};
