import { acakBulat, pilihAcak } from '../matematika.ts';
import { kali11, kali5, nikhilam, pecahBiner, pecahNilaiTempat, pembagianMesir, perkalianLuas, ribuan, tabelGanda } from '../dasar-mesir.ts';
import { buatPorogapit, digitDari, namaTempat } from '../kisi-napier.ts';
import { cocokNilai, cocokTeks, kocok, type Cara, type Pembangkit } from './jenis.ts';

const tabelTeks = (b: number, batas: number) => tabelGanda(b, batas).map((r) => `${r.kiri} → ${r.kanan}`).join(', ');

/* ------------------------------------------------------------------ */
/* Cara-cara hitung yang dipakai ulang (juga oleh cara-hitung-lanjut) */
/* ------------------------------------------------------------------ */

const R = ribuan;
const Besar = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** a × d (d satu digit) bersusun, dari satuan ke kiri dengan simpanan. */
export function kaliSatuDigit(a: number, d: number): string[] {
  const digit = digitDari(a).reverse();
  const l = [`Tulis ${R(a)} di atas dan ${d} di bawahnya. Kalikan dari satuan ke kiri.`];
  let simpan = 0;
  digit.forEach((x, k) => {
    const p = x * d + simpan;
    const teks = simpan ? `${x} × ${d} + ${simpan} (simpanan) = ${p}` : `${x} × ${d} = ${p}`;
    if (k === digit.length - 1) l.push(`${Besar(namaTempat(k))}: ${teks}. Tulis ${p}.`);
    else l.push(`${Besar(namaTempat(k))}: ${teks}. Tulis ${p % 10}${p >= 10 ? `, simpan ${Math.floor(p / 10)}` : ''}.`);
    simpan = Math.floor(p / 10);
  });
  l.push(`Hasilnya ${R(a * d)}.`);
  return l;
}

/** a × b bersusun: a dikali tiap digit b, baris digeser sesuai nilai tempat, lalu dijumlah. */
export function bersusun(a: number, b: number): string[] {
  const db = digitDari(b).reverse();
  if (db.length === 1) return kaliSatuDigit(a, b);
  const l = [`Tulis ${R(a)} di atas dan ${R(b)} di bawahnya.`];
  const baris: number[] = [];
  db.forEach((d, k) => {
    const nilai = a * d * 10 ** k;
    baris.push(nilai);
    const geser = k === 0 ? '' : `, ditulis bergeser ${k} tempat ke kiri (nilainya ${R(nilai)})`;
    l.push(`Angka ${namaTempat(k)} ${d}: ${R(a)} × ${d} = ${R(a * d)}${geser}.`);
  });
  l.push(`Jumlahkan barisnya: ${baris.map(R).join(' + ')} = ${R(a * b)}.`);
  return l;
}

/** a × b dengan memecah a per nilai tempat (sifat distributif). */
export function pecahTempat(a: number, b: number): string[] {
  const bag = pecahNilaiTempat(a);
  if (bag.length === 1) {
    const z = String(a).length - 1;
    const depan = a / 10 ** z;
    if (z === 0) return [`${a} × ${R(b)} = ${R(a * b)}.`];
    return [
      `${R(a)} = ${depan} × ${R(10 ** z)}.`,
      `${depan} × ${R(b)} = ${R(depan * b)}.`,
      `Kali ${R(10 ** z)} (tambah ${z} nol): ${R(a * b)}.`,
    ];
  }
  return [
    `Pecah ${R(a)} menurut nilai tempat: ${bag.map(R).join(' + ')}.`,
    ...bag.map((x) => `${R(x)} × ${R(b)} = ${R(x * b)}.`),
    `Jumlahkan: ${bag.map((x) => R(x * b)).join(' + ')} = ${R(a * b)}.`,
  ];
}

/** a × b dengan membulatkan b ke puluhan terdekat, lalu mengoreksi selisihnya. */
export function bulatkan(a: number, b: number): string[] {
  const B = Math.round(b / 10) * 10;
  const s = b - B;
  const kaliB = `${R(a)} × ${R(B)} = ${R(a * B)} (hitung ${R(a)} × ${R(B / 10)} = ${R((a * B) / 10)}, lalu tambah satu nol).`;
  if (s === 0) return [`${R(b)} sudah bilangan bulat puluhan.`, kaliB];
  const t = Math.abs(s);
  return [
    `${R(b)} dekat dengan ${R(B)}: ${R(b)} = ${R(B)} ${s > 0 ? '+' : '−'} ${t}.`,
    kaliB,
    `${R(a)} × ${t} = ${R(a * t)}.`,
    s < 0
      ? `Tadi kelebihan ${t} kelompok, jadi kurangi: ${R(a * B)} − ${R(a * t)} = ${R(a * b)}.`
      : `Tadi kurang ${t} kelompok, jadi tambahkan: ${R(a * B)} + ${R(a * t)} = ${R(a * b)}.`,
  ];
}

/** Langkah porogapit a ÷ b yang diringkas: satu baris per "bagi, kali, kurang". */
export function porogapitRingkas(a: number, b: number): string[] {
  const p = buatPorogapit(a, b);
  const l: string[] = [];
  let awal = '';
  for (const x of p.langkah) {
    if (x.jenis === 'ambil' && x.kolom > 0) l.push(x.teks);
    else if (x.jenis === 'turunkan') awal = `Turunkan ${x.digit}, jadi ${R(x.nilai)}. `;
    else if (x.jenis === 'bagi') {
      const kali = x.hasil * b;
      l.push(
        x.hasil === 0
          ? `${awal}${R(x.nilai)} ÷ ${b}: tidak muat, tulis 0 di atas. Sisa tetap ${R(x.nilai)}.`
          : `${awal}${R(x.nilai)} ÷ ${b} = ${x.hasil} (${b} × ${x.hasil} = ${R(kali)}), tulis ${x.hasil} di atas. Sisa ${R(x.nilai)} − ${R(kali)} = ${R(x.nilai - kali)}.`,
      );
      awal = '';
    }
  }
  l.push(`Angka di atas dibaca: ${R(p.hasil)}${p.sisa ? `, sisa ${p.sisa}` : ', tanpa sisa'}.`);
  return l;
}

/** a ÷ b dengan mengurangi kelompok b sebanyak mungkin, mulai dari kelompok besar. */
export function kurangiKelompok(a: number, b: number): string[] {
  const q = Math.floor(a / b);
  const bag = q > 0 ? pecahNilaiTempat(q) : [];
  const l = [`Ambil kelompok ${b} sebanyak mungkin dari ${R(a)}, mulai dari kelompok yang besar.`];
  let sisa = a;
  for (const x of bag) {
    l.push(`${R(x)} kelompok: ${b} × ${R(x)} = ${R(b * x)}. Sisa ${R(sisa)} − ${R(b * x)} = ${R(sisa - b * x)}.`);
    sisa -= b * x;
  }
  const total = bag.length > 1 ? `${bag.map(R).join(' + ')} = ${R(q)}` : R(q);
  l.push(`Banyak kelompok: ${total}${sisa ? `, sisa ${sisa} (kurang dari ${b})` : ', sisa 0'}.`);
  return l;
}

/** Cara trik dekat 100 (a, b di bawah 100). */
function caraDekat100(a: number, b: number): Cara[] {
  const t = nikhilam(a, b, 100);
  const sa = -t.da;
  const sb = -t.db;
  return [
    {
      judul: 'Trik Nikhilam (dekat 100)',
      langkah: [
        `Selisih dari 100: ${a} kurang ${sa}, ${b} kurang ${sb}.`,
        `Bagian kiri (silang): ${a} − ${sb} = ${t.kiri}. (Bisa juga ${b} − ${sa} = ${t.kiri}.)`,
        `Bagian kanan: ${sa} × ${sb} = ${t.kanan}, ditulis dua angka: ${t.kananTeks}.`,
        `Gabungkan: ${t.kiri}|${t.kananTeks} = ${R(t.hasil)}.`,
      ],
    },
    {
      judul: 'Kali 100 lalu kurangi',
      langkah: [
        `${b} = 100 − ${sb}, jadi ${a} × ${b} = ${a} × 100 − ${a} × ${sb}.`,
        `${a} × 100 = ${R(a * 100)}.`,
        `${a} × ${sb} = ${R(a * sb)}.`,
        `${R(a * 100)} − ${R(a * sb)} = ${R(t.hasil)}.`,
      ],
    },
    { judul: 'Bersusun biasa', langkah: bersusun(a, b) },
  ];
}

/** Cara perkalian 11 (n dua digit). */
function caraKali11(n: number): Cara[] {
  const t = kali11(n);
  const trik = t.simpan
    ? [
        `Pisahkan ${t.puluhan} dan ${t.satuan}: ${t.puluhan} _ ${t.satuan}.`,
        `Jumlahkan keduanya: ${t.puluhan} + ${t.satuan} = ${t.jumlah}. Dua angka!`,
        `Tulis ${t.tengah} di tengah dan simpan 1 ke depan: ${t.puluhan} + 1 = ${t.depan}.`,
        `Hasilnya ${t.depan}|${t.tengah}|${t.satuan} = ${R(t.hasil)}.`,
      ]
    : [
        `Pisahkan ${t.puluhan} dan ${t.satuan}: ${t.puluhan} _ ${t.satuan}.`,
        `Isi tengahnya dengan jumlah keduanya: ${t.puluhan} + ${t.satuan} = ${t.jumlah}.`,
        `Hasilnya ${t.puluhan}|${t.jumlah}|${t.satuan} = ${R(t.hasil)}.`,
      ];
  return [
    { judul: 'Trik sisipkan jumlah', langkah: trik },
    {
      judul: 'Kali 10 lalu tambah sekali lagi',
      langkah: [`11 = 10 + 1, jadi ${n} × 11 = ${n} × 10 + ${n}.`, `${n} × 10 = ${n * 10}.`, `${n * 10} + ${n} = ${R(t.hasil)}.`],
    },
    { judul: 'Bersusun biasa', langkah: bersusun(n, 11) },
  ];
}

/** Perkalian cara Mesir a × b. */
function langkahMesir(a: number, b: number): string[] {
  const bagian = pecahBiner(a);
  const l = [`Gandakan terus: ${tabelTeks(b, a)}.`];
  if (bagian.length === 1) {
    l.push(`${a} tepat ada di kolom kiri, jadi langsung baca kolom kanannya: ${R(a * b)}.`);
    return l;
  }
  l.push(`${a} = ${bagian.join(' + ')}, jadi ambil baris ${bagian.join(', ')}.`);
  l.push(`Jumlahkan kolom kanannya: ${bagian.map((k) => R(k * b)).join(' + ')} = ${R(a * b)}.`);
  return l;
}

/** Pembangkit soal bab "cara-hitung". Kunci = nama yang dipakai di <Latihan jenis="..." />. */
export const soal: Record<string, Pembangkit> = {
  // ---------- perkalian-luas ----------
  // Jebakan: hanya mengalikan puluhan×puluhan dan satuan×satuan (23×14 → 200 + 12 = 212).
  'perkalian-luas': (acak) => {
    const a = acakBulat(acak, 12, 49);
    const b = acakBulat(acak, 11, 29);
    const { kolom, baris, kotak, hasil } = perkalianLuas(a, b);
    const salah = kolom[0] * baris[0] + (kolom[1] ?? 0) * (baris[1] ?? 0);
    return {
      tanya: `Hitung ${a} × ${b} dengan cara kotak.`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) =>
        Number(m) === salah && salah !== hasil
          ? `Sepertinya kamu hanya menghitung 2 kotak. Ada 4 kotak: ${kotak.flat().join(' + ')}. Jangan lupa kotak "silang"-nya!`
          : null,
      penjelasan: `${a} = ${kolom.join(' + ')} dan ${b} = ${baris.join(' + ')}. Luas kotak: ${kotak.flat().join(' + ')} = ${hasil}.`,
      jebakan: salah !== hasil,
      cara: [
        {
          judul: 'Cara kotak',
          langkah: [
            `Pecah kedua bilangan: ${a} = ${kolom.join(' + ')} dan ${b} = ${baris.join(' + ')}.`,
            `Buat ${kotak.flat().length} kotak dan hitung luas masing-masing: ${baris.flatMap((y) => kolom.map((x) => `${x} × ${y} = ${R(x * y)}`)).join(', ')}.`,
            `Jumlahkan semua kotak: ${kotak.flat().map(R).join(' + ')} = ${R(hasil)}.`,
          ],
        },
        { judul: 'Bersusun biasa', langkah: bersusun(a, b) },
        { judul: 'Bulatkan lalu koreksi', langkah: bulatkan(a, b) },
      ],
    };
  },
  'perkalian-luas-kotak': (acak) => {
    const a = acakBulat(acak, 2, 9) * 10 + acakBulat(acak, 1, 9);
    const b = acakBulat(acak, 1, 9) * 10 + acakBulat(acak, 1, 9);
    const { kolom, baris } = perkalianLuas(a, b);
    const i = acakBulat(acak, 0, 1);
    const j = acakBulat(acak, 0, 1);
    const x = kolom[i];
    const y = baris[j];
    const luas = x * y;
    const zx = String(x).length - 1;
    const zy = String(y).length - 1;
    const dx = x / 10 ** zx;
    const dy = y / 10 ** zy;
    const z = zx + zy;
    const urai = (d: number, n: number) => (n ? `${d} × ${10 ** n}` : String(d));
    const cara: Cara[] = [
      {
        judul: 'Kali angka depan, tambah nol',
        langkah: [
          `Kalikan angka depannya: ${dx} × ${dy} = ${dx * dy}.`,
          z > 0
            ? `${x} dan ${y} punya ${z} nol, jadi tambahkan ${z} nol di belakang ${dx * dy}: ${R(luas)}.`
            : `Tidak ada nol yang perlu ditambahkan, jadi luasnya ${luas}.`,
        ],
      },
    ];
    if (z > 0)
      cara.push({
        judul: 'Uraikan jadi kali 10',
        langkah: [
          `${x} × ${y} = ${urai(dx, zx)} × ${urai(dy, zy)}.`,
          `Urutan perkalian boleh ditukar: (${dx} × ${dy}) × ${R(10 ** z)} = ${dx * dy} × ${R(10 ** z)}.`,
          `${dx * dy} × ${R(10 ** z)} = ${R(luas)}.`,
        ],
      });
    const kecil = Math.min(x, y);
    const besar = Math.max(x, y);
    if (kecil < 10)
      cara.push({
        judul: 'Penjumlahan berulang',
        langkah: [`${besar} × ${kecil} artinya ${kecil} kelompok berisi ${besar}.`, `${Array(kecil).fill(besar).join(' + ')} = ${R(luas)}.`],
      });
    return {
      tanya: `Pada cara kotak untuk ${a} × ${b}, ada kotak berukuran ${kolom[i]} × ${baris[j]}. Berapa luas kotak itu?`,
      jawab: String(luas),
      cocok: cocokNilai(luas),
      penjelasan: `${kolom[i]} × ${baris[j]} = ${luas}. Trik: kalikan angka depannya, lalu tambahkan nol sebanyak nol di kedua bilangan.`,
      cara,
    };
  },

  // ---------- perkalian-mesir ----------
  'perkalian-mesir': (acak) => {
    const a = acakBulat(acak, 11, 31);
    const b = acakBulat(acak, 6, 25);
    const bagian = pecahBiner(a);
    const hasil = a * b;
    return {
      tanya: `Juru tulis Mesir menghitung ${a} × ${b}. Tabelnya: ${tabelTeks(b, a)}. Karena ${a} = ${bagian.join(' + ')}, berapa ${a} × ${b}?`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      penjelasan: `Ambil baris ${bagian.join(', ')}: ${bagian.map((k) => k * b).join(' + ')} = ${hasil}.`,
      cara: [
        { judul: 'Cara Mesir (gandakan)', langkah: langkahMesir(a, b) },
        { judul: 'Pecah per nilai tempat', langkah: pecahTempat(a, b) },
        { judul: 'Bersusun biasa', langkah: bersusun(b, a) },
      ],
    };
  },
  // Jebakan: memakai baris yang sama dua kali (8 + 2 + 2 + 1) atau baris yang tidak ada.
  'perkalian-mesir-pecah': (acak) => {
    const a = pilihAcak(acak, [11, 13, 19, 21, 22, 25, 26, 27] as const);
    const benar = pecahBiner(a).join(' + ');
    // Pengecoh: satu baris dipecah jadi dua baris kembar (mis. 4 → 2 + 2).
    const p = pecahBiner(a);
    const idx = p.findIndex((x) => x >= 2);
    const kembar = [...p.slice(0, idx), p[idx] / 2, p[idx] / 2, ...p.slice(idx + 1)].join(' + ');
    const kurang = p.slice(0, -1).join(' + ') || '1';
    const pakai3 = `${a - 3} + 3`;
    const pilihan = kocok(acak, [...new Set([benar, kembar, kurang, pakai3])]);
    return {
      tanya: `Pada cara Mesir, ${a} harus disusun dari baris 1, 2, 4, 8, 16, … dan setiap baris hanya boleh dipakai SEKALI. Mana yang benar?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan,
      petunjuk: (m) => {
        if (m === kembar) return `Jumlahnya memang ${a}, tapi ada baris yang dipakai dua kali. Gabungkan ${p[idx] / 2} + ${p[idx] / 2} menjadi baris ${p[idx]}.`;
        if (m === pakai3) return `Tidak ada baris 3 di tabel Mesir. Barisnya hanya hasil menggandakan: 1, 2, 4, 8, 16, …`;
        if (m === kurang) return `Coba jumlahkan: hasilnya belum ${a}.`;
        return null;
      },
      penjelasan: `${a} = ${benar}. Setiap bilangan bulat bisa disusun dari 1, 2, 4, 8, … masing-masing sekali (itulah bilangan biner: ${a} = ${a.toString(2)} dalam biner).`,
      jebakan: true,
      cara: [
        {
          judul: 'Ambil baris terbesar dulu',
          langkah: [
            ...p.map((x, k) => {
              const sisa = a - p.slice(0, k).reduce((t, v) => t + v, 0);
              return `Baris terbesar yang muat di ${sisa}: ${x}. Sisa ${sisa} − ${x} = ${sisa - x}.`;
            }),
            `Sisanya 0, jadi ${a} = ${benar}. Setiap baris terpakai sekali.`,
          ],
        },
        {
          judul: 'Bagi 2 berulang (biner)',
          langkah: [
            'Bagi 2 terus. Sisa 1 berarti barisnya dipakai, sisa 0 berarti tidak.',
            ...Array.from({ length: a.toString(2).length }, (_, k) => {
              const n = a >> k;
              return `${n} ÷ 2 = ${n >> 1} sisa ${n % 2} → baris ${2 ** k} ${n % 2 ? 'dipakai' : 'tidak dipakai'}.`;
            }),
            `Baris yang dipakai: ${[...p].reverse().join(', ')}. Jadi ${a} = ${benar}.`,
          ],
        },
        {
          judul: 'Cek setiap pilihan',
          langkah: [
            `${benar}: jumlahnya ${a}, semua baris ada di tabel dan tidak ada yang kembar ✓.`,
            `${kembar}: jumlahnya ${a}, tapi baris ${p[idx] / 2} dipakai dua kali ✗.`,
            `${kurang}: jumlahnya baru ${p.slice(0, -1).reduce((t, v) => t + v, 0) || 1}, belum ${a} ✗.`,
            `${pakai3}: tidak ada baris 3 di tabel Mesir ✗.`,
          ],
        },
      ],
    };
  },

  // ---------- pembagian-mesir ----------
  // Jebakan: menjawab dengan kolom kanan, padahal hasil bagi ada di kolom kiri.
  'pembagian-mesir': (acak) => {
    const d = acakBulat(acak, 3, 12);
    const q = acakBulat(acak, 5, 23);
    const n = d * q;
    const r = pembagianMesir(n, d);
    const dipilih = r.baris.filter((_, i) => r.dicentang[i]);
    return {
      tanya: `Bagi ${n} ÷ ${d} cara Mesir. Gandakan ${d}: ${r.baris.map((x) => `${x.kiri} → ${x.kanan}`).join(', ')}. Pilih baris kanan yang jumlahnya ${n}. Berapa hasil baginya?`,
      jawab: String(r.hasilBagi),
      cocok: cocokNilai(r.hasilBagi),
      petunjuk: (m) =>
        Number(m) === n ? `${n} itu jumlah kolom KANAN (yang dibagi). Hasil bagi ada di kolom KIRI: jumlahkan angka kiri baris yang kamu pilih.` : null,
      penjelasan: `Baris kanan ${dipilih.map((x) => x.kanan).join(' + ')} = ${n}. Kolom kirinya ${dipilih.map((x) => x.kiri).join(' + ')} = ${r.hasilBagi}. Jadi ${n} ÷ ${d} = ${r.hasilBagi}.`,
      jebakan: true,
      cara: [
        {
          judul: 'Cara Mesir (gandakan pembagi)',
          langkah: [
            `Gandakan ${d}: ${r.baris.map((x) => `${x.kiri} → ${x.kanan}`).join(', ')}.`,
            `Mulai dari baris terbesar, ambil kolom kanan selama jumlahnya tidak melewati ${n}: ${dipilih.map((x) => x.kanan).join(' + ')} = ${n}.`,
            `Jumlahkan kolom KIRI baris-baris itu: ${dipilih.map((x) => x.kiri).join(' + ')} = ${r.hasilBagi}.`,
          ],
        },
        { judul: 'Porogapit', langkah: porogapitRingkas(n, d) },
        {
          judul: 'Cek dengan perkalian',
          langkah: [
            `Pembagian adalah kebalikan perkalian: cari bilangan yang jika dikali ${d} hasilnya ${n}.`,
            `${d} × ${r.hasilBagi} = ${n} ✓.`,
            `Jadi ${n} ÷ ${d} = ${r.hasilBagi}.`,
          ],
        },
      ],
    };
  },
  'pembagian-mesir-sisa': (acak) => {
    const d = acakBulat(acak, 3, 9);
    const q = acakBulat(acak, 5, 20);
    const s = acakBulat(acak, 1, d - 1);
    const n = d * q + s;
    const r = pembagianMesir(n, d);
    const dipilih = r.baris.filter((_, i) => r.dicentang[i]);
    return {
      tanya: `${n} ÷ ${d} cara Mesir: tabelnya ${r.baris.map((x) => `${x.kiri} → ${x.kanan}`).join(', ')}. Ambil baris kanan sebanyak mungkin tanpa melewati ${n}. Berapa SISA-nya?`,
      jawab: String(r.sisa),
      cocok: cocokNilai(r.sisa),
      petunjuk: (m) => (Number(m) === r.hasilBagi ? `${r.hasilBagi} itu hasil baginya. Sisa = ${n} dikurangi jumlah kolom kanan yang terpilih.` : null),
      penjelasan: `Baris kanan ${dipilih.map((x) => x.kanan).join(' + ')} = ${n - r.sisa}. Sisa ${n} − ${n - r.sisa} = ${r.sisa}. Jadi ${n} ÷ ${d} = ${r.hasilBagi} sisa ${r.sisa}.`,
      cara: [
        {
          judul: 'Cara Mesir (gandakan pembagi)',
          langkah: [
            `Gandakan ${d}: ${r.baris.map((x) => `${x.kiri} → ${x.kanan}`).join(', ')}.`,
            `Mulai dari baris terbesar, ambil kolom kanan selama tidak melewati ${n}: ${dipilih.map((x) => x.kanan).join(' + ')} = ${n - r.sisa}.`,
            `Sisa = ${n} − ${n - r.sisa} = ${r.sisa}. (Hasil baginya ${dipilih.map((x) => x.kiri).join(' + ')} = ${r.hasilBagi}.)`,
          ],
        },
        { judul: 'Porogapit', langkah: porogapitRingkas(n, d) },
        {
          judul: 'Cari kelipatan terdekat',
          langkah: [
            `Cari kelipatan ${d} terbesar yang tidak melewati ${n}: ${d} × ${r.hasilBagi} = ${n - r.sisa}, sedangkan ${d} × ${r.hasilBagi + 1} = ${d * (r.hasilBagi + 1)} sudah terlalu besar.`,
            `Sisa = ${n} − ${n - r.sisa} = ${r.sisa}.`,
          ],
        },
      ],
    };
  },

  // ---------- trik-dekat-sepuluh ----------
  'trik-dekat-sepuluh-100': (acak) => {
    const a = acakBulat(acak, 91, 99);
    const b = acakBulat(acak, 91, 99);
    const t = nikhilam(a, b, 100);
    return {
      tanya: `Pakai trik Nikhilam: ${a} × ${b} = ?`,
      jawab: String(t.hasil),
      cocok: cocokNilai(t.hasil),
      penjelasan: `Selisih dari 100: ${t.da} dan ${t.db}. Silang: ${a} − ${-t.db} = ${t.kiri}. Kali selisih: ${-t.da} × ${-t.db} = ${t.kanan}. Hasil: ${t.kiri}|${t.kananTeks} = ${ribuan(t.hasil)}.`,
      cara: caraDekat100(a, b),
    };
  },
  'trik-dekat-sepuluh-10': (acak) => {
    const atas = acak() < 0.5;
    const a = atas ? acakBulat(acak, 11, 15) : acakBulat(acak, 6, 9);
    const b = atas ? acakBulat(acak, 11, 15) : acakBulat(acak, 6, 9);
    const t = nikhilam(a, b, 10);
    const tanda = (x: number) => (x >= 0 ? `+${x}` : String(x));
    return {
      tanya: `Pakai trik Nikhilam dengan basis 10: ${a} × ${b} = ?`,
      jawab: String(t.hasil),
      cocok: cocokNilai(t.hasil),
      penjelasan: `Selisih dari 10: ${tanda(t.da)} dan ${tanda(t.db)}. Silang: ${a} ${tanda(t.db)} = ${t.kiri}, jadi ${t.kiri} puluhan. Kali selisih: ${t.da} × ${t.db} = ${t.kanan}. ${t.kiri} × 10 + ${t.kanan} = ${t.hasil}.`,
      cara: [
        {
          judul: 'Trik Nikhilam (basis 10)',
          langkah: atas
            ? [
                `Selisih dari 10: ${a} lebih ${t.da}, ${b} lebih ${t.db}.`,
                `Silang: ${a} + ${t.db} = ${t.kiri}, artinya ${t.kiri} puluhan = ${t.kiri * 10}.`,
                `Kali selisihnya: ${t.da} × ${t.db} = ${t.kanan}.`,
                `${t.kiri * 10} + ${t.kanan} = ${t.hasil}.`,
              ]
            : [
                `Selisih dari 10: ${a} kurang ${-t.da}, ${b} kurang ${-t.db}.`,
                `Silang: ${a} − ${-t.db} = ${t.kiri}, artinya ${t.kiri} puluhan = ${t.kiri * 10}.`,
                `Kali selisihnya: ${-t.da} × ${-t.db} = ${t.kanan}.`,
                `${t.kiri * 10} + ${t.kanan} = ${t.hasil}.`,
              ],
        },
        atas
          ? {
              judul: 'Pecah jadi 10 + sisanya',
              langkah: [`${b} = 10 + ${b - 10}, jadi ${a} × ${b} = ${a} × 10 + ${a} × ${b - 10}.`, `${a} × 10 = ${a * 10} dan ${a} × ${b - 10} = ${a * (b - 10)}.`, `${a * 10} + ${a * (b - 10)} = ${t.hasil}.`],
            }
          : {
              judul: 'Kali 10 lalu kurangi',
              langkah: [`${b} = 10 − ${10 - b}, jadi ${a} × ${b} = ${a} × 10 − ${a} × ${10 - b}.`, `${a} × 10 = ${a * 10} dan ${a} × ${10 - b} = ${a * (10 - b)}.`, `${a * 10} − ${a * (10 - b)} = ${t.hasil}.`],
            },
        atas
          ? { judul: 'Bersusun biasa', langkah: bersusun(a, b) }
          : {
              judul: 'Penjumlahan berulang',
              langkah: [`${a} × ${b} artinya ${a} kelompok berisi ${b}.`, `${Array(a).fill(b).join(' + ')} = ${t.hasil}.`],
            },
      ],
    };
  },
  // Jebakan: bagian kanan harus dua digit (97 × 98 = 95|06, bukan 956).
  'trik-dekat-sepuluh-tempel': (acak) => {
    const [da, db] = pilihAcak(acak, [[1, 2], [1, 3], [2, 3], [2, 4], [1, 5], [3, 3], [1, 8], [1, 9], [3, 2], [2, 2]] as const);
    const a = 100 - da;
    const b = 100 - db;
    const t = nikhilam(a, b, 100);
    const salah = Number(`${t.kiri}${t.kanan}`);
    return {
      tanya: `${a} × ${b} = ? (pakai trik dekat 100)`,
      jawab: String(t.hasil),
      cocok: cocokNilai(t.hasil),
      petunjuk: (m) =>
        Number(m) === salah
          ? `Hampir! Basis 100 punya dua nol, jadi bagian kanan harus DUA angka: ${t.kanan} ditulis ${t.kananTeks}. Hasilnya ${t.kiri}|${t.kananTeks}.`
          : null,
      penjelasan: `${a} − ${db} = ${t.kiri}; ${da} × ${db} = ${t.kanan} → ditulis ${t.kananTeks}. Hasil ${t.kiri} × 100 + ${t.kanan} = ${ribuan(t.hasil)}.`,
      jebakan: true,
      cara: caraDekat100(a, b),
    };
  },

  // ---------- trik-cepat ----------
  'trik-cepat-5': (acak) => {
    const n = acak() < 0.5 ? acakBulat(acak, 12, 99) : acakBulat(acak, 101, 480);
    const t = kali5(n);
    return {
      tanya: `${n} × 5 = ?`,
      jawab: String(t.hasil),
      cocok: cocokNilai(t.hasil),
      penjelasan: `Kali 10 dulu: ${ribuan(t.kaliSepuluh)}. Lalu bagi 2: ${ribuan(t.hasil)}. (Karena 5 = 10 ÷ 2.)`,
      cara: [
        {
          judul: 'Kali 10, lalu bagi 2',
          langkah: [`5 = 10 ÷ 2, jadi kalikan 10 dulu: ${n} × 10 = ${R(t.kaliSepuluh)}.`, `Lalu bagi 2: ${R(t.kaliSepuluh)} ÷ 2 = ${R(t.hasil)}.`],
        },
        {
          judul: 'Bagi 2 dulu, lalu kali 10',
          langkah:
            n % 2 === 0
              ? [`${n} genap, jadi bagi 2 dulu: ${n} ÷ 2 = ${n / 2}.`, `Lalu kali 10 (tambah satu nol): ${n / 2} × 10 = ${R(t.hasil)}.`]
              : [`Bagi 2 dulu: ${n} ÷ 2 = ${(n - 1) / 2},5.`, `Lalu kali 10 (geser koma satu tempat ke kanan): ${(n - 1) / 2},5 × 10 = ${R(t.hasil)}.`],
        },
        { judul: 'Bersusun biasa', langkah: kaliSatuDigit(n, 5) },
      ],
    };
  },
  'trik-cepat-9': (acak) => {
    const n = acakBulat(acak, 12, 99);
    const hasil = 9 * n;
    return {
      tanya: `${n} × 9 = ? (petunjuk: kali 10, lalu kurangi sekali)`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) => (Number(m) === 10 * n ? `${n} × 10 = ${10 * n}. Itu kelebihan satu kelompok. Kurangi ${n} sekali lagi.` : null),
      penjelasan: `${n} × 9 = ${n} × 10 − ${n} = ${10 * n} − ${n} = ${hasil}.`,
      cara: [
        {
          judul: 'Kali 10 lalu kurangi sekali',
          langkah: [`9 = 10 − 1, jadi ${n} × 9 = ${n} × 10 − ${n}.`, `${n} × 10 = ${10 * n}.`, `${10 * n} − ${n} = ${hasil}.`],
        },
        { judul: 'Pecah per nilai tempat', langkah: pecahTempat(n, 9) },
        { judul: 'Bersusun biasa', langkah: kaliSatuDigit(n, 9) },
      ],
    };
  },
  'trik-cepat-11': (acak) => {
    let n = acakBulat(acak, 10, 99);
    while (kali11(n).simpan) n = acakBulat(acak, 10, 99);
    const t = kali11(n);
    return {
      tanya: `${n} × 11 = ?`,
      jawab: String(t.hasil),
      cocok: cocokNilai(t.hasil),
      penjelasan: `Tulis ${t.puluhan} _ ${t.satuan}, isi tengahnya dengan ${t.puluhan} + ${t.satuan} = ${t.jumlah}. Hasilnya ${t.hasil}.`,
      cara: caraKali11(n),
    };
  },
  // Jebakan: lupa menyimpan saat jumlah digit ≥ 10 (78 × 11 → 7158).
  'trik-cepat-11-simpan': (acak) => {
    let n = acakBulat(acak, 29, 99);
    while (!kali11(n).simpan) n = acakBulat(acak, 29, 99);
    const t = kali11(n);
    return {
      tanya: `${n} × 11 = ?`,
      jawab: String(t.hasil),
      cocok: cocokNilai(t.hasil),
      petunjuk: (m) =>
        Number(m) === t.tanpaSimpan
          ? `${t.puluhan} + ${t.satuan} = ${t.jumlah}, dua angka! Tulis ${t.tengah} di tengah dan SIMPAN 1 ke depan: ${t.puluhan} + 1 = ${t.depan}.`
          : null,
      penjelasan: `${t.puluhan} + ${t.satuan} = ${t.jumlah}. Tulis ${t.tengah} di tengah, simpan 1 ke depan: ${t.depan}|${t.tengah}|${t.satuan} = ${t.hasil}.`,
      jebakan: true,
      cara: caraKali11(n),
    };
  },
};
