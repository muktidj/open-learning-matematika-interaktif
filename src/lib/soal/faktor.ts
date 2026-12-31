import { acakBulat, adalahPrima, daftarFaktor, faktorisasiPrima, fpb, kpk, pilihAcak } from '../matematika.ts';
import { kelompokPangkat, tulisPangkat } from '../faktor-akar.ts';
import { cocokNilai, cocokTeks, kocok, type Pembangkit } from './jenis.ts';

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
    };
  },
  'kpk-cerita': (acak) => {
    const a = pilihAcak(acak, [10, 12, 15] as const);
    const b = pilihAcak(acak, [18, 20, 25] as const);
    const k = kpk(a, b);
    const jam = acakBulat(acak, 6, 8);
    return {
      tanya: `Bus A berangkat tiap ${a} menit, bus B tiap ${b} menit. Keduanya berangkat bersamaan pukul 0${jam}.00. Berapa menit lagi mereka berangkat bersamaan lagi?`,
      jawab: `${k} menit`,
      cocok: cocokNilai(k),
      penjelasan: `Kita mencari kelipatan persekutuan terkecil dari ${a} dan ${b}, yaitu ${k}.`,
      format: 'jawab dengan angka saja',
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

Object.assign(soal, {
  // ----- kelipatan -----
  'kelipatan-ke': (acak) => {
    const a = acakBulat(acak, 3, 12);
    const k = acakBulat(acak, 3, 9);
    const jawab = a * k;
    return {
      tanya: `Berapa kelipatan ke-${k} dari ${a}?`,
      jawab: String(jawab),
      cocok: cocokNilai(jawab),
      petunjuk: (m) => (Number(m) === a + k ? `Kelipatan itu hasil kali, bukan tambah. Kelipatan ke-${k} dari ${a} = ${a} × ${k}.` : null),
      penjelasan: `Kelipatan ${a}: ${Array.from({ length: k }, (_, i) => a * (i + 1)).join(', ')}. Yang ke-${k} adalah ${a} × ${k} = ${jawab}.`,
    };
  },
  'kelipatan-cek': (acak) => {
    const a = acakBulat(acak, 3, 9);
    const m = acakBulat(acak, 3, 12);
    const ya = acak() < 0.5;
    const x = ya ? a * m : a * m + acakBulat(acak, 1, a - 1);
    return {
      tanya: `Apakah ${x} kelipatan ${a}?`,
      jawab: ya ? 'Ya' : 'Tidak',
      cocok: cocokTeks(ya ? 'Ya' : 'Tidak'),
      pilihan: YA_TIDAK,
      penjelasan: ya
        ? `${x} = ${a} × ${m}, jadi ${x} ada di daftar kelipatan ${a}.`
        : `${a} × ${m} = ${a * m} dan ${a} × ${m + 1} = ${a * (m + 1)}. ${x} ada di antaranya, jadi bukan kelipatan ${a}.`,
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
    };
  },

  // ----- faktor -----
  'faktor-banyak': (acak) => {
    const n = pilihAcak(acak, [12, 16, 18, 20, 24, 28, 30, 36, 40, 15] as const);
    const f = daftarFaktor(n);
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
    };
  },
  'faktor-pasangan': (acak) => {
    const n = pilihAcak(acak, [24, 30, 36, 42, 48, 60, 72] as const);
    const pas = daftarFaktor(n).filter((d) => d > 1 && d < n);
    const a = pilihAcak(acak, pas);
    const b = n / a;
    return {
      tanya: `${a} adalah faktor dari ${n}. Pasangannya berapa? ${n} = ${a} × ?`,
      jawab: String(b),
      cocok: cocokNilai(b),
      penjelasan: `${n} : ${a} = ${b}, jadi ${a} dan ${b} adalah pasangan faktor ${n}.`,
    };
  },
  'faktor-pilih': (acak) => {
    const n = pilihAcak(acak, [18, 20, 24, 28, 30, 32, 36, 40] as const);
    const f = daftarFaktor(n);
    const benar = pilihAcak(acak, f.filter((d) => d > 2 && d < n));
    const bukan: number[] = [];
    for (let i = 3; i < n; i++) if (n % i !== 0) bukan.push(i);
    const pengecoh = [2 * n, ...kocok(acak, bukan).slice(0, 3)].map(String);
    return {
      tanya: `Mana yang merupakan faktor dari ${n}?`,
      jawab: String(benar),
      cocok: cocokTeks(String(benar)),
      pilihan: pilihanUnik(acak, String(benar), pengecoh),
      petunjuk: (m) => (Number(m) === 2 * n ? `${2 * n} adalah kelipatan ${n}, bukan faktornya. Faktor selalu ≤ ${n}.` : null),
      penjelasan: `${n} : ${benar} = ${n / benar}, habis tanpa sisa. Semua faktor ${n}: ${f.join(', ')}.`,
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
    };
  },
  'prima-hitung': (acak) => {
    const batas = pilihAcak(acak, [10, 20, 30, 40, 50] as const);
    const daftar = Array.from({ length: batas }, (_, i) => i + 1).filter(adalahPrima);
    return {
      tanya: `Ada berapa bilangan prima dari 1 sampai ${batas}?`,
      jawab: String(daftar.length),
      cocok: cocokNilai(daftar.length),
      petunjuk: (m) => (Number(m) === daftar.length + 1 ? 'Hampir! Apakah kamu menghitung 1? Ingat, 1 bukan bilangan prima.' : null),
      penjelasan: `Bilangan prima sampai ${batas}: ${daftar.join(', ')}.`,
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
    return {
      tanya: `Mana faktorisasi prima dari ${n}?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan: kocok(acak, [benar, belumPrima, ...kocok(acak, [...new Set(pengecoh.slice(1))].filter((p) => p !== benar && p !== belumPrima)).slice(0, 2)]),
      petunjuk: (m) =>
        m === belumPrima
          ? `${d} × ${n / d} memang sama dengan ${n}, tapi belum semuanya prima. Pecah terus sampai semua daunnya prima.`
          : null,
      penjelasan: `${n} = ${fp.join(' × ')} = ${benar}. Semua kepingannya prima.`,
      jebakan: true,
    };
  },
  'faktorisasi-pangkat': (acak) => {
    const n = pilihAcak(acak, [24, 36, 48, 54, 72, 80, 96, 108, 144, 200] as const);
    const kel = kelompokPangkat(n);
    const [p, e] = pilihAcak(acak, kel);
    return {
      tanya: `Tulis ${n} sebagai faktorisasi prima dalam bentuk pangkat. Berapa pangkat dari ${p}?`,
      jawab: String(e),
      cocok: cocokNilai(e),
      penjelasan: `${n} = ${faktorisasiPrima(n).join(' × ')} = ${tulisPangkat(faktorisasiPrima(n))}. Ada ${e} buah ${p}, jadi pangkatnya ${e}.`,
    };
  },
  'faktorisasi-hasil': (acak) => {
    const p2 = acakBulat(acak, 1, 4);
    const p3 = acakBulat(acak, 0, 2);
    const p5 = p2 + p3 < 4 ? acakBulat(acak, 0, 1) : 0;
    const fp = [...Array(p2).fill(2), ...Array(p3).fill(3), ...Array(p5).fill(5)];
    const n = fp.reduce((x, y) => x * y, 1);
    const salahKali = kelompokPangkat(n).reduce((s, [p, e]) => s * (e === 1 ? p : p * e), 1);
    return {
      tanya: `Bilangan berapa yang faktorisasi primanya ${tulisPangkat(fp)}?`,
      jawab: String(n),
      cocok: cocokNilai(n),
      petunjuk: (m) =>
        Number(m) === salahKali && salahKali !== n ? `Pangkat bukan dikali: 2³ = 2 × 2 × 2 = 8, bukan 2 × 3. Coba jabarkan dulu.` : null,
      penjelasan: `${tulisPangkat(fp)} = ${fp.join(' × ')} = ${n}.`,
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
    };
  },
  'fpb-cerita': (acak) => {
    const [a, b] = pilihAcak(acak, [[24, 36], [18, 30], [20, 32], [16, 40], [30, 42], [27, 45]] as const);
    const g = fpb(a, b);
    const [x, y] = pilihAcak(acak, [['cokelat', 'permen'], ['kurma', 'kue nastar'], ['buku tulis', 'pensil']] as const);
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
    };
  },
  'fpb-atau-kpk': (acak) => {
    const cerita: [string, 'FPB' | 'KPK', string][] = [
      [`Pita merah ${pilihAcak(acak, [24, 36, 48])} cm dan pita biru ${pilihAcak(acak, [30, 42, 54])} cm dipotong sama panjang tanpa sisa. Berapa panjang potongan terpanjang?`, 'FPB', 'Memotong/membagi menjadi bagian yang sama besar, dan dicari yang TERBESAR → FPB.'],
      [`Ayah ronda tiap ${pilihAcak(acak, [3, 4, 6])} hari, Paman tiap ${pilihAcak(acak, [5, 8, 10])} hari. Hari ini mereka ronda bersama. Kapan bersama lagi?`, 'KPK', 'Kejadian yang berulang lalu bertemu lagi → kelipatan bersama → KPK.'],
      [`Ada ${pilihAcak(acak, [12, 18, 24])} kue lapis dan ${pilihAcak(acak, [30, 36, 42])} kue lumpur. Ingin dibagi rata ke piring sebanyak-banyaknya. Berapa piring?`, 'FPB', 'Membagi rata ke kelompok sebanyak-banyaknya → faktor bersama terbesar → FPB.'],
      [`Lampu A berkedip tiap ${pilihAcak(acak, [4, 6, 8])} detik, lampu B tiap ${pilihAcak(acak, [10, 12, 15])} detik. Kapan keduanya berkedip bersamaan lagi?`, 'KPK', 'Dua jadwal berulang yang dicari kapan bertemu lagi → KPK.'],
      [`Lantai ruang ${pilihAcak(acak, [240, 360])} cm × ${pilihAcak(acak, [300, 420])} cm ingin dipasang ubin persegi sebesar mungkin tanpa memotong ubin. Berapa sisi ubinnya?`, 'FPB', 'Ubin terbesar yang pas di kedua sisi = faktor bersama terbesar → FPB.'],
      [`Rina les renang tiap ${pilihAcak(acak, [6, 9])} hari dan les musik tiap ${pilihAcak(acak, [4, 15])} hari. Setelah berapa hari keduanya jatuh di hari yang sama lagi?`, 'KPK', 'Jadwal berulang yang bertemu lagi → KPK.'],
    ];
    const [tanya, benar, alasan] = pilihAcak(acak, cerita);
    const lain = benar === 'FPB' ? 'KPK' : 'FPB';
    return {
      tanya: `${tanya} Soal ini diselesaikan dengan FPB atau KPK?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan: ['FPB', 'KPK'],
      petunjuk: (j) => (j === lain ? `Tertukar, dan ini sangat sering terjadi! ${alasan}` : null),
      penjelasan: alasan,
      jebakan: true,
    };
  },
} satisfies Record<string, Pembangkit>);
