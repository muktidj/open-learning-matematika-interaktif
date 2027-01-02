import { acakBulat, pilihAcak } from '../matematika.ts';
import { bagiRata } from '../dasar-mesir.ts';
import { cocokNilai, cocokTeks, kocok, type Cara, type Pembangkit } from './jenis.ts';

const BENDA = [
  { wadah: 'kotak', isi: 'donat' },
  { wadah: 'piring', isi: 'pempek' },
  { wadah: 'plastik', isi: 'onde-onde' },
  { wadah: 'baris kursi', isi: 'kursi' },
  { wadah: 'rak', isi: 'buku' },
  { wadah: 'tusuk', isi: 'potong sate' },
] as const;

/** Jumlah berantai: 3 kali 4 → "4 → 8 → 12". */
const berantai = (kali: number, isi: number) => Array.from({ length: kali }, (_, i) => isi * (i + 1)).join(' → ');

/** Tulis isi + isi + … (kali suku). */
const jumlahUlang = (kali: number, isi: number) => Array(kali).fill(isi).join(' + ');

/** a × b dipecah jadi dua perkalian yang lebih mudah (a, b ≥ 2). */
function pecahKali(a: number, b: number): string[] {
  if (b >= 6) {
    return [`Pecah ${b} menjadi 5 + ${b - 5}.`, `${a} × 5 = ${a * 5} dan ${a} × ${b - 5} = ${a * (b - 5)}.`, `Jumlahkan: ${a * 5} + ${a * (b - 5)} = ${a * b}.`];
  }
  if (a >= 6) {
    return [`Pecah ${a} menjadi 5 + ${a - 5}.`, `5 × ${b} = ${5 * b} dan ${a - 5} × ${b} = ${(a - 5) * b}.`, `Jumlahkan: ${5 * b} + ${(a - 5) * b} = ${a * b}.`];
  }
  return [`Pecah ${a} menjadi 2 + ${a - 2}.`, `2 × ${b} = ${2 * b} dan ${a - 2} × ${b} = ${(a - 2) * b}.`, `Jumlahkan: ${2 * b} + ${(a - 2) * b} = ${a * b}.`];
}

/** Rantai pengurangan berulang n − k − k … sampai < k. */
const kurangUlang = (n: number, k: number) => {
  const l = [n];
  while (l[l.length - 1] >= k) l.push(l[l.length - 1] - k);
  return l;
};

/** "20 − 6 = 14, 14 − 6 = 8, 8 − 6 = 2". */
const rantaiKurang = (n: number, k: number) =>
  kurangUlang(n, k)
    .slice(0, -1)
    .map((x) => `${x} − ${k} = ${x - k}`)
    .join(', ');

/** Pembangkit soal bab "dasar". Kunci = nama yang dipakai di <Latihan jenis="..." />. */
export const soal: Record<string, Pembangkit> = {
  'perkalian-dasar-ulang': (acak) => {
    const kali = acakBulat(acak, 3, 6);
    const b = acakBulat(acak, 2, 9);
    const hasil = kali * b;
    return {
      tanya: `${Array(kali).fill(b).join(' + ')} = ${kali} × ${b} = ?`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) =>
        Number(m) === kali + b ? `${kali} × ${b} bukan ${kali} + ${b}. Artinya ada ${kali} kelompok, masing-masing berisi ${b}.` : null,
      penjelasan: `Ada ${kali} kali angka ${b}. Jumlahkan: ${Array.from({ length: kali }, (_, i) => b * (i + 1)).join(' → ')}. Jadi ${kali} × ${b} = ${hasil}.`,
      cara: [
        {
          judul: 'Penjumlahan berulang',
          langkah: [`${kali} × ${b} artinya ada ${kali} kali angka ${b}.`, `Jumlahkan satu per satu: ${berantai(kali, b)}.`, `Jadi ${kali} × ${b} = ${hasil}.`],
        },
        { judul: 'Pecah jadi bagian mudah', langkah: [...pecahKali(kali, b), `Jadi ${kali} × ${b} = ${hasil}.`] },
        {
          judul: 'Balik urutan',
          langkah: [
            `Urutan perkalian boleh ditukar: ${kali} × ${b} = ${b} × ${kali}.`,
            `${b} × ${kali} = ${jumlahUlang(b, kali)}: ${berantai(b, kali)}.`,
            `Hasilnya sama: ${hasil}.`,
          ],
        },
      ],
    };
  },
  'perkalian-dasar-cerita': (acak) => {
    const { wadah, isi } = pilihAcak(acak, BENDA);
    const k = acakBulat(acak, 3, 9);
    const n = acakBulat(acak, 4, 9);
    const hasil = k * n;
    return {
      tanya: `Ada ${k} ${wadah}. Setiap ${wadah} berisi ${n} ${isi}. Berapa banyak ${isi} semuanya?`,
      jawab: `${hasil} ${isi}`,
      cocok: cocokNilai(hasil),
      petunjuk: (m) => (Number(m) === k + n ? `Itu ${k} + ${n}. Coba bayangkan ${k} ${wadah} yang masing-masing berisi ${n}.` : null),
      penjelasan: `${k} kelompok berisi ${n}: ${k} × ${n} = ${hasil}.`,
      format: 'jawab dengan angka saja',
      pahami: {
        diketahui: [`Ada ${k} ${wadah}.`, `Setiap ${wadah} berisi ${n} ${isi}.`],
        ditanya: `Banyak ${isi} semuanya.`,
      },
      cara: [
        {
          judul: 'Kelompok sama besar',
          langkah: [`Ada ${k} kelompok (${wadah}), masing-masing berisi ${n}.`, `Kelompok sama besar dihitung dengan perkalian: ${k} × ${n} = ${hasil}.`, `Jadi, ada ${hasil} ${isi} semuanya.`],
        },
        {
          judul: 'Penjumlahan berulang',
          langkah: [`Jumlahkan isi setiap ${wadah}: ${jumlahUlang(k, n)}.`, `Hitung bertahap: ${berantai(k, n)}.`, `Jadi, ada ${hasil} ${isi} semuanya.`],
        },
        { judul: 'Pecah jadi bagian mudah', langkah: [...pecahKali(k, n), `Jadi, ada ${hasil} ${isi} semuanya.`] },
      ],
    };
  },
  // Jebakan: "perkalian selalu membuat lebih besar". Kali 0 dan kali 1 tidak membuat lebih besar.
  'perkalian-dasar-nol-satu': (acak) => {
    const n = acakBulat(acak, 4, 99);
    const nol = acak() < 0.5;
    const tukar = acak() < 0.5;
    const pengali = nol ? 0 : 1;
    const hasil = n * pengali;
    const tanya = tukar ? `${pengali} × ${n} = ?` : `${n} × ${pengali} = ?`;
    return {
      tanya,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) => {
        const x = Number(m);
        if (nol && x === n) return `Kali 0 artinya 0 kelompok (atau kelompok yang kosong). Tidak ada apa-apa yang dihitung, jadi hasilnya 0.`;
        if (!nol && (x === n + 1 || x === 2 * n)) return `Kali 1 artinya hanya 1 kelompok berisi ${n}. Bilangannya tidak bertambah: tetap ${n}.`;
        return null;
      },
      penjelasan: nol
        ? `Berapa pun bilangannya, dikali 0 hasilnya 0. Jadi perkalian tidak selalu membuat bilangan lebih besar!`
        : `Dikali 1, bilangan tetap sama. Perkalian tidak selalu membuat bilangan lebih besar.`,
      jebakan: true,
      cara: nol
        ? [
            {
              judul: 'Penjumlahan berulang',
              langkah: tukar
                ? [`0 × ${n} artinya 0 kelompok berisi ${n}.`, `Tidak ada kelompok, jadi tidak ada yang dijumlahkan.`, `Hasilnya 0.`]
                : [`${n} × 0 artinya ${n} kelompok yang masing-masing berisi 0.`, `0 + 0 + 0 + … (sebanyak ${n} kali) tetap 0.`, `Hasilnya 0.`],
            },
            {
              judul: 'Susunan titik (array)',
              langkah: [
                `Bayangkan titik yang disusun ${tukar ? `0 baris × ${n} kolom` : `${n} baris × 0 kolom`}.`,
                `Salah satu ukurannya 0, jadi tidak ada satu titik pun.`,
                `Banyak titik = 0, jadi ${tanya.replace(' = ?', '')} = 0.`,
              ],
            },
            {
              judul: 'Balik urutan',
              langkah: [
                `Urutan perkalian boleh ditukar: ${tukar ? `0 × ${n} = ${n} × 0` : `${n} × 0 = 0 × ${n}`}.`,
                tukar ? `${n} × 0 = ${n} kelompok kosong, isinya 0 semua.` : `0 × ${n} = tidak ada kelompok sama sekali.`,
                `Dari dua arah, hasilnya tetap 0.`,
              ],
            },
          ]
        : [
            {
              judul: 'Penjumlahan berulang',
              langkah: tukar
                ? [`1 × ${n} artinya 1 kelompok berisi ${n}.`, `Hanya ada satu kelompok, jadi tidak ada yang ditambahkan lagi.`, `Hasilnya tetap ${n}.`]
                : [`${n} × 1 artinya ${n} kelompok yang masing-masing berisi 1.`, `1 + 1 + 1 + … (sebanyak ${n} kali) = ${n}.`, `Hasilnya tetap ${n}.`],
            },
            {
              judul: 'Susunan titik (array)',
              langkah: [
                `Bayangkan titik yang disusun ${tukar ? `1 baris × ${n} kolom` : `${n} baris × 1 kolom`}.`,
                `Itu cuma satu deret berisi ${n} titik.`,
                `Banyak titik = ${n}, jadi ${tanya.replace(' = ?', '')} = ${n}.`,
              ],
            },
            {
              judul: 'Balik urutan',
              langkah: [
                `Urutan perkalian boleh ditukar: ${tukar ? `1 × ${n} = ${n} × 1` : `${n} × 1 = 1 × ${n}`}.`,
                tukar ? `${n} × 1 = ${n} kelompok berisi 1, yaitu ${n} buah.` : `1 × ${n} = satu kelompok berisi ${n}.`,
                `Dari dua arah, hasilnya tetap ${n}.`,
              ],
            },
          ],
    };
  },

  'pembagian-dasar-cerita': (acak) => {
    const { wadah, isi } = pilihAcak(acak, BENDA);
    const k = acakBulat(acak, 2, 9);
    const tiap = acakBulat(acak, 2, 9);
    const n = k * tiap;
    return {
      tanya: `Ada ${n} ${isi} dibagi rata ke ${k} ${wadah}. Berapa ${isi} di setiap ${wadah}?`,
      jawab: `${tiap} ${isi}`,
      cocok: cocokNilai(tiap),
      petunjuk: (m) => (Number(m) === n - k ? `Itu ${n} − ${k}. Pembagian adalah membagikan satu-satu sampai habis, bukan mengurangi sekali.` : null),
      penjelasan: `${n} ÷ ${k} = ${tiap}, karena ${k} × ${tiap} = ${n}.`,
      format: 'jawab dengan angka saja',
      pahami: {
        diketahui: [`Ada ${n} ${isi}.`, `${isi[0].toUpperCase() + isi.slice(1)} dibagi rata ke ${k} ${wadah}.`],
        ditanya: `Banyak ${isi} di setiap ${wadah}.`,
      },
      cara: [
        {
          judul: 'Kebalikan perkalian',
          langkah: [
            `${n} ÷ ${k} = ? sama dengan mencari: ${k} × ? = ${n}.`,
            `Lihat tabel perkalian ${k}: ${k} × ${tiap - 1} = ${k * (tiap - 1)} (kurang), ${k} × ${tiap} = ${n} (pas!).`,
            `Jadi, setiap ${wadah} berisi ${tiap} ${isi}.`,
          ],
        },
        {
          judul: 'Bagi rata satu per satu',
          langkah: [
            `Putaran 1: setiap ${wadah} diberi 1 ${isi}. Terpakai ${k}, sisa ${n - k}.`,
            `Ulangi terus. Setiap putaran memakai ${k} ${isi}.`,
            `Sisa setelah tiap putaran: ${kurangUlang(n, k).slice(1).join(' → ')}. Habis setelah ${tiap} putaran.`,
            `Jadi, setiap ${wadah} berisi ${tiap} ${isi}.`,
          ],
        },
        {
          judul: 'Pengurangan berulang',
          langkah: [
            `Kurangi ${k} terus-menerus sampai habis: ${rantaiKurang(n, k)}.`,
            `Banyak pengurangan yang dilakukan = ${tiap} kali.`,
            `Jadi, setiap ${wadah} berisi ${tiap} ${isi}.`,
          ],
        },
      ],
    };
  },
  'pembagian-dasar-sisa': (acak) => {
    const k = acakBulat(acak, 3, 8);
    const tiap = acakBulat(acak, 2, 9);
    const sisaAsli = acakBulat(acak, 1, k - 1);
    const n = k * tiap + sisaAsli;
    const r = bagiRata(n, k)!;
    return {
      tanya: `${n} kelereng dibagi rata ke ${k} anak, setiap anak mendapat sama banyak sebanyak mungkin. Berapa kelereng yang tersisa?`,
      jawab: String(r.sisa),
      cocok: cocokNilai(r.sisa),
      petunjuk: (m) => (Number(m) === r.tiap ? `${r.tiap} itu bagian tiap anak. Yang ditanya sisanya: ${n} − ${k} × ${r.tiap}.` : null),
      penjelasan: `${k} × ${r.tiap} = ${k * r.tiap}, jadi tersisa ${n} − ${k * r.tiap} = ${r.sisa}. Ditulis ${n} ÷ ${k} = ${r.tiap} sisa ${r.sisa}.`,
      pahami: {
        diketahui: [`Ada ${n} kelereng.`, `Dibagi rata ke ${k} anak, sebanyak mungkin.`],
        ditanya: 'Banyak kelereng yang tersisa.',
      },
      cara: [
        {
          judul: 'Kelipatan terdekat',
          langkah: [
            `Cari kelipatan ${k} terbesar yang tidak lebih dari ${n}: ${k} × ${r.tiap} = ${k * r.tiap} (${k} × ${r.tiap + 1} = ${k * (r.tiap + 1)} sudah kebanyakan).`,
            `Setiap anak mendapat ${r.tiap} kelereng, terpakai ${k * r.tiap}.`,
            `Sisa: ${n} − ${k * r.tiap} = ${r.sisa}.`,
            `Jadi, kelereng yang tersisa ada ${r.sisa}.`,
          ],
        },
        {
          judul: 'Pengurangan berulang',
          langkah: [
            `Setiap putaran, ${k} anak masing-masing mendapat 1 kelereng, jadi kurangi ${k}: ${rantaiKurang(n, k)}.`,
            `Sisa ${r.sisa} sudah kurang dari ${k}, tidak cukup untuk satu putaran lagi.`,
            `Jadi, kelereng yang tersisa ada ${r.sisa}.`,
          ],
        },
        {
          judul: 'Cek dengan perkalian',
          langkah: [
            `Tebak: tiap anak ${r.tiap} kelereng, sisa ${r.sisa}.`,
            `Cek: ${k} × ${r.tiap} + ${r.sisa} = ${k * r.tiap} + ${r.sisa} = ${n}. Cocok!`,
            `Sisa ${r.sisa} lebih kecil dari ${k}, jadi memang tidak bisa dibagi lagi.`,
            `Jadi, kelereng yang tersisa ada ${r.sisa}.`,
          ],
        },
      ],
    };
  },
  // Jebakan: pembagian dengan 0.
  'pembagian-dasar-nol': (acak) => {
    const n = acakBulat(acak, 2, 30);
    const nolDibagi = acak() < 0.35;
    const TAK = 'Tidak bisa (tidak terdefinisi)';
    if (nolDibagi) {
      return {
        tanya: `0 ÷ ${n} = ?`,
        jawab: '0',
        cocok: cocokTeks('0'),
        pilihan: kocok(acak, ['0', String(n), TAK]),
        petunjuk: (m) => (m === TAK ? `0 kue dibagi ke ${n} anak itu bisa: setiap anak mendapat 0. Yang tidak bisa adalah membagi DENGAN 0.` : null),
        penjelasan: `${n} × 0 = 0, jadi 0 ÷ ${n} = 0.`,
        jebakan: true,
        cara: [
          {
            judul: 'Kebalikan perkalian',
            langkah: [`0 ÷ ${n} = ? sama dengan mencari: ${n} × ? = 0.`, `${n} × 0 = 0, jadi ? = 0.`, `Jadi 0 ÷ ${n} = 0.`],
          },
          {
            judul: 'Bayangkan membagi kue',
            langkah: [`Ada 0 kue (tidak ada kue) untuk dibagi ke ${n} anak.`, `Setiap anak mendapat 0 kue. Pembagiannya bisa dilakukan, hanya saja tidak ada yang dibagi.`, `Jadi 0 ÷ ${n} = 0.`],
          },
        ],
      };
    }
    return {
      tanya: `${n} ÷ 0 = ?`,
      jawab: TAK,
      cocok: cocokTeks(TAK),
      pilihan: kocok(acak, ['0', String(n), TAK]),
      petunjuk: (m) =>
        m === '0' || m === String(n)
          ? `Coba cek balik: ${m} × 0 = 0, bukan ${n}. Tidak ada bilangan yang dikali 0 menjadi ${n}, jadi pembagian dengan 0 tidak terdefinisi.`
          : null,
      penjelasan: `Membagi ${n} kue ke 0 anak tidak ada artinya, dan tidak ada bilangan yang dikali 0 hasilnya ${n}.`,
      jebakan: true,
      cara: [
        {
          judul: 'Kebalikan perkalian',
          langkah: [
            `${n} ÷ 0 = ? sama dengan mencari: 0 × ? = ${n}.`,
            `Padahal 0 dikali bilangan apa pun hasilnya selalu 0, tidak pernah ${n}.`,
            `Tidak ada jawabannya, jadi ${n} ÷ 0 tidak terdefinisi.`,
          ],
        },
        {
          judul: 'Pengurangan berulang',
          langkah: [
            `Pembagian bisa dilihat sebagai pengurangan berulang: berapa kali 0 bisa dikurangkan dari ${n} sampai habis?`,
            `${n} − 0 = ${n}, lalu ${n} − 0 = ${n} lagi… bilangannya tidak pernah berkurang.`,
            `Tidak pernah habis, jadi tidak ada jawabannya: tidak terdefinisi.`,
          ],
        },
        {
          judul: 'Bayangkan membagi kue',
          langkah: [`Ada ${n} kue yang mau dibagi rata ke 0 anak.`, `Tidak ada anak yang menerima, jadi pertanyaan "tiap anak dapat berapa?" tidak punya arti.`, `Karena itu ${n} ÷ 0 tidak terdefinisi.`],
        },
      ],
    };
  },
  // Jebakan: a ÷ b ≠ b ÷ a.
  'pembagian-dasar-tukar': (acak) => {
    const b = acakBulat(acak, 2, 6);
    const a = b * acakBulat(acak, 2, 6);
    const YA = 'Ya, sama';
    const TIDAK = 'Tidak sama';
    return {
      tanya: `${a} × ${b} sama dengan ${b} × ${a}. Apakah ${a} ÷ ${b} juga sama dengan ${b} ÷ ${a}?`,
      jawab: TIDAK,
      cocok: cocokTeks(TIDAK),
      pilihan: [YA, TIDAK],
      petunjuk: (m) =>
        m === YA ? `${a} kue dibagi ${b} anak: tiap anak dapat ${a / b}. Tapi ${b} kue dibagi ${a} anak: tiap anak dapat kurang dari satu kue!` : null,
      penjelasan: `Perkalian boleh ditukar, pembagian tidak. ${a} ÷ ${b} = ${a / b}, sedangkan ${b} ÷ ${a} hasilnya kurang dari 1.`,
      jebakan: true,
      cara: [
        {
          judul: 'Hitung keduanya',
          langkah: [
            `${a} ÷ ${b} = ${a / b}, karena ${b} × ${a / b} = ${a}.`,
            `${b} ÷ ${a}: yang dibagi (${b}) lebih kecil daripada pembaginya (${a}), jadi hasilnya kurang dari 1, yaitu 1/${a / b}.`,
            `${a / b} dan 1/${a / b} berbeda, jadi tidak sama.`,
          ],
        },
        {
          judul: 'Bayangkan membagi kue',
          langkah: [
            `${a} kue dibagi ke ${b} anak: setiap anak mendapat ${a / b} kue.`,
            `${b} kue dibagi ke ${a} anak: kuenya lebih sedikit daripada anaknya, jadi setiap anak mendapat kurang dari 1 kue.`,
            `Hasilnya berbeda. Pembagian tidak boleh ditukar urutannya.`,
          ],
        },
      ],
    };
  },
};
