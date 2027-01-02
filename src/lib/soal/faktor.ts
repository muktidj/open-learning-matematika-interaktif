import { acakBulat, adalahPrima, daftarFaktor, faktorisasiPrima, fpb, kpk, pilihAcak } from '../matematika.ts';
import { kelompokPangkat, pasanganFaktor, tulisPangkat } from '../faktor-akar.ts';
import { cocokNilai, cocokTeks, kocok, type Cara, type Pembangkit } from './jenis.ts';

// ---------------------------------------------------------------------------
// Bantuan untuk menyusun langkah "banyak cara" (SPEC F6). Semua fungsi murni.
// ---------------------------------------------------------------------------

/** Tulis daftar bilangan; bila terlalu panjang, potong tengahnya dengan "…". */
function tulisDaftar(xs: number[], maks = 8): string {
  if (xs.length <= maks) return xs.join(', ');
  return [...xs.slice(0, 4), '…', ...xs.slice(-2)].join(', ');
}

/** Kelipatan a dari a sampai `sampai` (inklusif). */
const kelipatanSampai = (a: number, sampai: number) => Array.from({ length: Math.floor(sampai / a) }, (_, i) => a * (i + 1));

/** "12 = 2 × 2 × 3 = 2² × 3", atau "7 sudah prima". */
function uraikan(n: number): string {
  const fp = faktorisasiPrima(n);
  if (fp.length === 1) return `${n} sudah prima.`;
  const jabar = fp.join(' × ');
  const pangkat = tulisPangkat(fp);
  return jabar === pangkat ? `${n} = ${jabar}` : `${n} = ${jabar} = ${pangkat}`;
}

/** Peta prima → pangkat. */
const petaPangkat = (n: number) => new Map(kelompokPangkat(n));

/** Suku [p, e] → "2³ × 3 = 8 × 3 = 24" (bagian tengah dilewati bila sama). */
function kaliSuku(suku: [number, number][]): string {
  if (suku.length === 0) return '1';
  const tulis = suku.map(([p, e]) => tulisPangkat(Array(e).fill(p))).join(' × ');
  const nilai = suku.map(([p, e]) => p ** e);
  const hasil = nilai.reduce((x, y) => x * y, 1);
  const tengah = nilai.join(' × ');
  return [tulis, ...(tengah !== tulis ? [tengah] : []), ...(String(hasil) !== tengah ? [String(hasil)] : [])].join(' = ');
}

/** Cara KPK: daftar kelipatan. Bila daftarnya panjang, cukup daftar kelipatan bilangan yang lebih besar. */
function caraKpkDaftar(a: number, b: number): string[] {
  const k = kpk(a, b);
  const besar = Math.max(a, b);
  const kecil = Math.min(a, b);
  if (k / kecil <= 8) {
    return [
      `Kelipatan ${a}: ${kelipatanSampai(a, k).join(', ')}, …`,
      `Kelipatan ${b}: ${kelipatanSampai(b, k).join(', ')}, …`,
      `Bilangan pertama yang muncul di kedua daftar adalah ${k}. Itulah KPK-nya.`,
    ];
  }
  return [
    `Daftar kelipatan ${kecil} akan panjang, jadi tulis kelipatan bilangan yang lebih besar saja, ${besar}: ${tulisDaftar(kelipatanSampai(besar, k))}, …`,
    `Cek satu per satu, mana yang juga habis dibagi ${kecil}.`,
    `Yang pertama habis dibagi ${kecil} adalah ${k} (${k} ÷ ${kecil} = ${k / kecil}). Itulah KPK-nya.`,
  ];
}

/** Cara KPK: faktorisasi prima, ambil semua prima dengan pangkat terbesar. */
function caraKpkPrima(a: number, b: number): string[] {
  const pa = petaPangkat(a);
  const pb = petaPangkat(b);
  const prima = [...new Set([...pa.keys(), ...pb.keys()])].sort((x, y) => x - y);
  const suku = prima.map((p) => [p, Math.max(pa.get(p) ?? 0, pb.get(p) ?? 0)] as [number, number]);
  const asal = suku.map(([p, e]) => {
    const dari = (pa.get(p) ?? 0) === e ? a : b;
    return `${tulisPangkat(Array(e).fill(p))} (dari ${dari})`;
  });
  return [
    `Pecah dengan pohon faktor: ${uraikan(a)}`,
    `${uraikan(b)}`,
    `Ambil semua faktor prima yang muncul, masing-masing dengan pangkat terbesar: ${asal.join(', ')}.`,
    `KPK = ${kaliSuku(suku)}.`,
  ];
}

/** Cara KPK: tabel pembagian (bagi dengan prima, yang tidak habis diturunkan). */
function caraKpkTabel(a: number, b: number): string[] {
  const langkah = ['Bagi kedua bilangan dengan bilangan prima. Kalau salah satu tidak habis dibagi, turunkan saja.'];
  const pembagi: number[] = [];
  let [x, y] = [a, b];
  while (x > 1 || y > 1) {
    let p = 2;
    while (x % p !== 0 && y % p !== 0) p++;
    const [x2, y2] = [x % p === 0 ? x / p : x, y % p === 0 ? y / p : y];
    langkah.push(`÷ ${p}:  ${x}, ${y} → ${x2}, ${y2}`);
    pembagi.push(p);
    [x, y] = [x2, y2];
  }
  langkah.push(`Keduanya sudah 1. KPK = hasil kali semua pembagi: ${pembagi.join(' × ')} = ${kpk(a, b)}.`);
  return langkah;
}

/** Cara FPB: daftar faktor. */
function caraFpbDaftar(a: number, b: number): string[] {
  const fa = daftarFaktor(a);
  const fb = daftarFaktor(b);
  const sama = fa.filter((d) => b % d === 0);
  return [`Faktor ${a}: ${fa.join(', ')}.`, `Faktor ${b}: ${fb.join(', ')}.`, `Faktor yang sama: ${sama.join(', ')}.`, `Yang terbesar adalah ${fpb(a, b)}. Itulah FPB-nya.`];
}

/** Cara FPB: faktorisasi prima, ambil prima yang sama dengan pangkat terkecil. */
function caraFpbPrima(a: number, b: number): string[] {
  const pa = petaPangkat(a);
  const pb = petaPangkat(b);
  const suku = [...pa.keys()].filter((p) => pb.has(p)).map((p) => [p, Math.min(pa.get(p)!, pb.get(p)!)] as [number, number]);
  return [
    `Pecah dengan pohon faktor: ${uraikan(a)}`,
    `${uraikan(b)}`,
    suku.length
      ? `Ambil faktor prima yang ada di keduanya saja, masing-masing dengan pangkat terkecil: ${suku.map(([p, e]) => tulisPangkat(Array(e).fill(p))).join(', ')}.`
      : 'Tidak ada faktor prima yang sama, jadi FPB-nya 1.',
    `FPB = ${kaliSuku(suku)}.`,
  ];
}

/** Cara FPB: algoritma Euclid (bagi bersisa). */
function caraFpbEuclid(a: number, b: number): string[] {
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  const langkah = ['Bagi bilangan yang besar dengan yang kecil. Lalu bagi pembaginya dengan sisanya, terus sampai sisanya 0.'];
  while (y) {
    const q = Math.floor(x / y);
    const r = x % y;
    langkah.push(`${x} ÷ ${y} = ${q} sisa ${r}`);
    [x, y] = [y, r];
  }
  langkah.push(`Sisanya sudah 0. Pembagi terakhir, ${x}, adalah FPB-nya.`);
  return langkah;
}

/** Pohon faktor bertingkat: pecah setiap bilangan bukan prima menjadi dua faktor sampai semua daunnya prima. */
function caraPohon(n: number): string[] {
  const langkah: string[] = [];
  let daun = [n];
  while (daun.some((d) => !adalahPrima(d))) {
    const pecah: string[] = [];
    daun = daun.flatMap((d) => {
      if (adalahPrima(d)) return [d];
      const f = pasanganFaktor(d).at(-1)![0];
      pecah.push(`${d} = ${f} × ${d / f}`);
      return [f, d / f];
    });
    langkah.push(`Pecah: ${pecah.join(', ')}.`);
  }
  const fp = [...daun].sort((x, y) => x - y);
  langkah.push(`Semua daunnya prima: ${fp.join(', ')}.`);
  langkah.push(`Jadi ${n} = ${fp.join(' × ')} = ${tulisPangkat(fp)}.`);
  return langkah;
}

/** Bagi terus dengan prima terkecil yang bisa. */
function caraBagiPrima(n: number): string[] {
  const langkah = ['Bagi terus dengan bilangan prima terkecil yang bisa membagi habis.'];
  let x = n;
  for (let p = 2; x > 1; ) {
    if (x % p === 0) {
      langkah.push(`${x} ÷ ${p} = ${x / p}`);
      x /= p;
    } else p++;
  }
  const fp = faktorisasiPrima(n);
  langkah.push(`Sudah sampai 1. Pembaginya: ${fp.join(' × ')} = ${tulisPangkat(fp)}.`);
  return langkah;
}

/** Prima yang kuadratnya ≤ n. */
const primaSampaiAkar = (n: number) => [2, 3, 5, 7, 11, 13].filter((p) => p * p <= n);

/** Cara-cara untuk "Apakah n prima?". */
function caraPrima(n: number): Cara[] {
  const f = daftarFaktor(n);
  const prima = adalahPrima(n);
  if (n === 1) {
    return [
      { judul: 'Hitung faktornya', langkah: ['Faktor 1 hanya 1 itu sendiri.', 'Bilangan prima harus punya tepat DUA faktor. 1 hanya punya satu.', 'Jadi 1 bukan prima.'] },
      {
        judul: 'Ingat definisinya',
        langkah: ['Bilangan prima adalah bilangan LEBIH DARI 1 yang hanya habis dibagi 1 dan dirinya sendiri.', '1 tidak lebih dari 1, jadi sudah gugur sejak awal.', '1 juga bukan komposit. Ia punya golongannya sendiri.'],
      },
    ];
  }
  if (n === 2) {
    return [
      { judul: 'Hitung faktornya', langkah: ['Faktor 2: 1 dan 2.', 'Tepat dua faktor, jadi 2 prima.'] },
      {
        judul: 'Kenapa genap tidak masalah',
        langkah: [
          'Bilangan genap lain, mis. 4 atau 6, punya faktor 1, 2, dan dirinya sendiri: tiga faktor atau lebih.',
          'Untuk 2, faktor "2" itu adalah dirinya sendiri, jadi tidak ada faktor tambahan.',
          'Jadi 2 prima, satu-satunya prima yang genap.',
        ],
      },
    ];
  }
  const cara: Cara[] = [
    {
      judul: 'Hitung faktornya',
      langkah: prima
        ? [`Cari semua faktor ${n}: hanya 1 dan ${n}.`, `Tepat dua faktor, jadi ${n} prima.`]
        : [`Cari semua faktor ${n}: ${f.join(', ')}.`, `Ada ${f.length} faktor, lebih dari dua. Jadi ${n} bukan prima.`],
    },
  ];
  // Cara 2: coba bagi dengan prima ≤ √n.
  const uji = primaSampaiAkar(n);
  const bagi = [`Cukup coba bagi dengan prima yang kuadratnya tidak lebih dari ${n}: ${uji.join(', ')}.`];
  for (const p of uji) {
    if (n % p === 0) {
      bagi.push(`${n} ÷ ${p} = ${n / p}, habis!`, `Jadi ${n} = ${p} × ${n / p}, punya faktor selain 1 dan ${n}. Bukan prima.`);
      break;
    }
    bagi.push(`${n} ÷ ${p} = ${Math.floor(n / p)} sisa ${n % p}`);
  }
  if (prima) bagi.push(`Tidak ada yang habis. Kalau ${n} bukan prima, pasti ada faktor prima yang kuadratnya ≤ ${n}, dan semuanya sudah dicoba. Jadi ${n} prima.`);
  cara.push({ judul: 'Coba bagi dengan prima ≤ √n', langkah: bagi });
  // Cara 3: ciri habis dibagi.
  const ciri: string[] = [];
  const akhir = n % 10;
  const jumlahAngka = String(n).split('').reduce((s, d) => s + Number(d), 0);
  const cek: [number, boolean, string][] = [
    [2, akhir % 2 === 0, `Angka terakhir ${akhir} ${akhir % 2 === 0 ? 'genap, jadi habis dibagi 2' : 'ganjil, jadi tidak habis dibagi 2'}.`],
    [3, jumlahAngka % 3 === 0, `Jumlah angkanya ${String(n).split('').join(' + ')} = ${jumlahAngka}, ${jumlahAngka % 3 === 0 ? 'habis' : 'tidak habis'} dibagi 3, jadi ${n} ${jumlahAngka % 3 === 0 ? 'habis' : 'tidak habis'} dibagi 3.`],
    [5, akhir === 0 || akhir === 5, `Angka terakhir ${akhir}${akhir === 0 || akhir === 5 ? ', jadi habis dibagi 5' : ', bukan 0 atau 5, jadi tidak habis dibagi 5'}.`],
    [7, n % 7 === 0, `Untuk 7 tidak ada ciri yang mudah, bagi langsung: ${n} ÷ 7 = ${Math.floor(n / 7)} sisa ${n % 7}.`],
  ];
  for (const [p, habis, teks] of cek.filter(([p]) => uji.includes(p))) {
    ciri.push(teks);
    if (habis) {
      ciri.push(`Jadi ${p} adalah faktor ${n}. ${n} bukan prima.`);
      break;
    }
  }
  if (prima) ciri.push(`Tidak habis dibagi ${uji.join(', ')}, jadi ${n} prima.`);
  cara.push({ judul: 'Ciri habis dibagi', langkah: ciri });
  return cara;
}

/** Nilai teks pangkat "2³ × 3" → 24, dan apakah semua basisnya prima. */
function bacaPangkat(t: string): { nilai: number; semuaPrima: boolean } {
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  let nilai = 1;
  let semuaPrima = true;
  for (const bag of t.split(' × ')) {
    const m = bag.match(/^(\d+)(\D*)$/)!;
    const e = m[2] ? Number([...m[2]].map((c) => SUP.indexOf(c)).join('')) : 1;
    nilai *= Number(m[1]) ** e;
    if (!adalahPrima(Number(m[1]))) semuaPrima = false;
  }
  return { nilai, semuaPrima };
}

/** Jam "HH.MM" dari menit sejak tengah malam. */
const jamMenit = (menit: number) => `${String(Math.floor(menit / 60)).padStart(2, '0')}.${String(menit % 60).padStart(2, '0')}`;

/** Pembangkit soal bab "faktor". Kunci = nama yang dipakai di <Latihan jenis="..." />. */
export const soal: Record<string, Pembangkit> = {
  // Contoh pola: soal biasa + umpan balik miskonsepsi "KPK selalu a × b".
  kpk: (acak) => {
    const [a, b] = pilihAcak(acak, [[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [12, 18], [9, 12], [4, 10]] as const);
    const k = kpk(a, b);
    return {
      tanya: `Berapa KPK dari ${a} dan ${b}?`,
      jawab: String(k),
      cocok: cocokNilai(k),
      petunjuk: (m) =>
        Number(m) === a * b
          ? `${a} × ${b} = ${a * b} memang kelipatan bersama, tapi bukan yang terkecil. Coba daftar kelipatan ${b}: ${b}, ${2 * b}, ${3 * b}, ...`
          : null,
      penjelasan: `Kelipatan ${a}: ${[1, 2, 3, 4, 5, 6].map((i) => a * i).join(', ')}, ... Yang pertama juga kelipatan ${b} adalah ${k}.`,
      jebakan: k !== a * b,
      cara: [
        { judul: 'Daftar kelipatan', langkah: caraKpkDaftar(a, b) },
        { judul: 'Pohon faktor', langkah: caraKpkPrima(a, b) },
        { judul: 'Tabel pembagian', langkah: caraKpkTabel(a, b) },
      ],
    };
  },
  'kpk-cerita': (acak) => {
    const a = pilihAcak(acak, [10, 12, 15] as const);
    const b = pilihAcak(acak, [18, 20, 25] as const);
    const k = kpk(a, b);
    const jam = acakBulat(acak, 6, 8);
    const jadi = `Jadi, kedua bus berangkat bersamaan lagi ${k} menit kemudian, yaitu pukul ${jamMenit(jam * 60 + k)}.`;
    return {
      tanya: `Bus A berangkat tiap ${a} menit, bus B tiap ${b} menit. Keduanya berangkat bersamaan pukul 0${jam}.00. Berapa menit lagi mereka berangkat bersamaan lagi?`,
      jawab: `${k} menit`,
      cocok: cocokNilai(k),
      penjelasan: `Kita mencari kelipatan persekutuan terkecil dari ${a} dan ${b}, yaitu ${k}.`,
      format: 'jawab dengan angka saja',
      pahami: {
        diketahui: [`Bus A berangkat tiap ${a} menit.`, `Bus B berangkat tiap ${b} menit.`, `Keduanya berangkat bersamaan pukul 0${jam}.00.`],
        ditanya: 'Berapa menit lagi kedua bus berangkat bersamaan lagi? Jadwal yang berulang lalu bertemu lagi → cari KPK.',
      },
      cara: [
        { judul: 'Daftar kelipatan', langkah: [`Bus A berangkat di menit ke-${a}, ${2 * a}, …; bus B di menit ke-${b}, ${2 * b}, …`, ...caraKpkDaftar(a, b), jadi] },
        { judul: 'Pohon faktor', langkah: [...caraKpkPrima(a, b), jadi] },
        { judul: 'Tabel pembagian', langkah: [...caraKpkTabel(a, b), jadi] },
      ],
    };
  },
};

// ---------------------------------------------------------------------------
// Unit kelipatan, faktor, bilangan-prima, faktorisasi-prima, fpb.
// Ditambahkan di bawah tanpa mengubah 'kpk' dan 'kpk-cerita' di atas.
// ---------------------------------------------------------------------------

const YA_TIDAK = ['Ya', 'Tidak'];

/** Satu pilihan ganda: jawaban benar + pengecoh, dikocok, tanpa duplikat. */
function pilihanUnik(acak: () => number, benar: string, pengecoh: string[], jumlah = 4): string[] {
  const unik = [...new Set(pengecoh.filter((p) => p !== benar))];
  return kocok(acak, [benar, ...kocok(acak, unik).slice(0, jumlah - 1)]);
}

/** Satu cerita untuk soal "FPB atau KPK?". */
interface CeritaFpbKpk {
  tanya: string;
  benar: 'FPB' | 'KPK';
  alasan: string;
  diketahui: string[];
  /** Langkah "coba hitung dua-duanya". */
  coba: string[];
}

const besarAwal = (t: string) => t[0].toUpperCase() + t.slice(1);

/** Cerita jadwal berulang (KPK): x dan y hari atau detik. */
function ceritaJadwal(tanya: string, alasan: string, siA: string, siB: string, x: number, y: number, satuan: string): CeritaFpbKpk {
  const g = fpb(x, y);
  const k = kpk(x, y);
  const [siBesar, besar] = x >= y ? [siA, x] : [siB, y];
  return {
    tanya,
    benar: 'KPK',
    alasan,
    diketahui: [`${besarAwal(siA)}: tiap ${x} ${satuan}.`, `${besarAwal(siB)}: tiap ${y} ${satuan}.`],
    coba: [
      `Pakai KPK: KPK(${x}, ${y}) = ${k}. ${k} habis dibagi ${x} dan ${y}, jadi ${k} ${satuan} lagi keduanya bersamaan. Masuk akal.`,
      `Pakai FPB: FPB(${x}, ${y}) = ${g}. Tapi jadwal ${siBesar} baru berulang setelah ${besar} ${satuan}, dan ${g} bukan kelipatan ${besar}, jadi ${satuan} ke-${g} belum bersamaan. Tidak masuk akal.`,
      'Jadi soal ini diselesaikan dengan KPK.',
    ],
  };
}

/** Cerita membagi/memotong (FPB). */
function ceritaBagi(tanya: string, alasan: string, diketahui: string[], x: number, y: number, tidakMungkin: (k: number) => string, cocok: (g: number) => string): CeritaFpbKpk {
  const g = fpb(x, y);
  const k = kpk(x, y);
  return {
    tanya,
    benar: 'FPB',
    alasan,
    diketahui,
    coba: [`Pakai FPB: FPB(${x}, ${y}) = ${g}. ${cocok(g)} Masuk akal.`, `Pakai KPK: KPK(${x}, ${y}) = ${k}. ${tidakMungkin(k)} Tidak masuk akal.`, 'Jadi soal ini diselesaikan dengan FPB.'],
  };
}

Object.assign(soal, {
  // ----- kelipatan -----
  'kelipatan-ke': (acak) => {
    const a = acakBulat(acak, 3, 12);
    const k = acakBulat(acak, 3, 9);
    const jawab = a * k;
    const daftar = Array.from({ length: k }, (_, i) => a * (i + 1));
    return {
      tanya: `Berapa kelipatan ke-${k} dari ${a}?`,
      jawab: String(jawab),
      cocok: cocokNilai(jawab),
      petunjuk: (m) => (Number(m) === a + k ? `Kelipatan itu hasil kali, bukan tambah. Kelipatan ke-${k} dari ${a} = ${a} × ${k}.` : null),
      penjelasan: `Kelipatan ${a}: ${daftar.join(', ')}. Yang ke-${k} adalah ${a} × ${k} = ${jawab}.`,
      cara: [
        { judul: 'Daftar kelipatan', langkah: [`Mulai dari ${a}, lalu tambah ${a} terus: ${daftar.join(', ')}.`, `Hitung sampai urutan ke-${k}: ${jawab}.`] },
        { judul: 'Kalikan langsung', langkah: [`Kelipatan ke-${k} dari ${a} artinya ${a} × ${k}.`, `${a} × ${k} = ${jawab}.`] },
        { judul: 'Cek dengan pembagian', langkah: [`Kalau jawabannya ${jawab}, maka ${jawab} ÷ ${a} harus ${k}.`, `${jawab} ÷ ${a} = ${k}. Cocok, jadi kelipatan ke-${k} dari ${a} adalah ${jawab}.`] },
      ],
    };
  },
  'kelipatan-cek': (acak) => {
    const a = acakBulat(acak, 3, 9);
    const m = acakBulat(acak, 3, 12);
    const ya = acak() < 0.5;
    const x = ya ? a * m : a * m + acakBulat(acak, 1, a - 1);
    const sisa = x - a * m;
    return {
      tanya: `Apakah ${x} kelipatan ${a}?`,
      jawab: ya ? 'Ya' : 'Tidak',
      cocok: cocokTeks(ya ? 'Ya' : 'Tidak'),
      pilihan: YA_TIDAK,
      penjelasan: ya
        ? `${x} = ${a} × ${m}, jadi ${x} ada di daftar kelipatan ${a}.`
        : `${a} × ${m} = ${a * m} dan ${a} × ${m + 1} = ${a * (m + 1)}. ${x} ada di antaranya, jadi bukan kelipatan ${a}.`,
      cara: [
        {
          judul: 'Bagi dan lihat sisanya',
          langkah: ya
            ? [`${x} ÷ ${a} = ${m}, sisa 0.`, `Habis dibagi ${a}, jadi ${x} kelipatan ${a} (${a} × ${m} = ${x}).`]
            : [`${x} ÷ ${a} = ${m} sisa ${sisa}.`, `Masih ada sisa, jadi ${x} bukan kelipatan ${a}.`],
        },
        {
          judul: 'Daftar kelipatan di sekitarnya',
          langkah: [
            `Kelipatan ${a} di sekitar ${x}: ${a * (m - 1)}, ${a * m}, ${a * (m + 1)}.`,
            ya ? `${x} ada di daftar itu (kelipatan ke-${m}). Jadi jawabannya Ya.` : `${x} ada di antara ${a * m} dan ${a * (m + 1)}, tidak ada di daftar. Jadi jawabannya Tidak.`,
          ],
        },
      ],
    };
  },
  'kelipatan-terbalik': (acak) => {
    const a = acakBulat(acak, 3, 9);
    const m = acakBulat(acak, 2, 6);
    const x = a * m;
    return {
      tanya: `${x} adalah kelipatan ${a}. Apakah ${a} juga kelipatan ${x}?`,
      jawab: 'Tidak',
      cocok: cocokTeks('Tidak'),
      pilihan: YA_TIDAK,
      petunjuk: (j) =>
        j === 'Ya' ? `Hati-hati, arahnya terbalik. Kelipatan ${x} adalah ${x}, ${2 * x}, ${3 * x}, ... semuanya ≥ ${x}. ${a} lebih kecil, jadi bukan kelipatan ${x}. ${a} adalah faktor dari ${x}.` : null,
      penjelasan: `Kelipatan ${x}: ${x}, ${2 * x}, ${3 * x}, ... (tidak ada yang lebih kecil dari ${x}). Yang benar: ${a} adalah faktor dari ${x}.`,
      jebakan: true,
      cara: [
        { judul: 'Lihat daftar kelipatan', langkah: [`Kelipatan ${x}: ${x}, ${2 * x}, ${3 * x}, …`, `Semuanya ${x} atau lebih. ${a} lebih kecil dari ${x}, jadi tidak ada di daftar.`, `Jawabannya Tidak.`] },
        {
          judul: 'Faktor dan kelipatan berpasangan',
          langkah: [`${x} = ${a} × ${m}.`, `Dari perkalian ini: ${x} adalah kelipatan ${a}, dan ${a} adalah FAKTOR dari ${x}.`, `Arahnya tidak bisa dibalik, jadi ${a} bukan kelipatan ${x}.`],
        },
      ],
    };
  },

  // ----- faktor -----
  'faktor-banyak': (acak) => {
    const n = pilihAcak(acak, [12, 16, 18, 20, 24, 28, 30, 36, 40, 15] as const);
    const f = daftarFaktor(n);
    const pas = pasanganFaktor(n);
    const kuadrat = pas.some(([x, y]) => x === y);
    const kel = kelompokPangkat(n);
    const setengah = Math.floor(n / 2);
    return {
      tanya: `Ada berapa banyak faktor dari ${n}?`,
      jawab: String(f.length),
      cocok: cocokNilai(f.length),
      petunjuk: (m) =>
        Number(m) === f.length - 2 || Number(m) === f.length - 1
          ? `Hampir! Jangan lupa 1 dan ${n} sendiri juga faktor dari ${n}: ${n} : 1 = ${n} dan ${n} : ${n} = 1.`
          : null,
      penjelasan: `Faktor ${n}: ${f.join(', ')}. Jumlahnya ${f.length}.`,
      jebakan: true,
      cara: [
        {
          judul: 'Cari pasangan faktor',
          langkah: [
            `Pasangan yang hasil kalinya ${n}: ${pas.map(([x, y]) => `${x} × ${y}`).join(', ')}.`,
            kuadrat
              ? `Ada ${pas.length} pasangan. Setiap pasangan memberi 2 faktor, kecuali ${Math.sqrt(n)} × ${Math.sqrt(n)} yang cuma 1 faktor.`
              : `Ada ${pas.length} pasangan, masing-masing memberi 2 faktor.`,
            `Banyak faktor = ${kuadrat ? `${pas.length - 1} × 2 + 1` : `${pas.length} × 2`} = ${f.length}.`,
          ],
        },
        {
          judul: 'Coba bagi satu per satu',
          langkah: [
            `Coba bagi ${n} dengan 1, 2, 3, … sampai ${setengah}. Bilangan yang lebih dari setengah ${n} tidak mungkin membagi habis, kecuali ${n} sendiri.`,
            `Yang habis: ${f.filter((d) => d <= setengah).join(', ')}. Tambah ${n} sendiri.`,
            `Faktor ${n}: ${f.join(', ')}. Ada ${f.length}.`,
          ],
        },
        {
          judul: 'Jalan pintas faktorisasi prima',
          langkah: [
            `${uraikan(n)}`,
            `Tiap faktor ${n} dibentuk dengan memilih berapa banyak tiap prima yang dipakai (boleh 0 sampai pangkatnya), jadi ada (pangkat + 1) pilihan untuk tiap prima.`,
            kel.length === 1
              ? `Pangkatnya ditambah 1: ${kel[0][1]} + 1 = ${f.length}.`
              : `Setiap pangkat ditambah 1, lalu dikalikan: ${kel.map(([, e]) => `(${e} + 1)`).join(' × ')} = ${kel.map(([, e]) => e + 1).join(' × ')} = ${f.length}.`,
          ],
        },
      ],
    };
  },
  'faktor-pasangan': (acak) => {
    const n = pilihAcak(acak, [24, 30, 36, 42, 48, 60, 72] as const);
    const pas = daftarFaktor(n).filter((d) => d > 1 && d < n);
    const a = pilihAcak(acak, pas);
    const b = n / a;
    const sisaPrima = [...faktorisasiPrima(n)];
    for (const p of faktorisasiPrima(a)) sisaPrima.splice(sisaPrima.indexOf(p), 1);
    return {
      tanya: `${a} adalah faktor dari ${n}. Pasangannya berapa? ${n} = ${a} × ?`,
      jawab: String(b),
      cocok: cocokNilai(b),
      penjelasan: `${n} : ${a} = ${b}, jadi ${a} dan ${b} adalah pasangan faktor ${n}.`,
      cara: [
        { judul: 'Bagi', langkah: [`Pasangan faktor didapat dengan membagi: ${n} ÷ ${a} = ${b}.`, `Jadi ${n} = ${a} × ${b}.`] },
        {
          judul: 'Lewat faktorisasi prima',
          langkah: [
            `${uraikan(n)}`,
            faktorisasiPrima(a).length === 1 ? `${a} sudah prima.` : `${a} = ${faktorisasiPrima(a).join(' × ')}`,
            `Buang kepingan ${a} dari kepingan ${n}. Sisanya: ${sisaPrima.join(' × ')} = ${b}.`,
          ],
        },
        { judul: 'Cek dengan perkalian', langkah: [`Tebak ${b}, lalu kalikan balik: ${a} × ${b} = ${n}.`, `Hasilnya tepat ${n}, jadi pasangannya ${b}.`] },
      ],
    };
  },
  'faktor-pilih': (acak) => {
    const n = pilihAcak(acak, [18, 20, 24, 28, 30, 32, 36, 40] as const);
    const f = daftarFaktor(n);
    const benar = pilihAcak(acak, f.filter((d) => d > 2 && d < n));
    const bukan: number[] = [];
    for (let i = 3; i < n; i++) if (n % i !== 0) bukan.push(i);
    const pengecoh = [2 * n, ...kocok(acak, bukan).slice(0, 3)].map(String);
    const pilihan = pilihanUnik(acak, String(benar), pengecoh);
    const urut = pilihan.map(Number).sort((x, y) => x - y);
    return {
      tanya: `Mana yang merupakan faktor dari ${n}?`,
      jawab: String(benar),
      cocok: cocokTeks(String(benar)),
      pilihan,
      petunjuk: (m) => (Number(m) === 2 * n ? `${2 * n} adalah kelipatan ${n}, bukan faktornya. Faktor selalu ≤ ${n}.` : null),
      penjelasan: `${n} : ${benar} = ${n / benar}, habis tanpa sisa. Semua faktor ${n}: ${f.join(', ')}.`,
      cara: [
        {
          judul: 'Bagi tiap pilihan',
          langkah: [
            ...urut.map((p) =>
              p > n
                ? `${p} lebih besar dari ${n}, jadi tidak mungkin faktornya (${p} itu kelipatan ${n}).`
                : n % p === 0
                  ? `${n} ÷ ${p} = ${n / p}, habis. Faktor!`
                  : `${n} ÷ ${p} = ${Math.floor(n / p)} sisa ${n % p}. Bukan faktor.`,
            ),
            `Jadi jawabannya ${benar}.`,
          ],
        },
        {
          judul: 'Daftar pasangan faktor',
          langkah: [
            `Pasangan yang hasil kalinya ${n}: ${pasanganFaktor(n).map(([x, y]) => `${x} × ${y}`).join(', ')}.`,
            `Faktor ${n}: ${f.join(', ')}.`,
            `Dari pilihan, hanya ${benar} yang ada di daftar.`,
          ],
        },
      ],
    };
  },

  // ----- bilangan prima -----
  'prima-ya-tidak': (acak) => {
    const n = acakBulat(acak, 10, 60);
    const prima = adalahPrima(n);
    const f = daftarFaktor(n);
    return {
      tanya: `Apakah ${n} bilangan prima?`,
      jawab: prima ? 'Ya' : 'Tidak',
      cocok: cocokTeks(prima ? 'Ya' : 'Tidak'),
      pilihan: YA_TIDAK,
      penjelasan: prima ? `Faktor ${n} hanya 1 dan ${n}. Jadi ${n} prima.` : `Faktor ${n}: ${f.join(', ')}. Lebih dari dua, jadi bukan prima.`,
      cara: caraPrima(n),
    };
  },
  'prima-jebakan': (acak) => {
    const n = pilihAcak(acak, [1, 2, 9, 15, 21, 27, 33, 39, 49, 51, 57, 87, 91] as const);
    const prima = adalahPrima(n);
    const f = daftarFaktor(n);
    const [p] = faktorisasiPrima(n);
    return {
      tanya: `Apakah ${n} bilangan prima?`,
      jawab: prima ? 'Ya' : 'Tidak',
      cocok: cocokTeks(prima ? 'Ya' : 'Tidak'),
      pilihan: YA_TIDAK,
      petunjuk: (j) => {
        if (n === 1 && j === 'Ya') return 'Bilangan prima harus punya tepat DUA faktor. 1 hanya punya satu faktor (dirinya sendiri), jadi 1 bukan prima.';
        if (n === 2 && j === 'Tidak') return '2 memang genap, tapi faktornya hanya 1 dan 2. Jadi 2 prima, satu-satunya prima yang genap!';
        if (j === 'Ya' && !prima) return `Ganjil belum tentu prima. ${n} = ${p} × ${n / p}.`;
        return null;
      },
      penjelasan:
        n === 1
          ? '1 hanya punya satu faktor, jadi bukan prima (dan juga bukan komposit).'
          : prima
            ? `Faktor ${n} hanya 1 dan ${n}, jadi prima.`
            : `Faktor ${n}: ${f.join(', ')}. ${n} = ${p} × ${n / p}, jadi bukan prima.`,
      jebakan: true,
      cara: caraPrima(n),
    };
  },
  'prima-hitung': (acak) => {
    const batas = pilihAcak(acak, [10, 20, 30, 40, 50] as const);
    const daftar = Array.from({ length: batas }, (_, i) => i + 1).filter(adalahPrima);
    // Saringan: hitung sisa bilangan setelah tiap pencoretan.
    const saring = [`Tulis 1 sampai ${batas}. Coret 1 karena 1 bukan prima: tersisa ${batas - 1} bilangan.`];
    const tercoret = new Set([1]);
    for (const p of primaSampaiAkar(batas)) {
      let baru = 0;
      for (let x = 2 * p; x <= batas; x += p) if (!tercoret.has(x)) (tercoret.add(x), baru++);
      saring.push(`Lingkari ${p}, coret kelipatan ${p} lainnya (${2 * p}, ${3 * p}, …): ${baru} bilangan baru tercoret, tersisa ${batas - tercoret.size}.`);
    }
    const berikut = [2, 3, 5, 7, 11].find((p) => p * p > batas)!;
    saring.push(`Prima berikutnya, ${berikut}, kuadratnya ${berikut * berikut} sudah lebih dari ${batas}. Jadi yang belum tercoret semuanya prima: ada ${daftar.length}.`);
    // Per puluhan.
    const puluhan = Array.from({ length: batas / 10 }, (_, i) => daftar.filter((p) => p > i * 10 && p <= (i + 1) * 10));
    return {
      tanya: `Ada berapa bilangan prima dari 1 sampai ${batas}?`,
      jawab: String(daftar.length),
      cocok: cocokNilai(daftar.length),
      petunjuk: (m) => (Number(m) === daftar.length + 1 ? 'Hampir! Apakah kamu menghitung 1? Ingat, 1 bukan bilangan prima.' : null),
      penjelasan: `Bilangan prima sampai ${batas}: ${daftar.join(', ')}.`,
      cara: [
        { judul: 'Daftar lalu hitung', langkah: [`Periksa tiap bilangan; ingat 1 bukan prima.`, `Bilangan prima sampai ${batas}: ${daftar.join(', ')}.`, `Hitung: ada ${daftar.length}.`] },
        { judul: 'Saringan Eratosthenes', langkah: saring },
        ...(batas > 10
          ? [
              {
                judul: 'Hitung per puluhan',
                langkah: [
                  ...puluhan.map((ps, i) => `${i * 10 + 1}–${(i + 1) * 10}: ${ps.join(', ')} → ${ps.length} bilangan.`),
                  `Jumlahkan: ${puluhan.map((ps) => ps.length).join(' + ')} = ${daftar.length}.`,
                ],
              },
            ]
          : []),
      ],
    };
  },

  // ----- faktorisasi prima -----
  'faktorisasi-pilih': (acak) => {
    const n = pilihAcak(acak, [24, 36, 40, 48, 60, 72, 84, 90, 100, 108, 120] as const);
    const fp = faktorisasiPrima(n);
    const benar = tulisPangkat(fp);
    // Pengecoh 1: dua faktor yang belum prima semua.
    const pas = daftarFaktor(n).filter((d) => d > 1 && d * d <= n && (!adalahPrima(d) || !adalahPrima(n / d)));
    const d = pilihAcak(acak, pas);
    const belumPrima = `${d} × ${n / d}`;
    // Pengecoh 2 & 3: pangkat diubah.
    const kel = kelompokPangkat(n);
    const ubah = (i: number, delta: number) =>
      tulisPangkat(kel.flatMap(([p, e], j) => Array(Math.max(1, e + (i === j ? delta : 0))).fill(p)));
    const pengecoh = [belumPrima, ubah(0, 1), ubah(0, -1), ubah(kel.length - 1, 1), tulisPangkat([...fp, 2])];
    const pilihan = kocok(acak, [benar, belumPrima, ...kocok(acak, [...new Set(pengecoh.slice(1))].filter((p) => p !== benar && p !== belumPrima)).slice(0, 2)]);
    return {
      tanya: `Mana faktorisasi prima dari ${n}?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan,
      petunjuk: (m) =>
        m === belumPrima
          ? `${d} × ${n / d} memang sama dengan ${n}, tapi belum semuanya prima. Pecah terus sampai semua daunnya prima.`
          : null,
      penjelasan: `${n} = ${fp.join(' × ')} = ${benar}. Semua kepingannya prima.`,
      jebakan: true,
      cara: [
        { judul: 'Pohon faktor', langkah: caraPohon(n) },
        { judul: 'Bagi terus dengan prima', langkah: caraBagiPrima(n) },
        {
          judul: 'Cek tiap pilihan',
          langkah: [
            ...pilihan.map((p) => {
              if (p === benar) return `${p}: semua prima, dan hasilnya ${n}. Cocok!`;
              const { nilai, semuaPrima } = bacaPangkat(p);
              return semuaPrima ? `${p} = ${nilai}, bukan ${n}.` : `${p}: hasilnya ${nilai}, tapi belum semuanya prima.`;
            }),
            `Jadi jawabannya ${benar}.`,
          ],
        },
      ],
    };
  },
  'faktorisasi-pangkat': (acak) => {
    const n = pilihAcak(acak, [24, 36, 48, 54, 72, 80, 96, 108, 144, 200] as const);
    const kel = kelompokPangkat(n);
    const [p, e] = pilihAcak(acak, kel);
    const bagi: string[] = [`Bagi ${n} dengan ${p} terus selama masih habis.`];
    let x = n;
    for (let i = 1; i <= e; i++) {
      bagi.push(`${x} ÷ ${p} = ${x / p}  (ke-${i})`);
      x /= p;
    }
    bagi.push(`${x} tidak habis dibagi ${p} lagi. ${n} habis dibagi ${p} sebanyak ${e} kali, jadi pangkatnya ${e}.`);
    return {
      tanya: `Tulis ${n} sebagai faktorisasi prima dalam bentuk pangkat. Berapa pangkat dari ${p}?`,
      jawab: String(e),
      cocok: cocokNilai(e),
      penjelasan: `${n} = ${faktorisasiPrima(n).join(' × ')} = ${tulisPangkat(faktorisasiPrima(n))}. Ada ${e} buah ${p}, jadi pangkatnya ${e}.`,
      cara: [
        { judul: 'Pohon faktor', langkah: [...caraPohon(n), `Ada ${e} buah ${p}, jadi pangkat ${p} adalah ${e}.`] },
        { judul: `Bagi terus dengan ${p}`, langkah: bagi },
      ],
    };
  },
  'faktorisasi-hasil': (acak) => {
    const p2 = acakBulat(acak, 1, 4);
    const p3 = acakBulat(acak, 0, 2);
    const p5 = p2 + p3 < 4 ? acakBulat(acak, 0, 1) : 0;
    const fp = [...Array(p2).fill(2), ...Array(p3).fill(3), ...Array(p5).fill(5)];
    const n = fp.reduce((x, y) => x * y, 1);
    const salahKali = kelompokPangkat(n).reduce((s, [p, e]) => s * (e === 1 ? p : p * e), 1);
    const kel = kelompokPangkat(n);
    // Kali berurutan dari kiri.
    const urut: string[] = [`Jabarkan pangkatnya: ${tulisPangkat(fp)} = ${fp.join(' × ')}.`];
    let h = fp[0];
    for (const q of fp.slice(1)) {
      urut.push(`${h} × ${q} = ${h * q}`);
      h *= q;
    }
    urut.push(`Hasilnya ${n}.`);
    // Cek dengan membagi balik.
    const balik: string[] = [`Kalau jawabannya ${n}, maka ${n} dibagi kepingan primanya satu per satu harus sampai 1.`];
    let x = n;
    for (const q of [...fp].reverse()) {
      balik.push(`${x} ÷ ${q} = ${x / q}`);
      x /= q;
    }
    balik.push(`Sampai 1, jadi ${n} benar.`);
    return {
      tanya: `Bilangan berapa yang faktorisasi primanya ${tulisPangkat(fp)}?`,
      jawab: String(n),
      cocok: cocokNilai(n),
      petunjuk: (m) =>
        Number(m) === salahKali && salahKali !== n ? `Pangkat bukan dikali: 2³ = 2 × 2 × 2 = 8, bukan 2 × 3. Coba jabarkan dulu.` : null,
      penjelasan: `${tulisPangkat(fp)} = ${fp.join(' × ')} = ${n}.`,
      cara: [
        { judul: 'Jabarkan lalu kalikan', langkah: urut },
        {
          judul: 'Hitung tiap pangkat dulu',
          langkah: [
            ...kel.map(([p, e]) => (e === 1 ? `${p} tetap ${p}.` : `${tulisPangkat(Array(e).fill(p))} = ${Array(e).fill(p).join(' × ')} = ${p ** e}.`)),
            kel.length > 1 ? `Kalikan hasilnya: ${kel.map(([p, e]) => p ** e).join(' × ')} = ${n}.` : `Hasilnya ${n}.`,
          ],
        },
        { judul: 'Cek dengan membagi', langkah: balik },
      ],
    };
  },

  // ----- FPB -----
  fpb: (acak) => {
    const [a, b] = pilihAcak(acak, [[12, 18], [16, 24], [18, 24], [20, 30], [24, 36], [15, 25], [28, 42], [30, 45], [36, 48]] as const);
    const g = fpb(a, b);
    const fa = daftarFaktor(a);
    const fb = daftarFaktor(b);
    return {
      tanya: `Berapa FPB dari ${a} dan ${b}?`,
      jawab: String(g),
      cocok: cocokNilai(g),
      petunjuk: (m) => {
        const x = Number(m);
        if (x === kpk(a, b)) return `${x} itu KPK (kelipatan bersama). FPB adalah FAKTOR bersama, jadi tidak mungkin lebih besar dari ${Math.min(a, b)}.`;
        if (x < g && a % x === 0 && b % x === 0) return `${x} memang faktor bersama, tapi masih ada yang lebih besar.`;
        return null;
      },
      penjelasan: `Faktor ${a}: ${fa.join(', ')}. Faktor ${b}: ${fb.join(', ')}. Yang sama dan terbesar: ${g}.`,
      cara: [
        { judul: 'Daftar faktor', langkah: caraFpbDaftar(a, b) },
        { judul: 'Pohon faktor', langkah: caraFpbPrima(a, b) },
        { judul: 'Algoritma Euclid', langkah: caraFpbEuclid(a, b) },
      ],
    };
  },
  'fpb-cerita': (acak) => {
    const [a, b] = pilihAcak(acak, [[24, 36], [18, 30], [20, 32], [16, 40], [30, 42], [27, 45]] as const);
    const g = fpb(a, b);
    const [x, y] = pilihAcak(acak, [['cokelat', 'permen'], ['kurma', 'kue nastar'], ['buku tulis', 'pensil']] as const);
    const jadi = `Jadi, paling banyak ${g} hampers bisa dibuat, masing-masing berisi ${a / g} ${x} dan ${b / g} ${y}.`;
    return {
      tanya: `Ada ${a} ${x} dan ${b} ${y}. Semuanya dibagi rata ke dalam hampers, tanpa sisa. Paling banyak berapa hampers yang bisa dibuat?`,
      jawab: `${g} hampers`,
      cocok: cocokNilai(g),
      petunjuk: (m) => {
        const k = Number(m);
        if (k === kpk(a, b)) return `${k} itu KPK. Kalau hampersnya ${k}, ${x}-nya tidak cukup! Di sini kita MEMBAGI, jadi cari faktor bersama terbesar (FPB).`;
        if (k < g && a % k === 0 && b % k === 0) return `${k} hampers memang bisa, tapi masih bisa lebih banyak.`;
        return null;
      },
      penjelasan: `Banyak hampers harus membagi habis ${a} dan ${b}. FPB(${a}, ${b}) = ${g}: tiap hampers berisi ${a / g} ${x} dan ${b / g} ${y}.`,
      format: 'jawab dengan angka saja',
      jebakan: true,
      pahami: {
        diketahui: [`Ada ${a} ${x}.`, `Ada ${b} ${y}.`, 'Semuanya dibagi rata ke hampers, tanpa sisa.'],
        ditanya: `Paling banyak berapa hampers? Banyak hampers harus membagi habis ${a} dan ${b}, dan dicari yang terbesar → FPB.`,
      },
      cara: [
        { judul: 'Daftar faktor', langkah: [...caraFpbDaftar(a, b), jadi] },
        { judul: 'Pohon faktor', langkah: [...caraFpbPrima(a, b), jadi] },
        { judul: 'Algoritma Euclid', langkah: [...caraFpbEuclid(a, b), jadi] },
      ],
    };
  },
  'fpb-atau-kpk': (acak) => {
    const [pm, pb] = [pilihAcak(acak, [24, 36, 48]), pilihAcak(acak, [30, 42, 54])];
    const [ra, rp] = [pilihAcak(acak, [3, 4, 6]), pilihAcak(acak, [5, 8, 10])];
    const [kl, ku] = [pilihAcak(acak, [12, 18, 24]), pilihAcak(acak, [30, 36, 42])];
    const [la, lb] = [pilihAcak(acak, [4, 6, 8]), pilihAcak(acak, [10, 12, 15])];
    const [up, ul] = [pilihAcak(acak, [240, 360]), pilihAcak(acak, [300, 420])];
    const [rr, rm] = [pilihAcak(acak, [6, 9]), pilihAcak(acak, [4, 15])];
    const cerita: CeritaFpbKpk[] = [
      ceritaBagi(
        `Pita merah ${pm} cm dan pita biru ${pb} cm dipotong sama panjang tanpa sisa. Berapa panjang potongan terpanjang?`,
        'Memotong/membagi menjadi bagian yang sama besar, dan dicari yang TERBESAR → FPB.',
        [`Pita merah ${pm} cm, pita biru ${pb} cm.`, 'Dipotong sama panjang tanpa sisa, dicari potongan terpanjang.'],
        pm,
        pb,
        (k) => `Potongan ${k} cm lebih panjang dari pitanya sendiri, tidak mungkin.`,
        (g) => `Potongan ${g} cm: pita merah jadi ${pm / g} potong, pita biru ${pb / g} potong, tanpa sisa.`,
      ),
      ceritaJadwal(
        `Ayah ronda tiap ${ra} hari, Paman tiap ${rp} hari. Hari ini mereka ronda bersama. Kapan bersama lagi?`,
        'Kejadian yang berulang lalu bertemu lagi → kelipatan bersama → KPK.',
        'Ayah ronda',
        'Paman ronda',
        ra,
        rp,
        'hari',
      ),
      ceritaBagi(
        `Ada ${kl} kue lapis dan ${ku} kue lumpur. Ingin dibagi rata ke piring sebanyak-banyaknya. Berapa piring?`,
        'Membagi rata ke kelompok sebanyak-banyaknya → faktor bersama terbesar → FPB.',
        [`${kl} kue lapis dan ${ku} kue lumpur.`, 'Dibagi rata ke piring sebanyak-banyaknya.'],
        kl,
        ku,
        (k) => `${k} piring lebih banyak dari ${kl} kue lapis, jadi ada piring yang tidak kebagian.`,
        (g) => `${g} piring: tiap piring dapat ${kl / g} kue lapis dan ${ku / g} kue lumpur.`,
      ),
      ceritaJadwal(
        `Lampu A berkedip tiap ${la} detik, lampu B tiap ${lb} detik. Kapan keduanya berkedip bersamaan lagi?`,
        'Dua jadwal berulang yang dicari kapan bertemu lagi → KPK.',
        'lampu A',
        'lampu B',
        la,
        lb,
        'detik',
      ),
      ceritaBagi(
        `Lantai ruang ${up} cm × ${ul} cm ingin dipasang ubin persegi sebesar mungkin tanpa memotong ubin. Berapa sisi ubinnya?`,
        'Ubin terbesar yang pas di kedua sisi = faktor bersama terbesar → FPB.',
        [`Lantai ${up} cm × ${ul} cm.`, 'Ubin persegi sebesar mungkin, tanpa dipotong.'],
        up,
        ul,
        (k) => `Ubin bersisi ${k} cm lebih besar dari lantainya, tidak mungkin.`,
        (g) => `Ubin bersisi ${g} cm: ${up / g} ubin di satu sisi dan ${ul / g} ubin di sisi lain, pas tanpa dipotong.`,
      ),
      ceritaJadwal(
        `Rina les renang tiap ${rr} hari dan les musik tiap ${rm} hari. Setelah berapa hari keduanya jatuh di hari yang sama lagi?`,
        'Jadwal berulang yang bertemu lagi → KPK.',
        'les renang',
        'les musik',
        rr,
        rm,
        'hari',
      ),
    ];
    const c = pilihAcak(acak, cerita);
    const benar = c.benar;
    const lain = benar === 'FPB' ? 'KPK' : 'FPB';
    return {
      tanya: `${c.tanya} Soal ini diselesaikan dengan FPB atau KPK?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan: ['FPB', 'KPK'],
      petunjuk: (j) => (j === lain ? `Tertukar, dan ini sangat sering terjadi! ${c.alasan}` : null),
      penjelasan: c.alasan,
      jebakan: true,
      pahami: { diketahui: c.diketahui, ditanya: 'Cara apa yang dipakai: FPB atau KPK?' },
      cara: [
        {
          judul: 'Kenali kata kuncinya',
          langkah:
            benar === 'FPB'
              ? ['Kata kunci: membagi, memotong, sama besar, sebanyak-banyaknya, sebesar mungkin.', 'Hasilnya tidak mungkin lebih besar dari bilangan awal, jadi yang dicari FAKTOR.', c.alasan]
              : ['Kata kunci: tiap … hari/detik, bersamaan lagi, bertemu lagi.', 'Hasilnya tidak mungkin lebih kecil dari jadwalnya, jadi yang dicari KELIPATAN.', c.alasan],
        },
        { judul: 'Coba hitung dua-duanya', langkah: c.coba },
      ],
    };
  },
} satisfies Record<string, Pembangkit>);
