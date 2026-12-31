import { acakBulat, pilihAcak } from '../matematika.ts';
import { bagiRata } from '../dasar-mesir.ts';
import { cocokNilai, cocokTeks, kocok, type Pembangkit } from './jenis.ts';

const BENDA = [
  { wadah: 'kotak', isi: 'donat' },
  { wadah: 'piring', isi: 'pempek' },
  { wadah: 'plastik', isi: 'onde-onde' },
  { wadah: 'baris kursi', isi: 'kursi' },
  { wadah: 'rak', isi: 'buku' },
  { wadah: 'tusuk', isi: 'potong sate' },
] as const;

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
    };
  },
};
