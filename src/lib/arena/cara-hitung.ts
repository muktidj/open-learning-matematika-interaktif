/**
 * Arena latihan: Arena cara hitung para ahli. Lihat docs/SPEC.md F9 (dan F6 untuk aturan "banyak cara").
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 *
 * Setiap soal perkalian ditunjukkan dengan metode para ahli (Mesir kuno, kisi, tulang Napier,
 * Weda/Nikhilam, trik akhiran 5, trik cepat) dan dibandingkan dengan cara biasa (bersusun, kotak).
 */
import { acakBulat, pilihAcak } from '../matematika.ts';
import { pecahBiner, perkalianLuas, ribuan as R, tabelGanda } from '../dasar-mesir.ts';
import { bacaNapier, buatKisi, digitDari, namaTempat, type DiagonalKisi } from '../kisi-napier.ts';
import { bersusun, kaliSatuDigit, pecahTempat } from '../soal/cara-hitung.ts';
import { cocokTeks, kocok, type Cara, type Soal } from '../soal/jenis.ts';
import { angka, type BabArena, type ModeArena } from './jenis.ts';

/* ------------------------------------------------------------ bantuan */

const Besar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const dua = (n: number) => String(n).padStart(2, '0');

/**
 * Baca jawaban bilangan bulat. Menerima spasi dan titik/koma ribuan ("2.275", "2,275", "2 275").
 * null bila bukan bilangan bulat.
 */
export function bacaBulat(m: string): number | null {
  const t = m.trim().replace(/\s+/g, '');
  if (/^\d+$/.test(t)) return Number(t);
  if (/^\d{1,3}(\.\d{3})+$/.test(t) || /^\d{1,3}(,\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ''));
  return null;
}
const cocokBulat = (target: number) => (m: string) => bacaBulat(m) === target;
const FORMAT = 'Tulis angkanya saja. Titik ribuan boleh dipakai, misalnya 2.275 atau 2275.';

/** Petunjuk dari daftar [nilai salah, pesan]; nilai yang sama dengan jawaban benar diabaikan. */
function petunjukDari(benar: number, daftar: [number, string][]) {
  return (m: string) => {
    const x = bacaBulat(m);
    if (x === null || x === benar) return null;
    return daftar.find(([v]) => v === x)?.[1] ?? null;
  };
}

/** Pesan ramah untuk isian bilangan bulat positif; null bila semua valid. */
function cekIsian(nilai: number[], maks: number[], nama: string[]): string | null {
  if (nilai.some(Number.isNaN)) return `Isi ${nama.join(' dan ')} dulu, ya.`;
  for (let i = 0; i < nilai.length; i++) {
    if (nilai[i] < 1) return `${Besar(nama[i])} minimal 1. Pakai bilangan bulat positif, ya.`;
    if (nilai[i] > maks[i]) return `${Besar(nama[i])} terlalu besar untuk latihan ini. Pakai paling besar ${R(maks[i])}.`;
  }
  return null;
}

/** Satu baris langkah untuk menjumlah satu diagonal (kisi atau Napier). */
function tulisDiagonal(d: DiagonalKisi): string {
  const isi = [...d.angka.map(String), ...(d.simpananMasuk ? [`${d.simpananMasuk} (simpanan)`] : [])];
  const hitung = isi.length > 1 ? `${isi.join(' + ')} = ${d.jumlah}` : `${d.jumlah}`;
  return `${Besar(namaTempat(d.k))}: ${hitung} → tulis ${d.ditulis}${d.simpananKeluar ? `, simpan ${d.simpananKeluar}` : ''}.`;
}

/** Diagonal yang perlu ditulis: buang diagonal teratas yang hasilnya 0 (nol di depan). */
function diagonalDipakai(ds: DiagonalKisi[]): DiagonalKisi[] {
  const d = ds.filter((x) => x.angka.length || x.simpananMasuk);
  while (d.length > 1 && d[d.length - 1].jumlah === 0) d.pop();
  return d;
}

/** Bacaan keliru bila simpanan antar-diagonal dilupakan. */
const tanpaSimpanan = (ds: DiagonalKisi[]) => ds.reduce((t, d) => t + (d.angka.reduce((x, y) => x + y, 0) % 10) * 10 ** d.k, 0);

/** Cara kotak (luas) untuk a × b. */
function caraKotak(a: number, b: number): string[] {
  const { kolom, baris, kotak, hasil } = perkalianLuas(a, b);
  const isi = baris.flatMap((y, i) => kolom.map((x, j) => `${R(x)} × ${R(y)} = ${R(kotak[i][j])}`));
  return [
    `Pecah menurut nilai tempat: ${R(a)} = ${kolom.map(R).join(' + ')} dan ${R(b)} = ${baris.map(R).join(' + ')}.`,
    `Hitung luas setiap kotak: ${isi.join(', ')}.`,
    `Jumlahkan semua kotak: ${kotak.flat().map(R).join(' + ')} = ${R(hasil)}.`,
  ];
}

/** Soal perkalian dengan jawaban bilangan bulat. */
function soalKali(tanya: string, hasil: number, cara: Cara[], penjelasan: string, salah: [number, string][] = [], jebakan = false): Soal {
  return {
    tanya,
    jawab: R(hasil),
    format: FORMAT,
    cocok: cocokBulat(hasil),
    petunjuk: petunjukDari(hasil, salah),
    penjelasan,
    jebakan: jebakan || undefined,
    cara,
  };
}

/* ------------------------------------------------------------ Mesir kuno */

export function soalMesir(a: number, b: number): Soal {
  const tabel = tabelGanda(b, a);
  const bagian = pecahBiner(a);
  const hasil = a * b;
  const semua = tabel.reduce((t, r) => t + r.kanan, 0);
  const langkah = [`Kolom kiri mulai dari 1, kolom kanan mulai dari ${R(b)}. Gandakan keduanya terus selama kolom kiri tidak melewati ${a}: ${tabel.map((r) => `${r.kiri} → ${R(r.kanan)}`).join(', ')}.`];
  if (bagian.length === 1) langkah.push(`${a} ada tepat di kolom kiri, jadi langsung baca kolom kanannya: ${R(hasil)}.`);
  else {
    langkah.push(`Susun ${a} dari baris terbesar yang muat: ${a} = ${bagian.join(' + ')}. Centang baris ${bagian.join(', ')}.`);
    langkah.push(`Jumlahkan kolom kanan yang dicentang: ${bagian.map((k) => R(k * b)).join(' + ')} = ${R(hasil)}.`);
  }
  const salah: [number, string][] = [];
  if (bagian.length < tabel.length) salah.push([semua, `Semua baris ikut dijumlah. Pilih hanya baris yang kolom kirinya berjumlah tepat ${a}: ${bagian.join(' + ')}.`]);
  for (const k of bagian) if (bagian.length > 1) salah.push([hasil - k * b, `Ada baris yang terlewat, yaitu baris ${k} (${R(k * b)}). Cek lagi: ${bagian.join(' + ')} = ${a}.`]);
  for (const r of tabel) if (!bagian.includes(r.kiri)) salah.push([hasil + r.kanan, `Baris ${r.kiri} tidak perlu ikut. Kolom kiri yang dipakai harus berjumlah tepat ${a}.`]);
  return soalKali(
    `Hitung ${a} × ${R(b)} dengan cara Mesir kuno (gandakan).`,
    hasil,
    [
      { judul: 'Cara Mesir (gandakan)', langkah },
      { judul: 'Pecah per nilai tempat', langkah: pecahTempat(a, b) },
      { judul: 'Bersusun biasa', langkah: bersusun(b, a) },
    ],
    `Orang Mesir kuno hanya perlu menggandakan dan menjumlah: ${a} = ${bagian.join(' + ')}, jadi ${a} × ${R(b)} = ${bagian.map((k) => R(k * b)).join(' + ')} = ${R(hasil)}.`,
    salah,
  );
}

/* ------------------------------------------------------------ kisi */

export function soalKisi(a: number, b: number): Soal {
  const k = buatKisi(a, b);
  const hasil = k.hasil;
  const salah: [number, string][] = [[tanpaSimpanan(k.diagonal), 'Simpanannya terlupa. Kalau jumlah satu diagonal 10 atau lebih, tulis satuannya dan tambahkan puluhannya ke diagonal berikutnya (ke kiri).']];
  const db = digitDari(b);
  if (db.length === 2) salah.push([a * db[1] + a * db[0], `Baris puluhan lupa digeser. Angka ${db[0]} di ${R(b)} bernilai ${db[0] * 10}, jadi ${R(a)} × ${db[0]} harus dikali 10 dulu.`]);
  return soalKali(
    `Hitung ${R(a)} × ${R(b)} dengan cara kisi (gelosia).`,
    hasil,
    [
      {
        judul: 'Cara kisi',
        langkah: [
          `Tulis ${R(a)} di atas kisi dan ${R(b)} di kanan. Isi setiap kotak dengan digit atas × digit kanan, ditulis puluhan|satuan: ${k.sel.map((c) => `${c.da} × ${c.db} = ${c.puluhan}|${c.satuan}`).join(', ')}.`,
          'Jumlahkan per diagonal, mulai dari pojok kanan bawah:',
          ...diagonalDipakai(k.diagonal).map(tulisDiagonal),
          `Baca dari kiri atas ke kanan bawah: ${R(hasil)}.`,
        ],
      },
      { judul: 'Bersusun biasa', langkah: bersusun(a, b) },
      { judul: 'Cara kotak (luas)', langkah: caraKotak(a, b) },
    ],
    `Kisi memisahkan perkalian kecil dan penjumlahan: semua kotak diisi dulu, baru diagonal dijumlah dari kanan bawah. Hasilnya ${R(hasil)}.`,
    salah,
  );
}

/* ------------------------------------------------------------ tulang Napier */

export function soalNapier(N: number, r: number): Soal {
  const digit = digitDari(N);
  const baca = bacaNapier(digit, r);
  const kotak = baca.kotak.map(([p, s]) => `${p}|${s}`).join(', ');
  const salah: [number, string][] = [
    [baca.bacaanTempel, 'Angka-angkanya hanya ditempel. Satuan satu kotak dan puluhan kotak di kanannya ada di diagonal yang sama, jadi harus dijumlah dulu.'],
    [tanpaSimpanan(baca.diagonal), 'Simpanannya terlupa. Kalau jumlah satu diagonal 10 atau lebih, puluhannya ditambahkan ke diagonal di kirinya.'],
  ];
  return soalKali(
    `Pakai tulang Napier ${digit.join(', ')} dan baca baris ${r}: ${R(N)} × ${r} = ?`,
    baca.hasil,
    [
      {
        judul: 'Baca tulang Napier',
        langkah: [
          `Jajarkan tulang ${digit.join(', ')}. Baris ${r} berisi ${kotak} (puluhan|satuan).`,
          'Jumlahkan per diagonal, mulai dari kanan:',
          ...diagonalDipakai(baca.diagonal).map(tulisDiagonal),
          `Baca dari kiri: ${R(N)} × ${r} = ${R(baca.hasil)}.`,
        ],
      },
      { judul: 'Bersusun biasa', langkah: kaliSatuDigit(N, r) },
      { judul: 'Pecah per nilai tempat', langkah: pecahTempat(N, r) },
    ],
    `Tulang Napier adalah tabel perkalian yang siap dibaca: baris ${r} berisi ${kotak}. Setelah diagonalnya dijumlah, hasilnya ${R(baca.hasil)}.`,
    salah,
  );
}

/* ------------------------------------------------------------ Nikhilam dekat 100 */

/** a × b dengan a, b sama-sama di bawah 100 atau sama-sama di atas 100 (bukan tepat 100). */
export function soalDekat100(a: number, b: number): Soal {
  const bawah = a < 100;
  const sa = Math.abs(a - 100), sb = Math.abs(b - 100);
  const kiri = bawah ? a - sb : a + sb;
  const kanan = sa * sb;
  const hasil = a * b;
  const simpan = Math.floor(kanan / 100);
  const kata = bawah ? 'kurang' : 'lebih';
  const silang = bawah ? `${a} − ${sb} = ${kiri}. (Bisa juga ${b} − ${sa} = ${b - sa}.)` : `${a} + ${sb} = ${kiri}. (Bisa juga ${b} + ${sa} = ${b + sa}.)`;
  const gabung =
    simpan === 0
      ? [`Bagian kanan: ${sa} × ${sb} = ${kanan}, ditulis dua angka: ${dua(kanan)}.`, `Gabungkan: ${kiri}|${dua(kanan)} = ${R(hasil)}.`]
      : [
          `Bagian kanan: ${sa} × ${sb} = ${kanan}. Ini lebih dari dua angka, jadi tulis ${dua(kanan % 100)} dan simpan ${simpan} ke kiri: ${kiri} + ${simpan} = ${kiri + simpan}.`,
          `Gabungkan: ${kiri + simpan}|${dua(kanan % 100)} = ${R(hasil)}.`,
        ];
  const salah: [number, string][] = [
    [(bawah ? a + sb : a - sb) * 100 + kanan, bawah ? 'Bilangannya di bawah 100, jadi bagian kiri dikurangi selisih silangnya, bukan ditambah.' : 'Bilangannya di atas 100, jadi bagian kiri ditambah selisih silangnya, bukan dikurangi.'],
    [kiri * 100 + sa + sb, 'Bagian kanan adalah selisih × selisih, bukan selisih + selisih.'],
  ];
  if (kanan < 10) salah.push([Number(`${kiri}${kanan}`), `Bagian kanan harus ditulis dua angka karena basisnya 100: ${kanan} ditulis ${dua(kanan)}.`]);
  if (simpan) salah.push([Number(`${kiri}${kanan}`), `Bagian kanan ${kanan} punya tiga angka. Tulis ${dua(kanan % 100)} saja dan simpan ${simpan} ke bagian kiri.`], [kiri * 100 + (kanan % 100), `Simpanan ${simpan} dari bagian kanan lupa ditambahkan ke kiri.`]);
  return soalKali(
    `Pakai trik dekat 100 (Nikhilam): ${a} × ${b} = ?`,
    hasil,
    [
      {
        judul: 'Trik Nikhilam (basis 100)',
        langkah: [`Selisih dari 100: ${a} ${kata} ${sa}, ${b} ${kata} ${sb}.`, `Bagian kiri (silang): ${silang}`, ...gabung],
      },
      {
        judul: bawah ? 'Kali 100 lalu kurangi' : 'Kali 100 lalu tambah',
        langkah: [
          `${b} = 100 ${bawah ? '−' : '+'} ${sb}, jadi ${a} × ${b} = ${a} × 100 ${bawah ? '−' : '+'} ${a} × ${sb}.`,
          `${a} × 100 = ${R(a * 100)}.`,
          `${a} × ${sb} = ${R(a * sb)}.`,
          `${R(a * 100)} ${bawah ? '−' : '+'} ${R(a * sb)} = ${R(hasil)}.`,
        ],
      },
      { judul: 'Bersusun biasa', langkah: bersusun(a, b) },
    ],
    `Matematika Weda: kiri = ${a} ${bawah ? '−' : '+'} ${sb} = ${kiri}, kanan = ${sa} × ${sb} = ${kanan}. Hasilnya ${R(hasil)}.`,
    salah,
    kanan < 10 || simpan > 0,
  );
}

/* ------------------------------------------------------------ akhiran 5 dan kembarannya */

/** (10n + s) × (10n + (10 − s)): puluhan sama, satuan berjumlah 10. Termasuk kuadrat akhiran 5. */
export function soalAkhiran(n: number, s: number): Soal {
  const t = 10 - s;
  const x = 10 * n + s, y = 10 * n + t;
  const L = n * (n + 1), K = s * t;
  const hasil = x * y;
  const kuadrat = s === 5;
  const salah: [number, string][] = [[n * n * 100 + K, `Angka depan ${n} dikali dirinya sendiri. Seharusnya dikali angka sesudahnya: ${n} × ${n + 1} = ${L}.`]];
  if (K < 10) salah.push([Number(`${L}${K}`), `Bagian kanan selalu dua angka: ${s} × ${t} = ${K} ditulis ${dua(K)}.`]);
  if (kuadrat) salah.push([Number(`${L}5`), 'Yang ditempel di belakang adalah 5 × 5 = 25, bukan 5 saja.']);
  const a10 = 10 * n;
  return soalKali(
    `${R(x)} × ${R(y)} = ?${kuadrat ? ' (kuadrat akhiran 5)' : ' (angka depan sama, satuan berjumlah 10)'}`,
    hasil,
    [
      {
        judul: kuadrat ? 'Trik akhiran 5' : 'Trik satuan berjumlah 10',
        langkah: [
          kuadrat ? `Angka depan ${R(x)} adalah ${n}, satuannya 5.` : `Angka depan keduanya sama (${n}), satuannya ${s} dan ${t} berjumlah 10.`,
          `Bagian kiri: angka depan × angka sesudahnya = ${n} × ${n + 1} = ${R(L)}.`,
          `Bagian kanan: ${s} × ${t} = ${K}, ditulis dua angka: ${dua(K)}.`,
          `Gabungkan: ${R(L)}|${dua(K)} = ${R(hasil)}.`,
        ],
      },
      {
        judul: 'Cara kotak (luas)',
        langkah: [
          `Pecah: ${R(x)} = ${R(a10)} + ${s} dan ${R(y)} = ${R(a10)} + ${t}.`,
          `Empat kotak: ${R(a10)} × ${R(a10)} = ${R(a10 * a10)}, ${R(a10)} × ${t} = ${R(a10 * t)}, ${s} × ${R(a10)} = ${R(s * a10)}, ${s} × ${t} = ${K}.`,
          `Dua kotak tengah: ${R(a10 * t)} + ${R(s * a10)} = ${R(a10 * 10)} (karena ${s} + ${t} = 10). Inilah sebabnya angka depan cukup dikali ${n + 1}.`,
          `Jumlahkan: ${R(a10 * a10)} + ${R(a10 * 10)} + ${K} = ${R(hasil)}.`,
        ],
      },
      { judul: 'Bersusun biasa', langkah: bersusun(x, y) },
    ],
    `Angka depan × angka sesudahnya: ${n} × ${n + 1} = ${R(L)}. Satuan × satuan: ${s} × ${t} = ${dua(K)}. Gabungkan: ${R(hasil)}.`,
    salah,
  );
}

/* ------------------------------------------------------------ trik ×5, ×9, ×11, ×25 */

export const PENGALI_TRIK = [5, 9, 11, 25] as const;
export type PengaliTrik = (typeof PENGALI_TRIK)[number];

export function soalTrik(n: number, p: PengaliTrik): Soal {
  const hasil = n * p;
  const cara: Cara[] = [];
  const salah: [number, string][] = [];
  let penjelasan = '';
  if (p === 5) {
    cara.push({ judul: 'Trik kali 10, bagi 2', langkah: [`5 = 10 ÷ 2, jadi kali 10 lalu bagi 2.`, `${R(n)} × 10 = ${R(n * 10)}.`, `${R(n * 10)} ÷ 2 = ${R(hasil)}.`] });
    if (n % 2 === 0) cara.push({ judul: 'Bagi 2 dulu, lalu kali 10', langkah: [`${R(n)} genap, jadi bagi 2 dulu: ${R(n)} ÷ 2 = ${R(n / 2)}.`, `Kali 10 (tambah satu nol): ${R(hasil)}.`] });
    else cara.push({ judul: 'Pecah per nilai tempat', langkah: pecahTempat(n, 5) });
    cara.push({ judul: 'Bersusun biasa', langkah: kaliSatuDigit(n, 5) });
    salah.push([n * 10, 'Itu baru dikali 10. Bagi 2 lagi, karena 5 adalah setengah dari 10.']);
    penjelasan = `× 5 sama dengan × 10 lalu ÷ 2: ${R(n * 10)} ÷ 2 = ${R(hasil)}.`;
  } else if (p === 9) {
    cara.push({ judul: 'Trik kali 10, kurangi sekali', langkah: [`9 = 10 − 1, jadi ${R(n)} × 9 = ${R(n)} × 10 − ${R(n)}.`, `${R(n)} × 10 = ${R(n * 10)}.`, `${R(n * 10)} − ${R(n)} = ${R(hasil)}.`] });
    cara.push({ judul: 'Pecah per nilai tempat', langkah: pecahTempat(n, 9) });
    cara.push({ judul: 'Bersusun biasa', langkah: kaliSatuDigit(n, 9) });
    salah.push([n * 10 - 9, `Yang dikurangkan adalah ${R(n)} (satu kelompok ${R(n)}), bukan 9.`], [n * 10 - 1, `Yang dikurangkan adalah ${R(n)}, bukan 1. ${R(n)} × 10 berarti kelebihan satu kelompok ${R(n)}.`]);
    penjelasan = `× 9 sama dengan × 10 lalu dikurangi sekali: ${R(n * 10)} − ${R(n)} = ${R(hasil)}.`;
  } else if (p === 11) {
    if (n >= 10 && n <= 99) {
      const pu = Math.floor(n / 10), sa = n % 10, j = pu + sa;
      cara.push({
        judul: 'Trik sisipkan jumlah',
        langkah:
          j < 10
            ? [`Pisahkan ${pu} dan ${sa}: ${pu} _ ${sa}.`, `Isi tengahnya dengan jumlah keduanya: ${pu} + ${sa} = ${j}.`, `Hasilnya ${pu}|${j}|${sa} = ${R(hasil)}.`]
            : [`Pisahkan ${pu} dan ${sa}: ${pu} _ ${sa}.`, `Jumlahkan keduanya: ${pu} + ${sa} = ${j}. Dua angka, jadi tulis ${j % 10} di tengah dan simpan 1.`, `Angka depan bertambah 1: ${pu} + 1 = ${pu + 1}.`, `Hasilnya ${pu + 1}|${j % 10}|${sa} = ${R(hasil)}.`],
      });
      if (j >= 10) salah.push([Number(`${pu}${j}${sa}`), `Jumlah tengahnya ${j} punya dua angka. Tulis ${j % 10} saja, lalu tambahkan 1 ke angka depan.`]);
    }
    cara.push({ judul: 'Kali 10 lalu tambah sekali', langkah: [`11 = 10 + 1, jadi ${R(n)} × 11 = ${R(n)} × 10 + ${R(n)}.`, `${R(n)} × 10 = ${R(n * 10)}.`, `${R(n * 10)} + ${R(n)} = ${R(hasil)}.`] });
    cara.push({ judul: 'Bersusun biasa', langkah: bersusun(n, 11) });
    if (cara.length < 3) cara.push({ judul: 'Pecah per nilai tempat', langkah: pecahTempat(n, 11) });
    salah.push([n * 10 + 1, `Yang ditambahkan adalah ${R(n)} (satu kelompok lagi), bukan 1.`]);
    penjelasan = `× 11 sama dengan × 10 lalu ditambah sekali: ${R(n * 10)} + ${R(n)} = ${R(hasil)}.`;
  } else {
    cara.push({ judul: 'Trik kali 100, bagi 4', langkah: [`25 = 100 ÷ 4, jadi kali 100 lalu bagi 4 (bagi 2 dua kali).`, `${R(n)} × 100 = ${R(n * 100)}.`, `${R(n * 100)} ÷ 2 = ${R(n * 50)}, lalu ÷ 2 lagi = ${R(hasil)}.`] });
    if (n % 4 === 0) cara.push({ judul: 'Bagi 4 dulu, lalu kali 100', langkah: [`${R(n)} habis dibagi 4: ${R(n)} ÷ 4 = ${R(n / 4)}.`, `Kali 100 (tambah dua nol): ${R(hasil)}.`] });
    else cara.push({ judul: 'Kali 5 dua kali', langkah: [`25 = 5 × 5.`, `${R(n)} × 5 = ${R(n * 5)}.`, `${R(n * 5)} × 5 = ${R(hasil)}.`] });
    cara.push({ judul: 'Bersusun biasa', langkah: bersusun(n, 25) });
    salah.push([n * 100, 'Itu baru dikali 100. Bagi 4 lagi, karena 25 adalah seperempat dari 100.'], [n * 50, 'Baru dibagi 2 sekali. Bagi 2 sekali lagi, karena 100 ÷ 4 = 25.']);
    penjelasan = `× 25 sama dengan × 100 lalu ÷ 4: ${R(n * 100)} ÷ 4 = ${R(hasil)}.`;
  }
  return soalKali(`${R(n)} × ${p} = ?`, hasil, cara, penjelasan, salah);
}

/* ------------------------------------------------------------ pilih langkah yang tepat */

interface Pilihan {
  benar: string;
  salah: [string, string][]; // [pilihan, petunjuk]
}

function soalPilih(tanya: string, p: Pilihan, acak: () => number, penjelasan: string, cara: Cara[]): Soal {
  const pesan = new Map(p.salah);
  return {
    tanya,
    jawab: p.benar,
    pilihan: kocok(acak, [p.benar, ...p.salah.map(([s]) => s)]),
    cocok: cocokTeks(p.benar),
    petunjuk: (m) => pesan.get(m) ?? null,
    penjelasan,
    cara,
  };
}

/** Cara Mesir: baris kolom kiri mana yang dicentang? */
export function soalPilihMesir(a: number, b: number, acak: () => number): Soal {
  const bagian = pecahBiner(a);
  const tulis = (xs: number[]) => [...xs].sort((x, y) => x - y).join(', ');
  const benar = tulis(bagian);
  const besar = bagian[0];
  const pecah = bagian.find((k) => k >= 2 && !bagian.includes(k / 2));
  const calon: [string, string][] = [
    ...(pecah
      ? ([[tulis([...bagian.filter((k) => k !== pecah), pecah / 2, pecah / 2]), `Baris ${pecah / 2} dipakai dua kali. Pada cara Mesir setiap baris hanya boleh dipakai sekali.`]] as [string, string][])
      : []),
    [tulis(tabelGanda(b, a).map((r) => r.kiri)), `Kalau semua baris dipakai, jumlah kolom kirinya ${tabelGanda(b, a).reduce((t, r) => t + r.kiri, 0)}, bukan ${a}.`],
    [tulis(bagian.length > 1 ? bagian.slice(0, -1) : [besar / 2]), `Jumlahnya ${bagian.length > 1 ? a - bagian.at(-1)! : besar / 2}, belum ${a}. Ada baris yang terlewat.`],
    [tulis([...bagian.filter((k) => k !== 1), ...(bagian.includes(1) ? [2] : [1])]), `Jumlah kolom kirinya tidak sama dengan ${a}. Cek lagi.`],
  ];
  const salah = unik(benar, calon);
  return soalPilih(
    `Cara Mesir untuk ${a} × ${R(b)}: kolom kiri berisi ${tabelGanda(b, a).map((r) => r.kiri).join(', ')}. Baris mana yang dicentang?`,
    { benar, salah },
    acak,
    `${a} = ${bagian.join(' + ')}, dan setiap baris dipakai sekali. Jadi ${a} × ${R(b)} = ${bagian.map((k) => R(k * b)).join(' + ')} = ${R(a * b)}.`,
    [
      {
        judul: 'Ambil baris terbesar dulu',
        langkah: [
          ...bagian.map((k, i) => {
            const sisa = a - bagian.slice(0, i).reduce((t, x) => t + x, 0);
            return `Sisa ${sisa}: baris terbesar yang muat adalah ${k}. Sisa jadi ${sisa - k}.`;
          }),
          `Baris yang dicentang: ${benar}.`,
        ],
      },
      {
        judul: 'Bagi 2 berulang (biner)',
        langkah: [
          ...binerLangkah(a),
          `Sisa 1 muncul pada baris ${benar}, jadi baris itulah yang dicentang.`,
        ],
      },
      {
        judul: 'Cek dengan menjumlah',
        langkah: [`${bagian.join(' + ')} = ${a}, tanpa baris kembar.`, `Kolom kanannya: ${bagian.map((k) => R(k * b)).join(' + ')} = ${R(a * b)}, dan ${a} × ${R(b)} memang ${R(a * b)}.`],
      },
    ],
  );
}

/** Langkah bagi 2 berulang untuk menemukan angka biner a. */
function binerLangkah(a: number): string[] {
  const l: string[] = [];
  let x = a, nilai = 1;
  while (x > 0) {
    l.push(`${x} ÷ 2 = ${Math.floor(x / 2)} sisa ${x % 2} → baris ${nilai} ${x % 2 ? 'dipakai' : 'tidak dipakai'}.`);
    x = Math.floor(x / 2);
    nilai *= 2;
  }
  return l;
}

/** Ambil tiga pilihan salah yang berbeda dari jawaban benar dan satu sama lain. */
function unik(benar: string, calon: [string, string][]): [string, string][] {
  const hasil: [string, string][] = [];
  const sudah = new Set([benar]);
  for (const c of calon) {
    if (sudah.has(c[0]) || hasil.length >= 3) continue;
    sudah.add(c[0]);
    hasil.push(c);
  }
  return hasil;
}

/** Trik Nikhilam (di bawah 100, tanpa simpanan): bagian kiri|kanan yang benar? */
export function soalPilihNikhilam(a: number, b: number, acak: () => number): Soal {
  const sa = 100 - a, sb = 100 - b, kiri = a - sb, kanan = sa * sb;
  const benar = `${kiri}|${dua(kanan)}`;
  const calon: [string, string][] = [
    [`${a + sb}|${dua(kanan)}`, 'Bilangannya di bawah 100, jadi bagian kiri dikurangi selisih silang, bukan ditambah.'],
    [`${kiri}|${dua(sa + sb)}`, 'Bagian kanan adalah selisih × selisih, bukan selisih + selisih.'],
    kanan < 10
      ? [`${kiri}|${kanan}`, `Bagian kanan harus dua angka karena basisnya 100: ${kanan} ditulis ${dua(kanan)}.`]
      : [`${a - sa}|${dua(kanan)}`, `Bagian kiri dikurangi selisih bilangan KEDUA (silang): ${a} − ${sb}, bukan ${a} − ${sa}.`],
    [`${kiri - sa}|${dua(kanan)}`, `Bagian kiri cukup dikurangi selisih silang sekali: ${a} − ${sb}.`],
    [`${kiri + 1}|${dua(kanan)}`, `Cek lagi bagian kirinya: ${a} − ${sb} = ${kiri}.`],
  ];
  return soalPilih(
    `Trik dekat 100 untuk ${a} × ${b}. Bagian kiri|kanan yang tepat adalah …`,
    { benar, salah: unik(benar, calon) },
    acak,
    `${a} kurang ${sa} dari 100 dan ${b} kurang ${sb}. Kiri: ${a} − ${sb} = ${kiri}. Kanan: ${sa} × ${sb} = ${dua(kanan)}. Hasilnya ${R(a * b)}.`,
    [
      {
        judul: 'Trik Nikhilam',
        langkah: [`Selisih dari 100: ${a} kurang ${sa}, ${b} kurang ${sb}.`, `Kiri (silang): ${a} − ${sb} = ${kiri}.`, `Kanan: ${sa} × ${sb} = ${kanan}, ditulis ${dua(kanan)}.`, `Jadi ${benar}, yaitu ${R(a * b)}.`],
      },
      {
        judul: 'Cek dengan kali 100 lalu kurangi',
        langkah: [`${a} × ${b} = ${a} × 100 − ${a} × ${sb} = ${R(a * 100)} − ${R(a * sb)} = ${R(a * b)}.`, `${R(a * b)} terbaca ${kiri}|${dua(kanan)}, sama dengan pilihan ${benar}.`],
      },
    ],
  );
}

/** Trik akhiran 5: langkah yang tepat? */
export function soalPilihAkhiran(n: number, acak: () => number): Soal {
  const x = 10 * n + 5, L = n * (n + 1), hasil = x * x;
  const benar = `${n} × ${n + 1} = ${R(L)}, tempel 25 → ${R(hasil)}`;
  const calon: [string, string][] = [
    [`${n} × ${n} = ${R(n * n)}, tempel 25 → ${R(n * n * 100 + 25)}`, `Angka depan dikali angka sesudahnya (${n + 1}), bukan dikali dirinya sendiri.`],
    [`${n} × ${n + 1} = ${R(L)}, tempel 5 → ${R(L * 10 + 5)}`, 'Yang ditempel adalah 5 × 5 = 25, bukan 5.'],
    [`${n} × 2 = ${R(n * 2)}, tempel 25 → ${R(n * 200 + 25)}`, `Angka depan dikali ${n + 1}, bukan dikali 2.`],
    [`${n} + ${n + 1} = ${R(2 * n + 1)}, tempel 25 → ${R((2 * n + 1) * 100 + 25)}`, `Angka depan dikali ${n + 1}, bukan ditambah.`],
  ];
  return soalPilih(
    `${R(x)} × ${R(x)} dengan trik akhiran 5. Langkah mana yang tepat?`,
    { benar, salah: unik(benar, calon) },
    acak,
    `Untuk bilangan berakhiran 5: angka depan × angka sesudahnya, lalu tempel 25. ${R(x)} × ${R(x)} = ${R(hasil)}.`,
    [
      { judul: 'Trik akhiran 5', langkah: [`Angka depan ${R(x)} adalah ${n}.`, `${n} × ${n + 1} = ${R(L)}.`, `Tempel 25 di belakang: ${R(hasil)}.`] },
      {
        judul: 'Cara kotak (luas)',
        langkah: [
          `${R(x)} = ${R(10 * n)} + 5.`,
          `${R(10 * n)} × ${R(10 * n)} = ${R(100 * n * n)}, dua kotak ${R(10 * n)} × 5 = ${R(50 * n)} (dua kali jadi ${R(100 * n)}), dan 5 × 5 = 25.`,
          `${R(100 * n * n)} + ${R(100 * n)} + 25 = ${R(hasil)}.`,
        ],
      },
    ],
  );
}

/** Trik ×9: langkah yang tepat? */
export function soalPilihKali9(n: number, acak: () => number): Soal {
  const benar = `${R(n * 10)} − ${R(n)} = ${R(n * 9)}`;
  const calon: [string, string][] = [
    [`${R(n * 10)} − 9 = ${R(n * 10 - 9)}`, `Yang dikurangkan adalah satu kelompok ${R(n)}, bukan 9.`],
    [`${R(n * 10)} − 1 = ${R(n * 10 - 1)}`, `Yang dikurangkan adalah satu kelompok ${R(n)}, bukan 1.`],
    [`${R(n * 10)} + ${R(n)} = ${R(n * 11)}`, 'Itu trik × 11. Untuk × 9, kali 10 lalu dikurangi sekali.'],
  ];
  return soalPilih(
    `${R(n)} × 9 dengan trik "kali 10, kurangi sekali". Langkah mana yang tepat?`,
    { benar, salah: unik(benar, calon) },
    acak,
    `9 = 10 − 1, jadi ${R(n)} × 9 = ${R(n)} × 10 − ${R(n)} = ${R(n * 9)}.`,
    [
      { judul: 'Trik kali 10, kurangi sekali', langkah: [`9 kelompok = 10 kelompok − 1 kelompok.`, `${R(n)} × 10 = ${R(n * 10)}.`, `Kurangi satu kelompok ${R(n)}: ${benar}.`] },
      { judul: 'Bersusun biasa', langkah: kaliSatuDigit(n, 9) },
    ],
  );
}

/* ------------------------------------------------------------ mode */

export const MODE_CARA_HITUNG: ModeArena[] = [
  {
    id: 'mesir',
    nama: 'Mesir kuno',
    penjelasan: [
      'Orang Mesir kuno mengali hanya dengan menggandakan dan menjumlah. Buat dua kolom: kiri 1, 2, 4, 8, …; kanan angka kedua yang terus digandakan.',
      'Contoh 13 × 24: baris 1 → 24, 2 → 48, 4 → 96, 8 → 192. Karena 13 = 8 + 4 + 1, jumlahkan 192 + 96 + 24 = 312.',
    ],
    trik: [
      'Taruh angka yang lebih kecil di kolom kiri supaya barisnya sedikit: 13 × 57 lebih cepat daripada 57 × 13, hasilnya sama.',
      'Menyusun angka kiri: ambil baris terbesar yang muat, kurangi, ulangi. 13 → 8, sisa 5 → 4, sisa 1 → 1.',
      'Setiap bilangan bulat positif bisa disusun dari 1, 2, 4, 8, … yang masing-masing dipakai sekali, jadi cara ini selalu berhasil.',
    ],
    acak: (r) => {
      const a = acakBulat(r, 11, 63);
      return soalMesir(a, acakBulat(r, 12, 99));
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'kolom kiri' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'b', label: 'digandakan' }],
      awal: { a: '13', b: '24' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        const e = cekIsian([a, b], [255, 9999], ['angka kolom kiri', 'angka yang digandakan']);
        return e ?? soalMesir(a, b);
      },
    },
  },
  {
    id: 'kisi',
    nama: 'Perkalian kisi',
    penjelasan: [
      'Cara kisi (gelosia) dipakai pedagang Italia dan Arab. Setiap kotak diisi hasil kali dua digit (puluhan|satuan), lalu angka-angka dijumlah per diagonal dari kanan bawah.',
      'Contoh 47 × 23: kotaknya 4 × 2 = 0|8, 7 × 2 = 1|4, 4 × 3 = 1|2, 7 × 3 = 2|1. Diagonal: satuan 1, puluhan 4 + 2 + 2 = 8, ratusan 1 + 1 + 8 = 10 (tulis 0, simpan 1), ribuan 0 + 1 = 1. Hasilnya 1.081.',
    ],
    trik: [
      'Setiap kotak selalu diisi dua angka: 3 × 2 = 6 ditulis 0|6.',
      'Jumlah satu diagonal 10 atau lebih? Tulis satuannya, simpan puluhannya ke diagonal berikutnya di kiri.',
      'Bilangan 2 digit × 2 digit hasilnya selalu 3 atau 4 angka. Kalau jawabanmu 5 angka, pasti ada yang keliru.',
      'Cek cepat: angka satuan hasil sama dengan satuan dari (satuan × satuan). 47 × 23 → 7 × 3 = 21, jadi hasil berakhiran 1.',
    ],
    acak: (r) => {
      const a = pilihAcak(r, [2, 2, 3] as const) === 2 ? acakBulat(r, 12, 99) : acakBulat(r, 102, 999);
      return soalKisi(a, acakBulat(r, 12, 99));
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'angka atas' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'b', label: 'angka kanan' }],
      awal: { a: '47', b: '23' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        return cekIsian([a, b], [9999, 999], ['angka atas', 'angka kanan']) ?? soalKisi(a, b);
      },
    },
  },
  {
    id: 'napier',
    nama: 'Tulang Napier',
    penjelasan: [
      'John Napier membuat batang-batang berisi tabel perkalian. Jajarkan tulang sesuai digit bilangannya, baca satu baris, lalu jumlahkan angka dalam diagonal yang sama.',
      'Contoh 472 × 6: baris 6 berisi 2|4, 4|2, 1|2. Dari kanan: 2; 1 + 2 = 3; 4 + 4 = 8; 2. Hasilnya 2.832.',
    ],
    trik: [
      'Satuan satu kotak dan puluhan kotak di kanannya ada di diagonal yang sama, jadi dijumlah, bukan ditempel.',
      'Pengali dua digit? Baca dua baris: 472 × 36 = (baris 3) × 10 + (baris 6).',
      'Perkirakan dulu: 4.726 × 7 kira-kira 4.700 × 7 = 32.900, jadi hasilnya pasti sekitar 33 ribu.',
    ],
    acak: (r) => soalNapier(acakBulat(r, 0, 9) < 7 ? acakBulat(r, 102, 999) : acakBulat(r, 1002, 9999), acakBulat(r, 3, 9)),
    isian: {
      bagian: [{ jenis: 'angka', id: 'n', label: 'bilangan' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'r', label: 'baris (1–9)' }],
      awal: { n: '472', r: '6' },
      buat: (v) => {
        const n = angka(v, 'n'), r = angka(v, 'r');
        return cekIsian([n, r], [99999, 9], ['bilangan', 'baris']) ?? soalNapier(n, r);
      },
    },
  },
  {
    id: 'dekat-100',
    nama: 'Trik dekat 100 (Weda)',
    penjelasan: [
      'Trik Nikhilam dari Matematika Weda: hitung selisih tiap bilangan dari 100. Bagian kiri = bilangan pertama dikurangi (atau ditambah) selisih bilangan kedua. Bagian kanan = selisih × selisih, ditulis dua angka.',
      'Contoh 97 × 96: selisihnya 3 dan 4. Kiri 97 − 4 = 93, kanan 3 × 4 = 12. Hasilnya 9.312. Di atas 100: 103 × 104 → 103 + 4 = 107, kanan 12 → 10.712.',
    ],
    trik: [
      'Bagian kanan selalu dua angka karena 100 punya dua nol: 98 × 97 → kanan 2 × 3 = 6 ditulis 06, hasilnya 9.506.',
      'Kanan lebih dari dua angka, misalnya 88 × 87 → 12 × 13 = 156? Tulis 56, simpan 1 ke kiri: 75 + 1 = 76, hasilnya 7.656.',
      'Kiri boleh dihitung silang dari mana saja: 97 − 4 sama dengan 96 − 3.',
    ],
    acak: (r) => {
      const atas = r() < 0.35;
      const a = atas ? acakBulat(r, 101, 113) : acakBulat(r, 85, 99);
      const b = atas ? acakBulat(r, 101, 113) : acakBulat(r, 85, 99);
      return soalDekat100(a, b);
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'bilangan 1' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'b', label: 'bilangan 2' }],
      awal: { a: '97', b: '96' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        const e = cekIsian([a, b], [9999, 9999], ['bilangan pertama', 'bilangan kedua']);
        if (e) return e;
        if (a < 80 || a > 120 || b < 80 || b > 120) return 'Trik ini paling enak untuk bilangan yang dekat 100. Pilih angka 80 sampai 120, misalnya 97 dan 96.';
        if (a === 100 || b === 100) return 'Kalau salah satunya tepat 100, cukup tambahkan dua nol, ya. Coba bilangan yang dekat 100, misalnya 98 dan 95.';
        if (a < 100 !== b < 100) return 'Untuk latihan ini, pilih dua bilangan yang sama-sama di bawah 100 atau sama-sama di atas 100.';
        return soalDekat100(a, b);
      },
    },
  },
  {
    id: 'akhiran-5',
    nama: 'Akhiran 5 dan kembarannya',
    penjelasan: [
      'Kuadrat bilangan berakhiran 5: angka depan × angka sesudahnya, lalu tempel 25. Contoh 35 × 35 → 3 × 4 = 12 → 1.225.',
      'Trik yang sama berlaku bila angka depannya sama dan satuannya berjumlah 10. Contoh 43 × 47 → 4 × 5 = 20, 3 × 7 = 21 → 2.021.',
    ],
    trik: [
      'Bagian kanan selalu dua angka: 41 × 49 → 4 × 5 = 20, 1 × 9 = 9 ditulis 09, hasilnya 2.009.',
      'Angka depan boleh dua digit: 115 × 115 → 11 × 12 = 132, tempel 25 → 13.225.',
      'Kenapa berhasil? (10n + 5) × (10n + 5) = 100 × n × (n + 1) + 25.',
    ],
    acak: (r) => {
      if (r() < 0.5) return soalAkhiran(acakBulat(r, 1, 12), 5);
      return soalAkhiran(acakBulat(r, 1, 9), pilihAcak(r, [1, 2, 3, 4, 6, 7, 8, 9] as const));
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'a', label: 'bilangan 1' }, { jenis: 'teks', teks: '×' }, { jenis: 'angka', id: 'b', label: 'bilangan 2' }],
      awal: { a: '35', b: '35' },
      buat: (v) => {
        const a = angka(v, 'a'), b = angka(v, 'b');
        const e = cekIsian([a, b], [995, 995], ['bilangan pertama', 'bilangan kedua']);
        if (e) return e;
        if (a < 10 || b < 10 || Math.floor(a / 10) !== Math.floor(b / 10) || (a % 10) + (b % 10) !== 10)
          return 'Trik ini butuh dua bilangan yang angka depannya sama dan satuannya berjumlah 10, misalnya 65 dan 65, atau 43 dan 47.';
        return soalAkhiran(Math.floor(a / 10), a % 10);
      },
    },
  },
  {
    id: 'trik-cepat',
    nama: 'Trik ×5, ×9, ×11, ×25',
    penjelasan: [
      'Ganti pengali yang sulit dengan 10 atau 100 yang mudah, lalu koreksi. ×5 = ×10 lalu ÷2. ×9 = ×10 lalu kurangi sekali. ×11 = ×10 lalu tambah sekali. ×25 = ×100 lalu ÷4.',
      'Contoh: 68 × 5 → 680 ÷ 2 = 340. 47 × 9 → 470 − 47 = 423. 36 × 25 → 3.600 ÷ 4 = 900.',
    ],
    trik: [
      '×11 untuk dua digit: sisipkan jumlah kedua digit di tengah. 53 × 11 → 5|8|3 = 583. Jumlahnya 10 atau lebih? 78 × 11 → 7 + 8 = 15 → 858.',
      'Bagi 4 = bagi 2 dua kali: 4.700 ÷ 2 = 2.350, ÷ 2 lagi = 1.175.',
      'Cek ×9: jumlah digit hasil kali 9 selalu bisa dibagi 9. 47 × 9 = 423 → 4 + 2 + 3 = 9.',
    ],
    acak: (r) => {
      const p = pilihAcak(r, PENGALI_TRIK);
      return soalTrik(p === 11 ? acakBulat(r, 12, 99) : r() < 0.6 ? acakBulat(r, 12, 99) : acakBulat(r, 102, 999), p);
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'n', label: 'bilangan' }, { jenis: 'tanda', id: 'p', pilihan: ['× 5', '× 9', '× 11', '× 25'] }],
      awal: { n: '78', p: '× 11' },
      buat: (v) => {
        const n = angka(v, 'n');
        const p = Number((v.p ?? '').replace(/[^0-9]/g, '')) as PengaliTrik;
        if (!PENGALI_TRIK.includes(p)) return 'Pilih pengalinya dulu: ×5, ×9, ×11, atau ×25.';
        return cekIsian([n], [99999], ['bilangan']) ?? soalTrik(n, p);
      },
    },
  },
  {
    id: 'pilih-langkah',
    nama: 'Langkah mana yang tepat?',
    penjelasan: [
      'Kenali langkah yang benar dari setiap metode: cara Mesir, trik dekat 100, trik akhiran 5, dan trik ×9. Pilih satu jawaban.',
      'Contoh: untuk 13 × 24 cara Mesir, baris yang dicentang adalah 1, 4, 8, karena 1 + 4 + 8 = 13 dan setiap baris dipakai sekali.',
    ],
    trik: [
      'Periksa pilihan dengan perkiraan kasar dulu: 97 × 96 pasti sedikit di bawah 100 × 100 = 10.000.',
      'Cara Mesir: baris yang dipakai tidak pernah kembar dan jumlah kolom kirinya harus tepat sama.',
      'Trik dekat 100 dan akhiran 5: bagian kanannya selalu dua angka.',
    ],
    acak: (r) => {
      const jenis = acakBulat(r, 0, 3);
      if (jenis === 0) {
        let a: number;
        do a = acakBulat(r, 11, 60);
        while (pecahBiner(a).length < 2);
        return soalPilihMesir(a, acakBulat(r, 12, 99), r);
      }
      if (jenis === 1) return soalPilihNikhilam(acakBulat(r, 91, 98), acakBulat(r, 91, 98), r);
      if (jenis === 2) return soalPilihAkhiran(acakBulat(r, 2, 12), r);
      return soalPilihKali9(acakBulat(r, 12, 199), r);
    },
  },
];

export const ARENA_CARA_HITUNG: BabArena = {
  id: 'cara-hitung',
  judul: 'Arena cara hitung para ahli',
  ajakan:
    'Coba cara hitung dari berbagai zaman: Mesir kuno, kisi, tulang Napier, trik Weda, dan trik cepat. Ambil soal acak sepuasnya atau tulis soalmu sendiri, lalu bandingkan metodenya dengan cara bersusun biasa.',
  warna: 'var(--bab-cara-hitung)',
  mode: MODE_CARA_HITUNG,
};
