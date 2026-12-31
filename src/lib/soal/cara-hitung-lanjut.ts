import { acakBulat, pilihAcak } from '../matematika.ts';
import { bacaNapier, buatKisi, buatPorogapit, digitDari, namaTempat, periksaCiri } from '../kisi-napier.ts';
import { cocokNilai, cocokTeks, kocok, type Pembangkit } from './jenis.ts';

const tulisKotak = (kotak: [number, number][]) => kotak.map(([p, s]) => `${p}|${s}`).join(', ');
const bilanganAcak = (acak: () => number, digit: number) => acakBulat(acak, 10 ** (digit - 1), 10 ** digit - 1);
const jumlahDigit = (n: number) => digitDari(n).reduce((x, y) => x + y, 0);

/** Pembangkit soal bab "cara-hitung" (kisi, Napier, porogapit, ciri habis dibagi). */
export const soal: Record<string, Pembangkit> = {
  /* ---------------------------- perkalian kisi ---------------------------- */
  'kisi-hasil': (acak) => {
    const a = bilanganAcak(acak, pilihAcak(acak, [2, 3] as const));
    const b = bilanganAcak(acak, 2);
    const k = buatKisi(a, b);
    return {
      tanya: `Hitung ${a} × ${b} dengan cara kisi.`,
      jawab: String(k.hasil),
      cocok: cocokNilai(k.hasil),
      penjelasan: `Jumlah per diagonal dari kanan bawah: ${k.diagonal.map((d) => `${namaTempat(d.k)} → ${d.ditulis}`).join(', ')}. Dibaca dari kiri atas: ${k.hasil}.`,
    };
  },
  'kisi-diagonal': (acak) => {
    for (;;) {
      const a = bilanganAcak(acak, pilihAcak(acak, [2, 3] as const));
      const b = bilanganAcak(acak, 2);
      const k = buatKisi(a, b);
      const besar = k.diagonal.filter((d) => d.jumlah >= 10);
      if (!besar.length) continue;
      const d = pilihAcak(acak, besar);
      return {
        tanya: `Pada kisi ${a} × ${b}, diagonal ${namaTempat(d.k)} berisi angka ${d.angka.join(', ')}${d.simpananMasuk ? `, ditambah simpanan ${d.simpananMasuk} dari diagonal sebelumnya` : ''}. Angka berapa yang ditulis di ujung diagonal itu?`,
        jawab: String(d.ditulis),
        cocok: cocokNilai(d.ditulis),
        petunjuk: (m) =>
          Number(m) === d.jumlah
            ? `Jumlahnya memang ${d.jumlah}, tapi ujung diagonal hanya memuat satu digit. Tulis ${d.ditulis}, lalu simpan ${d.simpananKeluar} ke diagonal berikutnya.`
            : null,
        penjelasan: `${[...d.angka, ...(d.simpananMasuk ? [d.simpananMasuk] : [])].join(' + ')} = ${d.jumlah}. Tulis ${d.ditulis}, simpan ${d.simpananKeluar}.`,
        jebakan: true,
      };
    }
  },
  'kisi-tempat': (acak) => {
    const k = acakBulat(acak, 0, 3);
    const pilihan = [0, 1, 2, 3].map(namaTempat);
    return {
      tanya: `Dalam perkalian kisi, diagonal ke-${k + 1} dihitung dari pojok kanan bawah mewakili nilai tempat apa?`,
      jawab: namaTempat(k),
      cocok: cocokTeks(namaTempat(k)),
      pilihan,
      penjelasan: `Diagonal paling kanan bawah adalah satuan. Setiap pindah satu diagonal ke kiri atas, nilainya 10 kali lebih besar: satuan, puluhan, ratusan, ribuan.`,
    };
  },

  /* ----------------------------- tulang Napier ---------------------------- */
  'napier-baris': (acak) => {
    const N = bilanganAcak(acak, 3);
    const r = acakBulat(acak, 3, 9);
    const baca = bacaNapier(digitDari(N), r);
    return {
      tanya: `Kamu menyusun tulang ${digitDari(N).join(', ')} lalu membaca baris ${r}. Hasilnya berapa?`,
      jawab: String(baca.hasil),
      cocok: cocokNilai(baca.hasil),
      petunjuk: (m) => (Number(m) === baca.bacaanTempel ? `Jangan hanya menempel angka-angkanya. Angka dalam satu diagonal dijumlah dulu.` : null),
      penjelasan: `Baris ${r} berisi ${tulisKotak(baca.kotak)}. Jumlahkan per diagonal dari kanan (ingat simpanan): ${N} × ${r} = ${baca.hasil}.`,
    };
  },
  'napier-tempel': (acak) => {
    for (;;) {
      const N = bilanganAcak(acak, pilihAcak(acak, [2, 3] as const));
      const r = acakBulat(acak, 3, 9);
      const baca = bacaNapier(digitDari(N), r);
      if (baca.bacaanTempel === baca.hasil) continue;
      return {
        tanya: `Baris ${r} pada tulang ${digitDari(N).join(', ')} berisi kotak ${tulisKotak(baca.kotak)} (puluhan|satuan). Berapa ${N} × ${r}?`,
        jawab: String(baca.hasil),
        cocok: cocokNilai(baca.hasil),
        petunjuk: (m) =>
          Number(m) === baca.bacaanTempel
            ? `Angka-angka itu tidak boleh ditempel begitu saja. Satuan satu kotak dan puluhan kotak di kanannya ada di diagonal yang sama, jadi dijumlah.`
            : null,
        penjelasan: `Dari kanan: ${baca.diagonal
          .filter((d) => d.angka.length)
          .map((d) => `${[...d.angka, ...(d.simpananMasuk ? [d.simpananMasuk] : [])].join('+')} = ${d.jumlah}`)
          .join('; ')}. Hasilnya ${baca.hasil}.`,
        jebakan: true,
      };
    }
  },
  'napier-dua-digit': (acak) => {
    const N = bilanganAcak(acak, 3);
    const p = acakBulat(acak, 2, 9);
    let q = acakBulat(acak, 1, 9);
    if (q === p) q = q === 9 ? 1 : q + 1;
    const X = N * p;
    const Y = N * q;
    const pengali = p * 10 + q;
    return {
      tanya: `Dengan tulang ${N}, baris ${p} menghasilkan ${X} dan baris ${q} menghasilkan ${Y}. Berapa ${N} × ${pengali}?`,
      jawab: String(N * pengali),
      cocok: cocokNilai(N * pengali),
      petunjuk: (m) =>
        Number(m) === X + Y
          ? `Angka ${p} di ${pengali} bernilai ${p} puluhan, jadi hasil baris ${p} harus dikali 10 dulu: ${X} × 10 + ${Y}.`
          : null,
      penjelasan: `${N} × ${pengali} = ${N} × ${p * 10} + ${N} × ${q} = ${X * 10} + ${Y} = ${N * pengali}.`,
      jebakan: true,
    };
  },

  /* ------------------------------- porogapit ------------------------------ */
  'porogapit-hasil': (acak) => {
    const b = pilihAcak(acak, [3, 4, 6, 7, 8, 9, 12, 15] as const);
    const q = acakBulat(acak, 21, 299);
    const a = b * q;
    const p = buatPorogapit(a, b);
    return {
      tanya: `Hitung ${a} ÷ ${b} dengan porogapit.`,
      jawab: String(p.hasil),
      cocok: cocokNilai(p.hasil),
      penjelasan: `Bagi, kali, kurang, turunkan sampai habis. Hasilnya ${p.hasil}. Cek: ${b} × ${p.hasil} = ${a}.`,
    };
  },
  'porogapit-nol': (acak) => {
    const b = acakBulat(acak, 3, 9);
    const q =
      acak() < 0.6
        ? acakBulat(acak, 1, 9) * 100 + acakBulat(acak, 1, 9)
        : acakBulat(acak, 1, 9) * 1000 + acakBulat(acak, 1, 9) * 100 + acakBulat(acak, 1, 9);
    const a = b * q;
    const p = buatPorogapit(a, b);
    const tanpaNol = Number(String(p.hasil).replace(/0/g, ''));
    return {
      tanya: `Hitung ${a} ÷ ${b}.`,
      jawab: String(p.hasil),
      cocok: cocokNilai(p.hasil),
      petunjuk: (m) =>
        Number(m) === tanpaNol
          ? `Ada langkah ketika bilangannya lebih kecil dari ${b}. Di situ ${b} muat 0 kali, dan 0 itu tetap harus ditulis di hasil. Cek: ${b} × ${tanpaNol} = ${b * tanpaNol}, bukan ${a}.`
          : null,
      penjelasan: `${a} ÷ ${b} = ${p.hasil}. Perhatikan angka 0 di tengah hasil. Cek: ${b} × ${p.hasil} = ${a}.`,
      jebakan: true,
    };
  },
  'porogapit-sisa': (acak) => {
    const b = pilihAcak(acak, [6, 8, 12, 15, 24, 30] as const);
    let a = acakBulat(acak, 100, 999);
    if (a % b === 0) a += 1;
    const p = buatPorogapit(a, b);
    const barang = pilihAcak(acak, [
      ['butir telur', 'rak'],
      ['bolu kukus', 'kotak'],
      ['botol air', 'kardus'],
    ] as const);
    if (acak() < 0.5)
      return {
        tanya: `Ada ${a} ${barang[0]} yang dikemas ke ${barang[1]} berisi ${b}. Berapa ${barang[0]} yang tersisa (tidak masuk ${barang[1]} penuh)?`,
        jawab: String(p.sisa),
        cocok: cocokNilai(p.sisa),
        penjelasan: `${a} ÷ ${b} = ${p.hasil} sisa ${p.sisa}, karena ${b} × ${p.hasil} = ${b * p.hasil} dan ${a} − ${b * p.hasil} = ${p.sisa}.`,
        format: 'jawab dengan angka saja',
      };
    return {
      tanya: `Ada ${a} ${barang[0]} yang dikemas ke ${barang[1]} berisi ${b}. Berapa ${barang[1]} yang terisi penuh?`,
      jawab: String(p.hasil),
      cocok: cocokNilai(p.hasil),
      petunjuk: (m) => (Number(m) === p.hasil + 1 ? `${barang[1]} terakhir hanya berisi ${p.sisa}, jadi belum penuh.` : null),
      penjelasan: `${a} ÷ ${b} = ${p.hasil} sisa ${p.sisa}. Jadi ada ${p.hasil} ${barang[1]} penuh.`,
      format: 'jawab dengan angka saja',
    };
  },

  /* --------------------------- ciri habis dibagi -------------------------- */
  'ciri-pilih': (acak) => {
    const d = pilihAcak(acak, [3, 4, 6, 9, 11] as const);
    let benar = bilanganAcak(acak, 3);
    benar -= benar % d;
    if (benar < 100) benar += d * Math.ceil((100 - benar) / d);
    const salah = new Set<number>();
    while (salah.size < 3) {
      const x = benar + acakBulat(acak, -40, 40);
      if (x >= 100 && x % d !== 0) salah.add(x);
    }
    const pilihan = kocok(acak, [benar, ...salah].map(String));
    const c = periksaCiri(String(benar)).find((h) => h.pembagi === d)!;
    return {
      tanya: `Manakah yang habis dibagi ${d}?`,
      jawab: String(benar),
      cocok: cocokTeks(String(benar)),
      pilihan,
      penjelasan: `${benar}: ${c.alasan}`,
    };
  },
  'ciri-genap-4': (acak) => {
    let n = acakBulat(acak, 50, 4999) * 2;
    const jebak = acak() < 0.65;
    if (jebak && n % 4 === 0) n += 2;
    if (!jebak && n % 4 !== 0) n += 2;
    const habis = n % 4 === 0;
    const dua = String(n).slice(-2);
    return {
      tanya: `${n} adalah bilangan genap. Apakah ${n} pasti habis dibagi 4?`,
      jawab: habis ? 'Ya' : 'Tidak',
      cocok: cocokTeks(habis ? 'Ya' : 'Tidak'),
      pilihan: ['Ya', 'Tidak'],
      petunjuk: (m) =>
        m === 'Ya' && !habis
          ? `Genap hanya menjamin habis dibagi 2. Untuk 4, lihat dua digit terakhir: ${dua} tidak habis dibagi 4.`
          : m === 'Tidak' && habis
            ? `Dua digit terakhirnya ${dua}, dan ${Number(dua)} habis dibagi 4. Jadi ${n} habis dibagi 4.`
            : null,
      penjelasan: `Ciri habis dibagi 4: dua digit terakhir. ${dua} ÷ 4 ${habis ? `= ${Number(dua) / 4}, habis` : 'tidak habis'}.`,
      jebakan: true,
    };
  },
  'ciri-3-9': (acak) => {
    const ingin9 = acak() < 0.35;
    let n: number;
    do n = acakBulat(acak, 102, 9999);
    while (jumlahDigit(n) % 3 !== 0 || (jumlahDigit(n) % 9 === 0) !== ingin9);
    const s = jumlahDigit(n);
    const habis = n % 9 === 0;
    return {
      tanya: `Jumlah digit ${n} adalah ${s}, dan ${s} habis dibagi 3. Apakah ${n} juga habis dibagi 9?`,
      jawab: habis ? 'Ya' : 'Tidak',
      cocok: cocokTeks(habis ? 'Ya' : 'Tidak'),
      pilihan: ['Ya', 'Tidak'],
      petunjuk: (m) =>
        m === 'Ya' && !habis
          ? `Habis dibagi 3 belum tentu habis dibagi 9. Untuk 9, jumlah digitnya harus habis dibagi 9, padahal ${s} tidak.`
          : m === 'Tidak' && habis
            ? `Jumlah digitnya ${s}, dan ${s} habis dibagi 9. Jadi ${n} habis dibagi 9.`
            : null,
      penjelasan: `Jumlah digit ${s} ${s % 9 === 0 ? 'habis' : 'tidak habis'} dibagi 9, jadi ${n} ${habis ? 'habis' : 'tidak habis'} dibagi 9.`,
      jebakan: true,
    };
  },
  'ciri-digit-hilang': (acak) => {
    for (;;) {
      const n = bilanganAcak(acak, acakBulat(acak, 3, 4));
      const s = String(n);
      const pos = acakBulat(acak, 1, s.length - 1);
      const lain = jumlahDigit(n) - Number(s[pos]);
      const perlu = (9 - (lain % 9)) % 9;
      if (perlu === 0) continue; // 0 dan 9 sama-sama cocok; cari soal dengan satu jawaban
      const tampil = s.slice(0, pos) + '□' + s.slice(pos + 1);
      return {
        tanya: `Angka berapa yang harus mengisi □ pada ${tampil} supaya bilangannya habis dibagi 9?`,
        jawab: String(perlu),
        cocok: cocokNilai(perlu),
        penjelasan: `Jumlah digit lainnya ${lain}. Supaya total habis dibagi 9, tambahkan ${perlu}: ${lain} + ${perlu} = ${lain + perlu}.`,
      };
    }
  },
};
