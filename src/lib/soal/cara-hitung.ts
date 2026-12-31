import { acakBulat, pilihAcak } from '../matematika.ts';
import { kali11, kali5, nikhilam, pecahBiner, pembagianMesir, perkalianLuas, ribuan, tabelGanda } from '../dasar-mesir.ts';
import { cocokNilai, cocokTeks, kocok, type Pembangkit } from './jenis.ts';

const tabelTeks = (b: number, batas: number) => tabelGanda(b, batas).map((r) => `${r.kiri} → ${r.kanan}`).join(', ');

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
    };
  },
  'perkalian-luas-kotak': (acak) => {
    const a = acakBulat(acak, 2, 9) * 10 + acakBulat(acak, 1, 9);
    const b = acakBulat(acak, 1, 9) * 10 + acakBulat(acak, 1, 9);
    const { kolom, baris } = perkalianLuas(a, b);
    const i = acakBulat(acak, 0, 1);
    const j = acakBulat(acak, 0, 1);
    const luas = kolom[i] * baris[j];
    return {
      tanya: `Pada cara kotak untuk ${a} × ${b}, ada kotak berukuran ${kolom[i]} × ${baris[j]}. Berapa luas kotak itu?`,
      jawab: String(luas),
      cocok: cocokNilai(luas),
      penjelasan: `${kolom[i]} × ${baris[j]} = ${luas}. Trik: kalikan angka depannya, lalu tambahkan nol sebanyak nol di kedua bilangan.`,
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
    };
  },
};
