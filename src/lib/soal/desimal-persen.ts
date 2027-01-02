import { acakBulat, bacaBilangan, formatDesimal, fpb, pilihAcak, sederhanakan } from '../matematika.ts';
import { bacaPersen, bacaRupiah, bagiPanjang, bulatkan, desimalKePecahan, formatAngka, formatRupiah, tulisDesimal } from '../desimal-persen.ts';
import { cocokNilai, cocokPecahanSederhana, cocokTeks, kocok, type Cara, type Pembangkit } from './jenis.ts';

const FORMAT_RUPIAH = 'jawab dengan angka saja, mis. 64000';
const FORMAT_PERSEN = 'jawab dengan angka saja, mis. 25';

/** Desimal gaya Indonesia: 0.375 → "0,375". */
const des = (x: number) => formatDesimal(x, 6);
/** Cocok untuk jawaban uang: "64000", "64.000", "Rp64.000". */
const cocokRupiah = (target: number) => (m: string) => {
  const x = bacaRupiah(m);
  return x !== null && Math.abs(x - target) < 0.5;
};
/** Cocok untuk jawaban "berapa persen": "25" atau "25%". */
const cocokPersen = (target: number) => (m: string) => {
  const x = bacaPersen(m);
  return x !== null && Math.abs(x - target) < 1e-6;
};
const nilaiRupiah = (m: string) => bacaRupiah(m);
const sama = (x: number | null, y: number) => x !== null && Math.abs(x - y) < 1e-6;
const A = formatAngka;
const Rp = formatRupiah;

/** Langkah "ubah penyebut ke 10/100/1000" untuk a/b yang desimalnya berhenti. */
function langkahUbahPenyebut(a: number, b: number): string[] {
  const tujuan = [10, 100, 1000].find((t) => t % b === 0)!;
  const k = tujuan / b;
  const nol = String(tujuan).length - 1;
  return [
    `Cari pengali supaya penyebut ${b} menjadi ${tujuan}: ${tujuan} ÷ ${b} = ${k}.`,
    `Kali atas dan bawah dengan ${k}: ${a}/${b} = ${a * k}/${tujuan}.`,
    `Per${['', 'sepuluh', 'seratus', 'seribu'][nol]} berarti ${nol} angka di belakang koma: ${a * k}/${tujuan} = ${des(a / b)}.`,
  ];
}

/** Langkah bagi panjang (porogapit) a ÷ b untuk 0 < a < b dengan desimal berhenti. */
function langkahPorogapit(a: number, b: number): string[] {
  const l = [`${a} lebih kecil dari ${b}, jadi tulis 0 lalu koma. Sisanya ${a}.`];
  let s = a;
  const angka: number[] = [];
  while (s !== 0 && angka.length < 6) {
    const t = s * 10;
    const d = Math.floor(t / b);
    s = t % b;
    angka.push(d);
    l.push(`Tambah 0 di belakang sisa: ${t} ÷ ${b} = ${d}, sisa ${s}.`);
  }
  l.push(`Sisanya 0, pembagian berhenti: ${a} ÷ ${b} = 0,${angka.join('')}.`);
  return l;
}

/** Sederhanakan N/D sedikit demi sedikit (bagi 10, 5, 2, 3). Kosong bila cukup satu langkah. */
function langkahBertahap(N: number, D: number): string[] {
  const l: string[] = [];
  let n = N;
  let d = D;
  while (fpb(n, d) > 1) {
    const f = [10, 5, 2, 3].find((x) => n % x === 0 && d % x === 0) ?? fpb(n, d);
    l.push(`Bagi ${f}: ${n}/${d} = ${n / f}/${d / f}.`);
    n /= f;
    d /= f;
  }
  if (l.length < 2) return [];
  l.push(`${n} dan ${d} tidak punya faktor yang sama lagi, jadi ${n}/${d} sudah paling sederhana.`);
  return l;
}

/** Pembangkit soal bab "desimal-persen". Kunci = nama yang dipakai di <Latihan jenis="..." />. */
export const soal: Record<string, Pembangkit> = {
  // ───────── nilai-tempat-desimal ─────────
  'desimal-nilai-angka': (acak) => {
    const angka = kocok(acak, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); // satuan, 1/10, 1/100, 1/1000 — semua beda
    const x = bulatkan(angka[0] + angka[1] / 10 + angka[2] / 100 + angka[3] / 1000);
    const posisi = acakBulat(acak, 1, 3);
    const nilai = bulatkan(angka[posisi] / 10 ** posisi);
    const nama = ['satuan', 'persepuluhan', 'perseratusan', 'perseribuan'][posisi];
    return {
      tanya: `Pada bilangan ${des(x)}, angka ${angka[posisi]} bernilai berapa?`,
      jawab: des(nilai),
      cocok: cocokNilai(nilai),
      petunjuk: (m) =>
        sama(bacaBilangan(m), angka[posisi])
          ? `Angka ${angka[posisi]} ada di tempat ${nama}, jadi nilainya bukan ${angka[posisi]} utuh, melainkan ${angka[posisi]} ${nama}.`
          : null,
      penjelasan: `${des(x)} = ${angka[0]} + ${des(angka[1] / 10)} + ${des(angka[2] / 100)} + ${des(angka[3] / 1000)}. Angka ${angka[posisi]} ada di tempat ${nama}, nilainya ${des(nilai)} (= ${angka[posisi]}/${10 ** posisi}).`,
      format: 'contoh: 0,07 atau 7/100',
      cara: [
        {
          judul: 'Tabel nilai tempat',
          langkah: [
            `Masukkan ${des(x)} ke tabel: satuan ${angka[0]}, persepuluhan ${angka[1]}, perseratusan ${angka[2]}, perseribuan ${angka[3]}.`,
            `Angka ${angka[posisi]} ada di kolom ${nama}.`,
            `Satu ${nama} = 1/${10 ** posisi}, jadi nilainya ${angka[posisi]}/${10 ** posisi} = ${des(nilai)}.`,
          ],
        },
        {
          judul: 'Urai jadi penjumlahan',
          langkah: [
            `Pecah ${des(x)} menurut tempatnya: ${angka[0]} + ${des(angka[1] / 10)} + ${des(angka[2] / 100)} + ${des(angka[3] / 1000)}.`,
            `Bagian yang memuat angka ${angka[posisi]} adalah ${des(nilai)}.`,
            `Jadi, angka ${angka[posisi]} bernilai ${des(nilai)}.`,
          ],
        },
        {
          judul: 'Ganti angka lain dengan 0',
          langkah: [
            `Biarkan angka ${angka[posisi]} di tempatnya, ganti angka lainnya dengan 0: 0,${[1, 2, 3].map((i) => (i === posisi ? angka[i] : 0)).join('')}.`,
            posisi < 3 ? `Nol di ujung kanan boleh dibuang, nilainya tidak berubah: ${des(nilai)}.` : `Yang tersisa hanya nilai angka ${angka[posisi]} itu: ${des(nilai)}.`,
          ],
        },
      ],
    };
  },
  'desimal-dari-perseratus': (acak) => {
    const n = pilihAcak(acak, [3, 5, 7, 9, 4, 8, 37, 45, 62, 81, 6, 2] as const);
    const x = n / 100;
    return {
      tanya: `Tulis ${n}/100 sebagai bilangan desimal.`,
      jawab: des(x),
      cocok: cocokNilai(x),
      petunjuk: (m) =>
        n < 10 && sama(bacaBilangan(m), n / 10)
          ? `${des(n / 10)} itu ${n} persepuluhan (${n}/10). ${n}/100 berarti ${n} perseratusan, jadi angka ${n} harus di tempat kedua setelah koma: 0,0${n}.`
          : null,
      penjelasan: `Perseratus berarti dua tempat setelah koma: ${n}/100 = ${des(x)}.`,
      jebakan: n < 10,
      format: 'contoh: 0,25',
      cara: [
        {
          judul: 'Dua tempat setelah koma',
          langkah: [
            'Perseratus berarti angkanya mengisi dua tempat setelah koma.',
            ...(n < 10
              ? [`${n} hanya satu angka, jadi tambah 0 di depannya: 0${n}.`, `Tulis setelah koma: 0,0${n}.`]
              : [`${n} punya dua angka, pas mengisi dua tempat itu: ${des(x)}.`]),
          ],
        },
        {
          judul: 'Geser koma',
          langkah: [`${n}/100 artinya ${n} ÷ 100.`, `Membagi 100 = menggeser koma dua langkah ke kiri: ${n},0 → ${des(x)}.`],
        },
        {
          judul: 'Kotak 100',
          langkah: [
            'Bayangkan persegi yang dibagi menjadi 100 kotak kecil. Satu kotak = 1/100 = 0,01.',
            `${n} kotak diarsir: ${n} × 0,01 = ${des(x)}.`,
          ],
        },
      ],
    };
  },
  'desimal-bandingkan': (acak) => {
    // Jebakan: yang angkanya lebih panjang justru lebih kecil.
    const [pendek, panjang] = pilihAcak(acak, [
      [0.25, 0.125], [0.5, 0.45], [0.3, 0.275], [0.4, 0.375], [0.7, 0.65], [0.2, 0.1875], [0.6, 0.555], [0.9, 0.8999],
    ] as const);
    const a = des(pendek);
    const b = des(panjang);
    const dig = Math.max(a.length, b.length) - 2;
    return {
      tanya: `Mana yang lebih besar: ${b} atau ${a}?`,
      jawab: a,
      pilihan: kocok(acak, [a, b, 'sama besar']),
      cocok: cocokTeks(a),
      petunjuk: (m) =>
        m === b
          ? `Angkanya lebih banyak, tapi bukan berarti lebih besar. Samakan banyak angkanya: ${a} = ${des(pendek).padEnd(dig + 2, '0')}, sedangkan ${b} = ${b}. Bandingkan persepuluhannya dulu.`
          : null,
      penjelasan: `Bandingkan dari kiri: persepuluhan ${a} adalah ${a[2]}, persepuluhan ${b} adalah ${b[2]}. ${a} lebih besar, walaupun ${b} angkanya lebih panjang.`,
      jebakan: true,
      cara: [
        {
          judul: 'Bandingkan dari kiri',
          langkah: [
            `Satuannya sama-sama 0.`,
            `Persepuluhan ${a} adalah ${a[2]}, persepuluhan ${b} adalah ${b[2]}. ${a[2]} > ${b[2]}.`,
            `Begitu ada yang lebih besar, tidak perlu lihat angka berikutnya: ${a} lebih besar.`,
          ],
        },
        {
          judul: 'Samakan banyak angka',
          langkah: [
            `Tambah nol di belakang ${a} (nilainya tetap) supaya sama-sama ${dig} angka di belakang koma: ${des(pendek).padEnd(dig + 2, '0')} dan ${b}.`,
            `Sekarang bandingkan seperti bilangan bulat: ${Number(des(pendek).padEnd(dig + 2, '0').slice(2))} > ${Number(b.slice(2))}.`,
            `Jadi ${a} lebih besar.`,
          ],
        },
        {
          judul: 'Ubah ke persen',
          langkah: [
            `Kali 100: ${a} = ${A(bulatkan(pendek * 100))}% dan ${b} = ${A(bulatkan(panjang * 100))}%.`,
            `${A(bulatkan(pendek * 100))}% > ${A(bulatkan(panjang * 100))}%, jadi ${a} lebih besar.`,
          ],
        },
      ],
    };
  },

  // ───────── pecahan-ke-desimal ─────────
  'pecdes-ke-desimal': (acak) => {
    const [a, b] = pilihAcak(acak, [[1, 4], [3, 4], [1, 5], [3, 5], [1, 8], [3, 8], [5, 8], [7, 20], [9, 25], [3, 50], [1, 2], [7, 8]] as const);
    const x = a / b;
    // Ubah penyebut ke 10, 100, atau 1000 bila bisa.
    const tujuan = [10, 100, 1000].find((t) => t % b === 0)!;
    return {
      tanya: `Ubah ${a}/${b} menjadi bilangan desimal.`,
      jawab: des(x),
      cocok: cocokNilai(x),
      petunjuk: (m) => {
        const y = bacaBilangan(m);
        if (sama(y, Number(`0.${a}`)) || sama(y, Number(`0.${b}`)) || sama(y, Number(`${a}.${b}`)))
          return `Pecahan bukan "pembilang koma penyebut". ${a}/${b} artinya ${a} dibagi ${b}. Coba ubah penyebutnya jadi ${tujuan}.`;
        return null;
      },
      penjelasan: `${a}/${b} = ${(a * tujuan) / b}/${tujuan} = ${des(x)} (kali atas dan bawah dengan ${tujuan / b}). Bisa juga dengan porogapit: ${a} : ${b} = ${des(x)}.`,
      format: 'contoh: 0,75',
      cara: [
        { judul: 'Ubah penyebutnya', langkah: langkahUbahPenyebut(a, b) },
        { judul: 'Bagi panjang', langkah: [`${a}/${b} artinya ${a} ÷ ${b}.`, ...langkahPorogapit(a, b)] },
        {
          judul: 'Cek dengan perkalian',
          langkah: [
            `Kalau ${a}/${b} = ${des(x)}, maka ${des(x)} × ${b} harus sama dengan ${a}.`,
            `${des(x)} × ${b} = ${des(bulatkan(x * b))}. Cocok, jadi ${a}/${b} = ${des(x)}.`,
          ],
        },
      ],
    };
  },
  'pecdes-jebakan': (acak) => {
    // Miskonsepsi "1/8 = 0,8": mengira penyebut langsung jadi angka di belakang koma.
    const [a, b] = pilihAcak(acak, [[1, 8], [1, 4], [1, 5], [1, 2], [3, 8], [1, 20], [1, 25]] as const);
    const salah = Number(`0.${b}`);
    const x = a / b;
    const tujuan = [10, 100, 1000].find((t) => t % b === 0)!;
    return {
      tanya: `Rani bilang ${a}/${b} = ${des(salah)} karena penyebutnya ${b}. Berapa ${a}/${b} dalam desimal yang benar?`,
      jawab: des(x),
      cocok: cocokNilai(x),
      petunjuk: (m) =>
        sama(bacaBilangan(m), salah)
          ? `${des(salah)} = ${b}/${10 ** String(b).length}, bukan ${a}/${b}. Bayangkan ${a} martabak dibagi ${b} orang: tiap orang dapat ${b > 2 ? 'sedikit' : 'setengah'}, jauh dari ${des(salah)}.`
          : null,
      penjelasan: `${a}/${b} = ${(a * tujuan) / b}/${tujuan} = ${des(x)}. Penyebut bukan angka di belakang koma; pecahan berarti pembagian ${a} : ${b}.`,
      jebakan: true,
      format: 'contoh: 0,75',
      cara: [
        { judul: 'Ubah penyebutnya', langkah: langkahUbahPenyebut(a, b) },
        { judul: 'Bagi panjang', langkah: [`${a}/${b} artinya ${a} ÷ ${b}.`, ...langkahPorogapit(a, b)] },
        {
          judul: 'Cek tebakan Rani',
          langkah: [
            `Kalau ${a}/${b} = ${des(salah)}, maka ${des(salah)} × ${b} harus sama dengan ${a}.`,
            `Padahal ${des(salah)} × ${b} = ${des(bulatkan(salah * b))}, bukan ${a}. Jadi ${des(salah)} keliru.`,
            `Coba ${des(x)}: ${des(x)} × ${b} = ${des(bulatkan(x * b))}. Cocok, jadi ${a}/${b} = ${des(x)}.`,
          ],
        },
      ],
    };
  },
  'pecdes-ke-pecahan': (acak) => {
    const x = pilihAcak(acak, [0.5, 0.25, 0.75, 0.2, 0.4, 0.6, 0.8, 0.35, 0.45, 0.15, 0.125, 0.375, 0.05, 0.12, 0.64] as const);
    const p = desimalKePecahan(x);
    const d = des(x).length - 2;
    const N = Math.round(x * 10 ** d);
    const D = 10 ** d;
    const g = fpb(N, D);
    const bertahap = langkahBertahap(N, D);
    return {
      tanya: `Ubah ${des(x)} menjadi pecahan paling sederhana.`,
      jawab: `${p.a}/${p.b}`,
      cocok: cocokPecahanSederhana(p.a, p.b),
      petunjuk: (m) =>
        sama(bacaBilangan(m), x) ? `Nilainya sudah benar! Tinggal disederhanakan: bagi pembilang dan penyebut dengan FPB-nya.` : null,
      penjelasan: `${des(x)} = ${Math.round(x * 10 ** d)}/${10 ** d}. Bagi atas dan bawah dengan FPB-nya (${Math.round((x * 10 ** d) / p.a)}), hasilnya ${p.a}/${p.b}.`,
      format: 'contoh: 3/4',
      cara: [
        {
          judul: 'Baca nilai tempat, lalu FPB',
          langkah: [
            `${des(x)} punya ${d} angka di belakang koma, jadi penyebutnya ${D}: ${des(x)} = ${N}/${D}.`,
            g > 1 ? `FPB(${N}, ${D}) = ${g}. Bagi atas dan bawah dengan ${g}: ${N}/${D} = ${p.a}/${p.b}.` : `${N}/${D} sudah paling sederhana.`,
          ],
        },
        ...(bertahap.length ? [{ judul: 'Sederhanakan bertahap', langkah: [`Tulis dulu ${des(x)} = ${N}/${D}.`, ...bertahap] }] : []),
        {
          judul: 'Cek dengan pembagian',
          langkah: [
            `Kalau ${p.a}/${p.b} benar, maka ${p.a} ÷ ${p.b} harus ${des(x)}.`,
            `${p.a} ÷ ${p.b} = ${des(p.a / p.b)}. Cocok, dan ${p.a} dan ${p.b} tidak bisa dibagi bilangan yang sama lagi.`,
          ],
        },
      ],
    };
  },

  // ───────── operasi-desimal ─────────
  'opdes-tambah': (acak) => {
    // Panjang angka berbeda supaya harus meluruskan koma.
    const a = acakBulat(acak, 11, 89) / 10; // satu angka di belakang koma
    const b = acakBulat(acak, 101, 999) / 100; // dua angka di belakang koma
    const kurang = acak() < 0.5 && a > b;
    const hasil = bulatkan(kurang ? a - b : a + b);
    const op = kurang ? '−' : '+';
    // Salah: meluruskan dari kanan (mis. 2,5 + 1,35 → 25 + 135 = 160 → 1,60)
    const ai = Math.round(a * 10);
    const bi = Math.round(b * 100);
    const salah = (kurang ? ai - bi : ai + bi) / 100;
    return {
      tanya: `${des(a)} ${op} ${des(b)} = ?`,
      jawab: des(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) =>
        sama(bacaBilangan(m), salah)
          ? `Sepertinya angkanya diluruskan dari kanan. Luruskan KOMA-nya: tulis ${des(a)} sebagai ${a.toFixed(2).replace('.', ',')}, baru ${kurang ? 'kurangkan' : 'jumlahkan'}.`
          : null,
      penjelasan: `Tulis bersusun dengan koma lurus: ${a.toFixed(2).replace('.', ',')} ${op} ${b.toFixed(2).replace('.', ',')} = ${des(hasil)}.`,
      format: 'contoh: 3,85',
      cara: [
        {
          judul: 'Luruskan koma',
          langkah: [
            `Tulis ${des(a)} sebagai ${a.toFixed(2).replace('.', ',')} (nilainya tetap) supaya sama-sama punya 2 angka di belakang koma.`,
            `Tulis bersusun dengan koma lurus ke bawah: ${a.toFixed(2).replace('.', ',')} ${op} ${b.toFixed(2).replace('.', ',')}.`,
            `${kurang ? 'Kurangkan' : 'Jumlahkan'} seperti bilangan biasa, koma tetap di tempatnya: ${des(hasil)}.`,
          ],
        },
        {
          judul: 'Hitung dalam perseratusan',
          langkah: [
            `${des(a)} = ${ai * 10} perseratusan, ${des(b)} = ${bi} perseratusan.`,
            `${ai * 10} ${op} ${bi} = ${Math.round(hasil * 100)} perseratusan.`,
            `${Math.round(hasil * 100)} perseratusan = ${Math.round(hasil * 100)}/100 = ${des(hasil)}.`,
          ],
        },
        {
          judul: 'Cek dengan operasi kebalikan',
          langkah: [
            kurang ? `Pengurangan dicek dengan penjumlahan: ${des(hasil)} + ${des(b)} harus ${des(a)}.` : `Penjumlahan dicek dengan pengurangan: ${des(hasil)} − ${des(b)} harus ${des(a)}.`,
            `${des(hasil)} ${kurang ? '+' : '−'} ${des(b)} = ${des(bulatkan(kurang ? hasil + b : hasil - b))}. Cocok, jadi hasilnya ${des(hasil)}.`,
          ],
        },
      ],
    };
  },
  'opdes-kali': (acak) => {
    // Jebakan "0,5 × 0,5 = 2,5": salah letak koma.
    const p = acakBulat(acak, 2, 9);
    const q = acakBulat(acak, 2, 9);
    const hasil = (p * q) / 100;
    const salah1 = (p * q) / 10;
    return {
      tanya: `0,${p} × 0,${q} = ?`,
      jawab: des(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) => {
        const y = bacaBilangan(m);
        if (sama(y, salah1) || sama(y, p * q))
          return `Hitung dulu ${p} × ${q} = ${p * q}, lalu hitung angka di belakang koma: 0,${p} punya 1, 0,${q} punya 1, jadi hasilnya punya 2 angka di belakang koma. Ingat: kali bilangan yang lebih kecil dari 1 membuat hasilnya MENGECIL.`;
        return null;
      },
      penjelasan: `${p}/10 × ${q}/10 = ${p * q}/100 = ${des(hasil)}. Hasilnya lebih kecil dari 0,${p} dan 0,${q}, karena kita mengambil "sebagian dari sebagian".`,
      jebakan: true,
      format: 'contoh: 0,24',
      cara: [
        {
          judul: 'Kali dulu, lalu hitung koma',
          langkah: [
            `Abaikan komanya dulu: ${p} × ${q} = ${p * q}.`,
            `0,${p} punya 1 angka di belakang koma, 0,${q} juga 1. Totalnya 2 angka.`,
            `Tulis ${p * q} dengan 2 angka di belakang koma: ${des(hasil)}.`,
          ],
        },
        {
          judul: 'Lewat pecahan',
          langkah: [
            `0,${p} = ${p}/10 dan 0,${q} = ${q}/10.`,
            `Kali pembilang dengan pembilang, penyebut dengan penyebut: ${p}/10 × ${q}/10 = ${p * q}/100.`,
            `${p * q}/100 = ${des(hasil)}.`,
          ],
        },
        {
          judul: 'Kotak 100',
          langkah: [
            'Bayangkan persegi yang dibagi menjadi 10 × 10 = 100 kotak kecil.',
            `Arsir 0,${p} = ${p} kolom. Dari bagian itu, ambil 0,${q}-nya saja = ${q} baris.`,
            `Yang terarsir dua kali ada ${p} × ${q} = ${p * q} kotak dari 100, yaitu ${des(hasil)}. Lebih kecil dari 0,${p} maupun 0,${q}.`,
          ],
        },
      ],
    };
  },
  'opdes-bagi': (acak) => {
    const b = pilihAcak(acak, [2, 3, 4, 5, 6, 8] as const);
    const hasil = acakBulat(acak, 3, 12);
    const a = b * hasil; // a/10 : b/10 = hasil
    return {
      tanya: `${des(a / 10)} : ${des(b / 10)} = ?`,
      jawab: String(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) =>
        sama(bacaBilangan(m), hasil / 10) || sama(bacaBilangan(m), hasil / 100)
          ? `Hati-hati letak koma. Kalikan keduanya dengan 10 dulu: ${des(a / 10)} : ${des(b / 10)} = ${a} : ${b}. Pertanyaannya: ada berapa ${des(b / 10)} di dalam ${des(a / 10)}?`
          : null,
      penjelasan: `Kalikan pembagi dan yang dibagi dengan 10 (nilainya tidak berubah): ${a} : ${b} = ${hasil}. Membagi dengan bilangan < 1 membuat hasilnya MEMBESAR.`,
      format: 'jawab dengan angka saja',
      cara: [
        {
          judul: 'Kali 10 keduanya',
          langkah: [
            `Kali yang dibagi dan pembaginya dengan 10 (hasil baginya tidak berubah): ${des(a / 10)} → ${a}, ${des(b / 10)} → ${b}.`,
            `${a} ÷ ${b} = ${hasil}.`,
          ],
        },
        {
          judul: 'Lewat pecahan',
          langkah: [
            `${des(a / 10)} = ${a}/10 dan ${des(b / 10)} = ${b}/10.`,
            `Membagi = mengali dengan kebalikannya: ${a}/10 × 10/${b} = ${a}/${b}.`,
            `${a}/${b} = ${a} ÷ ${b} = ${hasil}.`,
          ],
        },
        {
          judul: 'Cek dengan perkalian',
          langkah: [
            `Cari bilangan yang kalau dikali ${des(b / 10)} hasilnya ${des(a / 10)}.`,
            `${hasil} × ${des(b / 10)} = ${des(bulatkan((hasil * b) / 10))}. Cocok, jadi jawabannya ${hasil}.`,
          ],
        },
      ],
    };
  },
  'opdes-bensin': (acak) => {
    const harga = pilihAcak(acak, [10000, 12000, 13000, 12500] as const);
    const liter = pilihAcak(acak, [1.5, 2.5, 3.5, 4.5, 2.2, 3.4, 5.5, 0.8] as const);
    const total = Math.round(harga * liter);
    const L = Math.round(liter * 10); // liter dalam persepuluhan
    const utuh = Math.floor(liter);
    const sisaL = L - utuh * 10;
    const jadi = `Jadi, Ayah membayar ${Rp(total)}.`;
    return {
      tanya: `Misalkan harga bensin ${formatRupiah(harga)} per liter. Ayah membeli ${des(liter)} liter. Berapa rupiah yang dibayar?`,
      jawab: formatRupiah(total),
      cocok: cocokRupiah(total),
      petunjuk: (m) => {
        const y = nilaiRupiah(m);
        if (y !== null && (Math.abs(y - total * 10) < 1 || Math.abs(y - total / 10) < 1))
          return `Letak komanya bergeser. ${des(liter)} liter itu antara ${Math.floor(liter)} dan ${Math.ceil(liter)} liter, jadi harganya antara ${formatRupiah(harga * Math.floor(liter))} dan ${formatRupiah(harga * Math.ceil(liter))}.`;
        return null;
      },
      penjelasan: `${formatRupiah(harga)} × ${des(liter)} = ${formatRupiah(harga * Math.floor(liter))} + ${formatRupiah(Math.round(harga * (liter - Math.floor(liter))))} = ${formatRupiah(total)}.`,
      format: FORMAT_RUPIAH,
      pahami: {
        diketahui: [`Harga bensin ${Rp(harga)} per liter`, `Ayah membeli ${des(liter)} liter`],
        ditanya: 'Berapa rupiah yang dibayar Ayah?',
      },
      cara: [
        utuh > 0
          ? {
              judul: 'Pisah utuh dan desimal',
              langkah: [
                `${des(liter)} liter = ${utuh} liter + 0,${sisaL} liter.`,
                `${utuh} liter: ${Rp(harga)} × ${utuh} = ${Rp(harga * utuh)}.`,
                `0,${sisaL} liter: ${Rp(harga)} × 0,${sisaL} = ${Rp((harga * sisaL) / 10)}.`,
                `Jumlahkan: ${Rp(harga * utuh)} + ${Rp((harga * sisaL) / 10)} = ${Rp(total)}.`,
                jadi,
              ],
            }
          : {
              judul: 'Dari 1 liter dikurangi',
              langkah: [
                `0,${sisaL} liter = 1 liter − 0,${10 - sisaL} liter.`,
                `1 liter: ${Rp(harga)}. 0,${10 - sisaL} liter: ${Rp(harga)} × 0,${10 - sisaL} = ${Rp((harga * (10 - sisaL)) / 10)}.`,
                `Kurangkan: ${Rp(harga)} − ${Rp((harga * (10 - sisaL)) / 10)} = ${Rp(total)}.`,
                jadi,
              ],
            },
        {
          judul: 'Kali tanpa koma dulu',
          langkah: [
            `Abaikan komanya: ${Rp(harga)} × ${L} = ${Rp(harga * L)}.`,
            `${des(liter)} punya 1 angka di belakang koma, jadi hasilnya dibagi 10: ${Rp(harga * L)} ÷ 10 = ${Rp(total)}.`,
            jadi,
          ],
        },
        {
          judul: 'Harga per 0,1 liter',
          langkah: [
            `0,1 liter harganya ${Rp(harga)} ÷ 10 = ${Rp(harga / 10)}.`,
            `${des(liter)} liter = ${L} × 0,1 liter.`,
            `${L} × ${Rp(harga / 10)} = ${Rp(total)}.`,
            jadi,
          ],
        },
      ],
    };
  },

  // ───────── makna-persen ─────────
  'persen-dari-seratus': (acak) => {
    const [benar, total] = pilihAcak(acak, [[18, 25], [9, 20], [42, 50], [7, 10], [3, 4], [12, 20], [23, 25], [36, 40], [45, 50], [3, 5]] as const);
    const p = (benar * 100) / total;
    const s = sederhanakan({ a: benar, b: total });
    const jadi = `Jadi, ${p}% jawaban Budi benar.`;
    return {
      tanya: `Di ulangan, Budi menjawab benar ${benar} dari ${total} soal. Berapa persen jawabannya yang benar?`,
      jawab: `${p}%`,
      cocok: cocokPersen(p),
      petunjuk: (m) => (sama(bacaPersen(m), benar) ? `${benar} itu banyaknya soal, belum persen. Persen = per seratus: ubah ${benar}/${total} menjadi .../100.` : null),
      penjelasan: `${benar}/${total} = ${p}/100 = ${p}% (kali atas dan bawah dengan ${A(100 / total)}).`,
      format: FORMAT_PERSEN,
      pahami: {
        diketahui: [`Banyak soal ${total}`, `Jawaban benar ${benar} soal`],
        ditanya: 'Berapa persen jawaban Budi yang benar?',
      },
      cara: [
        {
          judul: 'Jadikan per seratus',
          langkah: [
            `Bagian yang benar: ${benar}/${total}.`,
            ...(100 % total === 0
              ? [`Supaya penyebutnya 100, kali atas dan bawah dengan ${100 / total}: ${benar}/${total} = ${p}/100.`]
              : [
                  `Sederhanakan dulu: ${benar}/${total} = ${s.a}/${s.b}.`,
                  `Supaya penyebutnya 100, kali atas dan bawah dengan ${100 / s.b}: ${s.a}/${s.b} = ${p}/100.`,
                ]),
            `${p}/100 = ${p}%.`,
            jadi,
          ],
        },
        {
          judul: 'Bagi lalu kali 100',
          langkah: [`${benar} ÷ ${total} = ${des(benar / total)}.`, `Ubah ke persen dengan kali 100: ${des(benar / total)} × 100 = ${p}%.`, jadi],
        },
        {
          judul: 'Nilai satu soal',
          langkah: [
            `Semua ${total} soal = 100%, jadi satu soal bernilai 100% ÷ ${total} = ${A(100 / total)}%.`,
            `${benar} soal benar: ${benar} × ${A(100 / total)}% = ${p}%.`,
            jadi,
          ],
        },
      ],
    };
  },
  'persen-ke-pecahan': (acak) => {
    const p = pilihAcak(acak, [20, 25, 40, 75, 35, 60, 5, 12, 45, 80, 15, 90] as const);
    const s = sederhanakan({ a: p, b: 100 });
    const bertahap = langkahBertahap(p, 100);
    return {
      tanya: `Ubah ${p}% menjadi pecahan paling sederhana.`,
      jawab: `${s.a}/${s.b}`,
      cocok: cocokPecahanSederhana(s.a, s.b),
      petunjuk: (m) => (sama(bacaBilangan(m), p / 100) ? `Nilainya sudah benar. Sederhanakan ${p}/100 dengan membagi atas dan bawah dengan FPB-nya.` : null),
      penjelasan: `${p}% = ${p}/100 = ${s.a}/${s.b} (dibagi FPB ${p / s.a}).`,
      format: 'contoh: 3/4',
      cara: [
        {
          judul: 'Tulis per 100, lalu FPB',
          langkah: [`${p}% artinya ${p} per seratus: ${p}/100.`, `FPB(${p}, 100) = ${p / s.a}. Bagi atas dan bawah dengan ${p / s.a}: ${p}/100 = ${s.a}/${s.b}.`],
        },
        ...(bertahap.length ? [{ judul: 'Sederhanakan bertahap', langkah: [`Tulis dulu ${p}% = ${p}/100.`, ...bertahap] }] : []),
        {
          judul: 'Cek dengan mengubah balik',
          langkah: [
            `Ubah ${s.a}/${s.b} kembali menjadi per seratus: kali atas dan bawah dengan ${100 / s.b}.`,
            `${s.a}/${s.b} = ${s.a * (100 / s.b)}/100 = ${p}%. Cocok, dan ${s.a}/${s.b} sudah tidak bisa disederhanakan lagi.`,
          ],
        },
      ],
    };
  },
  'persen-sisa-kuota': (acak) => {
    // Jebakan: menjawab bagian yang terpakai, bukan sisanya; atau lupa bahwa total bukan 100.
    const total = pilihAcak(acak, [10, 20, 25, 50] as const);
    const pakai = acakBulat(acak, 1, total - 1);
    const sisaP = ((total - pakai) * 100) / total;
    const pakaiP = (pakai * 100) / total;
    const sisa = total - pakai;
    const k = 100 / total;
    const jadi = `Jadi, kuotamu masih tersisa ${A(sisaP)}%.`;
    return {
      tanya: `Kuota internetmu ${total} GB. Sudah terpakai ${pakai} GB. Berapa persen kuota yang MASIH TERSISA?`,
      jawab: `${formatAngka(sisaP)}%`,
      cocok: cocokPersen(sisaP),
      petunjuk: (m) => {
        const y = bacaPersen(m);
        if (sama(y, pakaiP)) return `${formatAngka(pakaiP)}% itu yang sudah terpakai. Yang ditanya sisanya: 100% − ${formatAngka(pakaiP)}%.`;
        if (sama(y, total - pakai) || sama(y, pakai)) return `Itu banyaknya GB, belum persen. Totalnya ${total} GB, bukan 100 GB, jadi ubah dulu ke per seratus.`;
        return null;
      },
      penjelasan: `Sisa ${total - pakai} GB dari ${total} GB = ${total - pakai}/${total} = ${formatAngka(sisaP)}/100 = ${formatAngka(sisaP)}%.`,
      jebakan: true,
      format: FORMAT_PERSEN,
      pahami: {
        diketahui: [`Kuota internet ${total} GB`, `Sudah terpakai ${pakai} GB`],
        ditanya: 'Berapa persen kuota yang masih tersisa?',
      },
      cara: [
        {
          judul: 'Hitung sisa GB dulu',
          langkah: [
            `Sisa kuota: ${total} − ${pakai} = ${sisa} GB.`,
            `Sebagai pecahan: ${sisa}/${total}. Kali atas dan bawah dengan ${k}: ${sisa}/${total} = ${A(sisaP)}/100.`,
            `${A(sisaP)}/100 = ${A(sisaP)}%.`,
            jadi,
          ],
        },
        {
          judul: 'Hitung yang terpakai dulu',
          langkah: [
            `Terpakai: ${pakai}/${total} = ${A(pakaiP)}/100 = ${A(pakaiP)}%.`,
            `Seluruh kuota = 100%. Sisanya: 100% − ${A(pakaiP)}% = ${A(sisaP)}%.`,
            jadi,
          ],
        },
        {
          judul: 'Nilai 1 GB',
          langkah: [
            `${total} GB = 100%, jadi 1 GB = 100% ÷ ${total} = ${k}%.`,
            `Sisa kuota ${total} − ${pakai} = ${sisa} GB, yaitu ${sisa} × ${k}% = ${A(sisaP)}%.`,
            jadi,
          ],
        },
      ],
    };
  },

  // ───────── tiga-baju ─────────
  'tigabaju-ganti-baju': (acak) => {
    const [a, b] = pilihAcak(acak, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [1, 10], [3, 10], [7, 10], [1, 20], [3, 20], [1, 25], [9, 50]] as const);
    const x = a / b;
    const p = bulatkan(x * 100);
    const arah = acakBulat(acak, 0, 3);
    if (arah === 0)
      return {
        tanya: `${a}/${b} = …%`,
        jawab: `${formatAngka(p)}%`,
        cocok: cocokPersen(p),
        petunjuk: (m) => (sama(bacaPersen(m), x) ? `${des(x)} itu baju desimalnya. Untuk baju persen, kalikan 100: ${formatAngka(p)}%.` : null),
        penjelasan: `${a}/${b} = ${des(x)} = ${formatAngka(p)}/100 = ${formatAngka(p)}%.`,
        format: FORMAT_PERSEN,
        cara: [
          {
            judul: 'Lewat desimal',
            langkah: [`${a}/${b} = ${a} ÷ ${b} = ${des(x)}.`, `Desimal ke persen: kali 100. ${des(x)} × 100 = ${A(p)}%.`],
          },
          {
            judul: 'Jadikan per seratus',
            langkah:
              100 % b === 0
                ? [`Supaya penyebutnya 100, kali atas dan bawah dengan ${100 / b}: ${a}/${b} = ${a * (100 / b)}/100.`, `${a * (100 / b)}/100 = ${A(p)}%.`]
                : [
                    `Penyebut ${b} tidak bisa langsung jadi 100, tapi bisa jadi 1000: kali atas dan bawah dengan ${1000 / b}, ${a}/${b} = ${a * (1000 / b)}/1000.`,
                    `${a * (1000 / b)} per seribu = ${A(p)} per seratus (bagi 10) = ${A(p)}%.`,
                  ],
          },
        ],
      };
    if (arah === 1)
      return {
        tanya: `${des(x)} = …%`,
        jawab: `${formatAngka(p)}%`,
        cocok: cocokPersen(p),
        petunjuk: (m) => (sama(bacaPersen(m), x * 10) ? `Geser koma DUA langkah ke kanan (kali 100), bukan satu.` : null),
        penjelasan: `Desimal ke persen: kali 100 (koma geser dua langkah ke kanan). ${des(x)} = ${formatAngka(p)}%.`,
        format: FORMAT_PERSEN,
        cara: [
          {
            judul: 'Geser koma ke kanan',
            langkah: [`Desimal ke persen: kali 100, artinya koma geser dua langkah ke kanan.`, `${des(x)} → ${A(p)}, jadi ${des(x)} = ${A(p)}%.`],
          },
          {
            judul: 'Baca per seratus',
            langkah: (() => {
              const d = des(x).length - 2;
              const N = Math.round(x * 10 ** d);
              if (d === 1) return [`${des(x)} = ${N}/10.`, `Kali atas dan bawah dengan 10: ${N}/10 = ${N * 10}/100 = ${A(p)}%.`];
              if (d === 2) return [`${des(x)} punya dua angka di belakang koma, jadi ${des(x)} = ${N}/100.`, `${N} per seratus = ${A(p)}%.`];
              return [`${des(x)} = ${N}/1000, yaitu ${N} per seribu.`, `Bagi 10: ${N} per seribu = ${A(p)} per seratus = ${A(p)}%.`];
            })(),
          },
        ],
      };
    if (arah === 2)
      return {
        tanya: `${formatAngka(p)}% = … (tulis sebagai desimal)`,
        jawab: des(x),
        cocok: (m) => !/[%/]/.test(m) && cocokNilai(x)(m),
        petunjuk: (m) => (/[%/]/.test(m) ? 'Tulis sebagai bilangan desimal (pakai koma), tanpa tanda % atau garis pecahan.' : null),
        penjelasan: `Persen ke desimal: bagi 100 (koma geser dua langkah ke kiri). ${formatAngka(p)}% = ${des(x)}.`,
        format: 'contoh: 0,35',
        cara: [
          {
            judul: 'Geser koma ke kiri',
            langkah: [`Persen ke desimal: bagi 100, artinya koma geser dua langkah ke kiri.`, `${A(p)} → ${des(x)}, jadi ${A(p)}% = ${des(x)}.`],
          },
          {
            judul: 'Lewat pecahan',
            langkah: [`${A(p)}% sama dengan pecahan ${a}/${b}.`, `${a}/${b} = ${a} ÷ ${b} = ${des(x)}.`],
          },
          {
            judul: 'Cek dengan kebalikan',
            langkah: [`Ubah balik ke persen dengan kali 100: ${des(x)} × 100 = ${A(p)}.`, `Hasilnya ${A(p)}%, cocok. Jadi ${A(p)}% = ${des(x)}.`],
          },
        ],
      };
    return {
      tanya: `${formatAngka(p)}% = … (tulis sebagai pecahan paling sederhana)`,
      jawab: `${a}/${b}`,
      cocok: cocokPecahanSederhana(a, b),
      petunjuk: (m) => (sama(bacaBilangan(m), x) ? `Nilainya sudah benar. Sederhanakan ${formatAngka(p)}/100 dengan FPB.` : null),
      penjelasan: `${formatAngka(p)}% = ${formatAngka(p)}/100 = ${a}/${b}.`,
      format: 'contoh: 3/4',
      cara: [
        {
          judul: 'Tulis per 100, lalu FPB',
          langkah: Number.isInteger(p)
            ? [`${p}% = ${p}/100.`, `FPB(${p}, 100) = ${fpb(p, 100)}. Bagi atas dan bawah dengan ${fpb(p, 100)}: ${p}/100 = ${a}/${b}.`]
            : [
                `${A(p)}% artinya ${A(p)} per seratus. Ada komanya, jadi kali 10 atas dan bawah: ${Math.round(p * 10)}/1000.`,
                `FPB(${Math.round(p * 10)}, 1000) = ${fpb(Math.round(p * 10), 1000)}. Bagi atas dan bawah: ${Math.round(p * 10)}/1000 = ${a}/${b}.`,
              ],
        },
        {
          judul: 'Cek dengan mengubah balik',
          langkah: [`Ubah ${a}/${b} ke desimal: ${a} ÷ ${b} = ${des(x)}.`, `${des(x)} × 100 = ${A(p)}%. Cocok, dan ${a}/${b} sudah tidak bisa disederhanakan lagi.`],
        },
      ],
    };
  },
  'tigabaju-penyusup': (acak) => {
    // Jebakan: "1/4 = 0,4" dan "1/5 = 0,5" (penyebut dijadikan angka desimal).
    const [a, b] = pilihAcak(acak, [[1, 4], [1, 5], [1, 2], [3, 4], [1, 8], [2, 5]] as const);
    const x = a / b;
    const p = bulatkan(x * 100);
    const s = { a: a * 2, b: b * 2 };
    const penyusup = b === 2 ? '0,2' : `0,${b}`;
    const pil = [des(x), `${formatAngka(p)}%`, `${s.a}/${s.b}`, penyusup];
    return {
      tanya: `Tiga di antara ini adalah baju dari bilangan yang sama dengan ${a}/${b}. Mana yang BUKAN?`,
      jawab: penyusup,
      pilihan: kocok(acak, pil),
      cocok: cocokTeks(penyusup),
      petunjuk: (m) =>
        m === des(x) || m === `${formatAngka(p)}%` || m === `${s.a}/${s.b}`
          ? `${m} sama dengan ${a}/${b}. Cek ${penyusup}: itu ${penyusup.slice(2)}/10, padahal ${a}/${b} = ${des(x)}. Penyebut bukan angka di belakang koma!`
          : null,
      penjelasan: `${a}/${b} = ${s.a}/${s.b} = ${des(x)} = ${formatAngka(p)}%. Sedangkan ${penyusup} = ${penyusup.slice(2)}/10, bilangan lain.`,
      jebakan: true,
      cara: [
        {
          judul: 'Ubah semua ke desimal',
          langkah: [
            `${a}/${b} = ${a} ÷ ${b} = ${des(x)}.`,
            `${s.a}/${s.b} = ${s.a} ÷ ${s.b} = ${des(x)}.`,
            `${A(p)}% = ${A(p)} ÷ 100 = ${des(x)}.`,
            `${penyusup} tidak sama dengan ${des(x)}, jadi ${penyusup} penyusupnya.`,
          ],
        },
        {
          judul: 'Ubah semua ke persen',
          langkah: [
            `${a}/${b} = ${A(p)}%.`,
            `${s.a}/${s.b} = ${A(p)}% juga, karena pembilang dan penyebut ${a}/${b} hanya dikali 2.`,
            `${des(x)} × 100 = ${A(p)}%.`,
            `${penyusup} × 100 = ${A(Number(penyusup.replace(',', '.')) * 100)}%, bukan ${A(p)}%. Jadi ${penyusup} penyusupnya.`,
          ],
        },
      ],
    };
  },
  'tigabaju-berulang': (acak) => {
    const [a, b] = pilihAcak(acak, [[1, 3], [2, 3], [1, 6], [5, 6], [1, 9], [1, 12]] as const);
    const h = bagiPanjang(a, b);
    const p = Math.round((a / b) * 1000) / 10; // persen dibulatkan 1 angka di belakang koma
    const h100 = bagiPanjang(a * 100, b); // persen tanpa dibulatkan, mis. 33,333…
    const d2 = Math.floor((a * 10000) / b) % 10; // angka kedua di belakang koma (dalam persen)
    const w = Math.floor((a * 100) / b);
    const r = sederhanakan({ a: (a * 100) % b, b });
    const rr = Math.round((r.a / r.b) * 10) / 10;
    return {
      tanya: `${a}/${b} = ${tulisDesimal(h)} (angkanya berulang terus). Kira-kira berapa persen? Bulatkan sampai 1 angka di belakang koma.`,
      jawab: `${formatAngka(p)}%`,
      cocok: cocokPersen(p),
      petunjuk: (m) => {
        const y = bacaPersen(m);
        if (y !== null && Math.abs(y - (a / b) * 100) < 0.06) return `Hampir! Bulatkan: lihat angka kedua di belakang koma, lalu tulis satu angka saja (${formatAngka(p)}).`;
        return null;
      },
      penjelasan: `${a} : ${b} tidak pernah habis, jadi ${a}/${b} = ${tulisDesimal(h)} ≈ ${formatAngka(p)}%. Tanda ≈ artinya "kira-kira".`,
      format: 'contoh: 33,3',
      cara: [
        {
          judul: 'Kali 100, lalu bulatkan',
          langkah: [
            `${a}/${b} = ${tulisDesimal(h)}, lalu kali 100 (koma geser dua langkah ke kanan): ${tulisDesimal(h100)}%.`,
            `Untuk 1 angka di belakang koma, lihat angka kedua di belakang koma: ${d2}.`,
            d2 >= 5 ? `${d2} ≥ 5, jadi dibulatkan ke atas: ≈ ${A(p)}%.` : `${d2} < 5, jadi dibulatkan ke bawah (angka pertama tetap): ≈ ${A(p)}%.`,
          ],
        },
        {
          judul: 'Lewat pecahan campuran',
          langkah: [
            `${a}/${b} × 100 = ${a * 100}/${b}.`,
            `${a * 100}/${b} = ${w} ${(a * 100) % b}/${b}${r.b !== b ? ` = ${w} ${r.a}/${r.b}` : ''}.`,
            `${r.a}/${r.b} = ${tulisDesimal(bagiPanjang(r.a, r.b))} ≈ ${des(rr)}.`,
            `Jadi ${a}/${b} ≈ ${w} + ${des(rr)} = ${A(p)}%.`,
          ],
        },
      ],
    };
  },

  // ───────── persen-dari-bilangan ─────────
  'persen-dari': (acak) => {
    const p = pilihAcak(acak, [10, 20, 25, 50, 75, 5, 40, 30, 15] as const);
    // n kelipatan penyebut p/100 (bentuk sederhana) supaya hasilnya bulat.
    const peny = sederhanakan({ a: p, b: 100 }).b;
    const n = peny * acakBulat(acak, 2, Math.max(3, Math.floor(400 / peny)));
    const hasil = (p * n) / 100;
    return {
      tanya: `Berapa ${p}% dari ${formatAngka(n)}?`,
      jawab: formatAngka(hasil),
      cocok: cocokNilai(hasil),
      petunjuk: (m) => {
        const y = bacaBilangan(m);
        if (sama(y, p * n)) return `Ingat, ${p}% = ${p}/100, bukan ${p}. Jadi ${p}% dari ${n} = ${p}/100 × ${n}.`;
        if (sama(y, n / p) || sama(y, (n * 100) / p)) return `Persen DARI berarti dikali: ${p}/100 × ${n}.`;
        return null;
      },
      penjelasan: `${p}% dari ${formatAngka(n)} = ${p}/100 × ${formatAngka(n)} = ${formatAngka(hasil)}. Cara cepat: 1% dari ${formatAngka(n)} = ${formatAngka(n / 100)}, lalu kali ${p}.`,
      format: 'jawab dengan angka saja',
      cara: (() => {
        const s = sederhanakan({ a: p, b: 100 });
        return [
          {
            judul: 'Kali dulu, baru bagi 100',
            langkah: [`${p}% dari ${A(n)} = ${p}/100 × ${A(n)}.`, `${p} × ${A(n)} = ${A(p * n)}.`, `Bagi 100: ${A(p * n)} ÷ 100 = ${A(hasil)}.`],
          },
          {
            judul: 'Lewat 1%',
            langkah: [`1% dari ${A(n)} = ${A(n)} ÷ 100 = ${A(n / 100)}.`, `${p}% = ${p} × ${A(n / 100)} = ${A(hasil)}.`],
          },
          {
            judul: 'Lewat pecahan sederhana',
            langkah: [
              `${p}% = ${p}/100 = ${s.a}/${s.b}.`,
              s.a === 1
                ? `${s.a}/${s.b} dari ${A(n)} artinya ${A(n)} dibagi ${s.b}: ${A(n)} ÷ ${s.b} = ${A(hasil)}.`
                : `${s.a}/${s.b} dari ${A(n)}: bagi ${s.b} dulu, ${A(n)} ÷ ${s.b} = ${A(n / s.b)}, lalu kali ${s.a}: ${A(n / s.b)} × ${s.a} = ${A(hasil)}.`,
            ],
          },
        ] satisfies Cara[];
      })(),
    };
  },
  'persen-ongkir': (acak) => {
    const p = pilihAcak(acak, [10, 5, 20, 15, 2] as const);
    const harga = acakBulat(acak, 4, 30) * 10000;
    const hasil = (p * harga) / 100;
    const s = sederhanakan({ a: p, b: 100 });
    const t = harga / 10; // 10% dari harga
    const jadi = `Jadi, biaya layanannya ${Rp(hasil)}.`;
    const lewat10: Record<number, string[]> = {
      10: [`Biaya layanannya tepat 10%, yaitu ${Rp(hasil)}.`],
      20: [`20% = 2 × 10% = 2 × ${Rp(t)} = ${Rp(hasil)}.`],
      5: [`5% = setengah dari 10% = ${Rp(t)} ÷ 2 = ${Rp(hasil)}.`],
      15: [`5% = setengah dari 10% = ${Rp(t)} ÷ 2 = ${Rp(t / 2)}.`, `15% = 10% + 5% = ${Rp(t)} + ${Rp(t / 2)} = ${Rp(hasil)}.`],
      2: [`2% = 10% ÷ 5 = ${Rp(t)} ÷ 5 = ${Rp(hasil)}.`],
    };
    return {
      tanya: `Biaya layanan sebuah aplikasi belanja adalah ${p}% dari harga barang. Harga barangnya ${formatRupiah(harga)}. Berapa biaya layanannya?`,
      jawab: formatRupiah(hasil),
      cocok: cocokRupiah(hasil),
      petunjuk: (m) => {
        const y = nilaiRupiah(m);
        if (sama(y, harga + hasil)) return `Itu total yang dibayar. Yang ditanya hanya biaya layanannya: ${p}% dari ${formatRupiah(harga)}.`;
        if (sama(y, hasil * 10) || sama(y, hasil / 10)) return `Cek letak nolnya. 1% dari ${formatRupiah(harga)} = ${formatRupiah(harga / 100)}.`;
        return null;
      },
      penjelasan: `1% dari ${formatRupiah(harga)} = ${formatRupiah(harga / 100)}. Jadi ${p}% = ${p} × ${formatRupiah(harga / 100)} = ${formatRupiah(hasil)}.`,
      format: FORMAT_RUPIAH,
      pahami: {
        diketahui: [`Harga barang ${Rp(harga)}`, `Biaya layanan ${p}% dari harga barang`],
        ditanya: 'Berapa rupiah biaya layanannya?',
      },
      cara: [
        {
          judul: 'Lewat 1%',
          langkah: [`1% dari ${Rp(harga)} = ${Rp(harga)} ÷ 100 = ${Rp(harga / 100)}.`, `${p}% = ${p} × ${Rp(harga / 100)} = ${Rp(hasil)}.`, jadi],
        },
        {
          judul: 'Lewat 10%',
          langkah: [`10% dari ${Rp(harga)} = ${Rp(harga)} ÷ 10 = ${Rp(t)}.`, ...lewat10[p], jadi],
        },
        ...(p === 10
          ? [] // untuk 10%, "bagi 10" sudah muncul di cara "Lewat 10%"
          : [
              {
                judul: 'Persen jadi pecahan',
                langkah: [
                  `${p}% = ${p}/100 = ${s.a}/${s.b}.`,
                  s.a === 1
                    ? `${s.a}/${s.b} dari ${Rp(harga)} = ${Rp(harga)} ÷ ${s.b} = ${Rp(hasil)}.`
                    : `${s.a}/${s.b} dari ${Rp(harga)}: ${Rp(harga)} ÷ ${s.b} = ${Rp(harga / s.b)}, lalu × ${s.a} = ${Rp(hasil)}.`,
                  jadi,
                ],
              },
            ]),
      ],
    };
  },
  'persen-berapa': (acak) => {
    const [x, n] = pilihAcak(acak, [[15, 60], [12, 48], [9, 36], [30, 120], [8, 40], [45, 90], [6, 24], [14, 56], [21, 70], [18, 72]] as const);
    const p = (x * 100) / n;
    return {
      tanya: `${x} adalah berapa persen dari ${n}?`,
      jawab: `${formatAngka(p)}%`,
      cocok: cocokPersen(p),
      petunjuk: (m) => (sama(bacaPersen(m), (n * 100) / x) ? `Kebalik. Bagiannya ${x}, keseluruhannya ${n}: hitung ${x}/${n}, lalu ubah ke per seratus.` : null),
      penjelasan: `${x}/${n} = ${des(x / n)} = ${formatAngka(p)}%.`,
      format: FORMAT_PERSEN,
      cara: (() => {
        const s = sederhanakan({ a: x, b: n });
        return [
          {
            judul: 'Bagi lalu kali 100',
            langkah: [`Bagian ÷ keseluruhan: ${x} ÷ ${n} = ${des(x / n)}.`, `Ubah ke persen dengan kali 100: ${des(x / n)} × 100 = ${A(p)}%.`],
          },
          {
            judul: 'Sederhanakan dulu',
            langkah: [
              `${x}/${n} = ${s.a}/${s.b} (bagi atas dan bawah dengan ${x / s.a}).`,
              `Supaya penyebutnya 100, kali atas dan bawah dengan ${100 / s.b}: ${s.a}/${s.b} = ${A(p)}/100 = ${A(p)}%.`,
            ],
          },
          {
            judul: 'Cek dengan kebalikan',
            langkah: [
              `${A(p)}% = ${s.a}/${s.b}. Hitung ${s.a}/${s.b} dari ${n}: ${n} ÷ ${s.b}${s.a > 1 ? ` × ${s.a}` : ''} = ${x}.`,
              `Hasilnya ${x}, cocok. Jadi ${x} adalah ${A(p)}% dari ${n}.`,
            ],
          },
        ] satisfies Cara[];
      })(),
    };
  },
  'persen-balik': (acak) => {
    // Jebakan: menghitung p% dari bagiannya, padahal yang dicari keseluruhan.
    const p = pilihAcak(acak, [20, 25, 10, 40, 50, 75] as const);
    const peny = sederhanakan({ a: p, b: 100 }).b;
    const utuh = peny * acakBulat(acak, 2, 20);
    const bagian = (p * utuh) / 100;
    return {
      tanya: `${p}% dari suatu bilangan adalah ${formatAngka(bagian)}. Berapa bilangan itu?`,
      jawab: formatAngka(utuh),
      cocok: cocokNilai(utuh),
      petunjuk: (m) => {
        const y = bacaBilangan(m);
        if (sama(y, (p * bagian) / 100)) return `Itu ${p}% dari ${formatAngka(bagian)}. Kebalikannya: ${formatAngka(bagian)} adalah ${p}% dari bilangan yang dicari, jadi bilangannya pasti LEBIH BESAR dari ${formatAngka(bagian)}.`;
        return null;
      },
      penjelasan: `${p}% → ${formatAngka(bagian)}, jadi 1% → ${formatAngka(bagian / p)}, dan 100% → ${formatAngka(utuh)}.`,
      jebakan: true,
      format: 'jawab dengan angka saja',
      cara: (() => {
        const s = sederhanakan({ a: p, b: 100 });
        return [
          {
            judul: 'Lewat 1%',
            langkah: [`${p}% → ${A(bagian)}.`, `1% → ${A(bagian)} ÷ ${p} = ${A(bagian / p)}.`, `100% → ${A(bagian / p)} × 100 = ${A(utuh)}.`],
          },
          {
            judul: 'Lewat pecahan',
            langkah: [
              `${p}% = ${s.a}/${s.b}. Bayangkan bilangan itu dibagi ${s.b} bagian sama besar; ${s.a} bagian = ${A(bagian)}.`,
              s.a === 1 ? `Jadi 1 bagian = ${A(bagian)}.` : `1 bagian = ${A(bagian)} ÷ ${s.a} = ${A(bagian / s.a)}.`,
              `Seluruhnya ${s.b} bagian: ${A(bagian / s.a)} × ${s.b} = ${A(utuh)}.`,
            ],
          },
          {
            judul: 'Cek dengan kebalikan',
            langkah: [
              `Hitung ${p}% dari ${A(utuh)}: ${p} × ${A(utuh)} ÷ 100 = ${A(bagian)}.`,
              `Hasilnya ${A(bagian)}, sama dengan di soal. Jadi bilangannya ${A(utuh)}, lebih besar dari ${A(bagian)}.`,
            ],
          },
        ] satisfies Cara[];
      })(),
    };
  },

  // ───────── diskon-dan-bunga ─────────
  'diskon-bayar': (acak) => {
    const d = pilihAcak(acak, [10, 20, 25, 30, 40, 15, 35] as const);
    const harga = acakBulat(acak, 4, 40) * 10000;
    const bayar = (harga * (100 - d)) / 100;
    return {
      tanya: `Sepatu seharga ${formatRupiah(harga)} didiskon ${d}% di marketplace. Berapa yang harus dibayar?`,
      jawab: formatRupiah(bayar),
      cocok: cocokRupiah(bayar),
      petunjuk: (m) => (sama(nilaiRupiah(m), harga - bayar) ? `Itu besar potongannya. Yang dibayar = harga − potongan, atau langsung ${100 - d}% dari harga.` : null),
      penjelasan: `Diskon ${d}% berarti kamu membayar ${100 - d}%: ${100 - d}/100 × ${formatRupiah(harga)} = ${formatRupiah(bayar)}.`,
      format: FORMAT_RUPIAH,
      pahami: {
        diketahui: [`Harga sepatu ${Rp(harga)}`, `Diskon ${d}%`],
        ditanya: 'Berapa yang harus dibayar?',
      },
      cara: [
        {
          judul: 'Kali dengan persen sisa',
          langkah: [
            `Diskon ${d}% berarti kamu membayar 100% − ${d}% = ${100 - d}% dari harga.`,
            `${100 - d}% = ${des((100 - d) / 100)}. ${Rp(harga)} × ${des((100 - d) / 100)} = ${Rp(bayar)}.`,
            `Jadi, kamu membayar ${Rp(bayar)} untuk sepatu itu.`,
          ],
        },
        {
          judul: 'Hitung potongan dulu',
          langkah: [
            `Potongan = ${d}% dari ${Rp(harga)} = ${Rp(harga)} ÷ 100 × ${d} = ${Rp(harga - bayar)}.`,
            `Yang dibayar = harga − potongan = ${Rp(harga)} − ${Rp(harga - bayar)} = ${Rp(bayar)}.`,
            `Jadi, kamu membayar ${Rp(bayar)} untuk sepatu itu.`,
          ],
        },
      ],
    };
  },
  'diskon-bertingkat': (acak) => {
    // Jebakan: "diskon 50% + 20% = 70%".
    const [d1, d2] = pilihAcak(acak, [[50, 20], [50, 10], [40, 10], [30, 20], [20, 10], [50, 50], [40, 25]] as const);
    const harga = acakBulat(acak, 2, 20) * 20000;
    const bayar = (harga * (100 - d1) * (100 - d2)) / 10000;
    const salah = (harga * (100 - d1 - d2)) / 100;
    const h1 = (harga * (100 - d1)) / 100;
    const X = ((100 - d1) * (100 - d2)) / 100; // persen yang dibayar dari harga awal
    const jadi = `Jadi, baju itu dibayar ${Rp(bayar)}.`;
    return {
      tanya: `Baju ${formatRupiah(harga)} mendapat "diskon ${d1}% + ${d2}%" (diskon kedua dihitung dari harga setelah diskon pertama). Berapa yang harus dibayar?`,
      jawab: formatRupiah(bayar),
      cocok: cocokRupiah(bayar),
      petunjuk: (m) =>
        sama(nilaiRupiah(m), salah)
          ? `Itu kalau diskonnya ${d1 + d2}%. Tapi diskon ${d2}% dihitung dari harga SETELAH diskon pertama (${formatRupiah((harga * (100 - d1)) / 100)}), bukan dari harga awal.`
          : null,
      penjelasan: `Setelah diskon ${d1}%: ${formatRupiah((harga * (100 - d1)) / 100)}. Diskon ${d2}% dari situ: bayar ${100 - d2}% × ${formatRupiah((harga * (100 - d1)) / 100)} = ${formatRupiah(bayar)}. Total potongannya ${100 - ((100 - d1) * (100 - d2)) / 100}%, bukan ${d1 + d2}%.`,
      jebakan: true,
      format: FORMAT_RUPIAH,
      pahami: {
        diketahui: [`Harga baju ${Rp(harga)}`, `Diskon ${d1}%, lalu diskon ${d2}% dari harga setelah diskon pertama`],
        ditanya: 'Berapa yang harus dibayar?',
      },
      cara: [
        {
          judul: 'Kali dengan persen sisa',
          langkah: [
            `Setelah diskon ${d1}%, kamu membayar ${100 - d1}%: ${Rp(harga)} × ${des((100 - d1) / 100)} = ${Rp(h1)}.`,
            `Diskon ${d2}% dihitung dari ${Rp(h1)}, jadi bayar ${100 - d2}%: ${Rp(h1)} × ${des((100 - d2) / 100)} = ${Rp(bayar)}.`,
            jadi,
          ],
        },
        {
          judul: 'Hitung potongan satu per satu',
          langkah: [
            `Potongan pertama: ${d1}% × ${Rp(harga)} = ${Rp(harga - h1)}. Harganya jadi ${Rp(harga)} − ${Rp(harga - h1)} = ${Rp(h1)}.`,
            `Potongan kedua: ${d2}% × ${Rp(h1)} = ${Rp(h1 - bayar)}. Harganya jadi ${Rp(h1)} − ${Rp(h1 - bayar)} = ${Rp(bayar)}.`,
            jadi,
          ],
        },
        {
          judul: 'Diskon tunggal setara',
          langkah: [
            `Bayar ${100 - d1}% lalu ${100 - d2}% dari itu: ${des((100 - d1) / 100)} × ${des((100 - d2) / 100)} = ${des(X / 100)}, artinya kamu membayar ${X}% dari harga awal.`,
            `${X}% × ${Rp(harga)} = ${Rp(harga)} ÷ 100 × ${X} = ${Rp(bayar)}. (Potongan totalnya ${100 - X}%, bukan ${d1 + d2}%.)`,
            jadi,
          ],
        },
      ],
    };
  },
  'diskon-setara': (acak) => {
    const [d1, d2] = pilihAcak(acak, [[50, 20], [50, 10], [40, 10], [30, 20], [20, 10], [50, 50], [40, 25], [20, 20]] as const);
    const total = 100 - ((100 - d1) * (100 - d2)) / 100;
    const benar = `${formatAngka(total)}%`;
    const pil = [...new Set([benar, `${d1 + d2}%`, `${formatAngka(d1 * d2 / 100)}%`, `${Math.max(d1, d2)}%`])];
    return {
      tanya: `"Diskon ${d1}% + ${d2}%" sama dengan diskon tunggal berapa persen?`,
      jawab: benar,
      pilihan: kocok(acak, pil),
      cocok: cocokTeks(benar),
      petunjuk: (m) =>
        m === `${d1 + d2}%`
          ? `Persen tidak bisa langsung dijumlah, karena "dari"-nya berbeda. Coba dengan harga Rp100.000: setelah diskon ${d1}% jadi ${formatRupiah(100000 - d1 * 1000)}, lalu dipotong ${d2}% lagi.`
          : null,
      penjelasan: `Bayar ${100 - d1}% lalu ${100 - d2}% dari itu: ${(100 - d1) / 100} × ${(100 - d2) / 100} = ${des(((100 - d1) * (100 - d2)) / 10000)} = ${formatAngka(((100 - d1) * (100 - d2)) / 100)}%. Jadi potongan totalnya ${benar}.`.replace(/(\d)\.(\d)/g, '$1,$2'),
      jebakan: true,
      cara: (() => {
        const X = ((100 - d1) * (100 - d2)) / 100; // persen yang dibayar
        const h1 = 100000 - d1 * 1000;
        const pot2 = (h1 * d2) / 100;
        const kedua = (d2 * (100 - d1)) / 100; // potongan kedua, dalam persen harga awal
        return [
          {
            judul: 'Kali persen sisa',
            langkah: [
              `Diskon ${d1}% → bayar ${100 - d1}% = ${des((100 - d1) / 100)}. Diskon ${d2}% → bayar ${100 - d2}% = ${des((100 - d2) / 100)}.`,
              `${des((100 - d1) / 100)} × ${des((100 - d2) / 100)} = ${des(X / 100)}, jadi kamu membayar ${A(X)}% dari harga awal.`,
              `Potongan totalnya 100% − ${A(X)}% = ${benar}.`,
            ],
          },
          {
            judul: 'Coba harga Rp100.000',
            langkah: [
              `Diskon ${d1}%: Rp100.000 − ${Rp(d1 * 1000)} = ${Rp(h1)}.`,
              `Diskon ${d2}% dari ${Rp(h1)}: potongannya ${Rp(pot2)}, jadi ${Rp(h1 - pot2)}.`,
              `Total hemat Rp100.000 − ${Rp(h1 - pot2)} = ${Rp(100000 - h1 + pot2)}, yaitu ${benar} dari Rp100.000.`,
            ],
          },
          {
            judul: 'Potongan kedua dari sisa',
            langkah: [
              `Diskon pertama memotong ${d1}%, sisanya ${100 - d1}% dari harga awal.`,
              `Diskon kedua memotong ${d2}% dari sisa itu: ${d2}% × ${100 - d1}% = ${A(kedua)}% dari harga awal.`,
              `Total potongan: ${d1}% + ${A(kedua)}% = ${benar}.`,
            ],
          },
        ] satisfies Cara[];
      })(),
    };
  },
  'diskon-naik-turun': (acak) => {
    // Jebakan: "naik 20% lalu turun 20% = kembali semula".
    const p = pilihAcak(acak, [10, 20, 25, 50] as const);
    const barang = pilihAcak(acak, ['cabai rawit per kg', 'bawang merah per kg', 'telur per kg'] as const);
    const awal = acakBulat(acak, 2, 8) * 20000;
    const naik = (awal * (100 + p)) / 100;
    const akhir = (naik * (100 - p)) / 100;
    const f = bulatkan(((100 + p) * (100 - p)) / 10000); // pengali gabungan
    const jadi = `Jadi, harga ${barang} sekarang ${Rp(akhir)}.`;
    return {
      tanya: `Harga ${barang} ${formatRupiah(awal)}. Minggu ini naik ${p}%, minggu depan turun ${p}%. Berapa harganya sekarang?`,
      jawab: formatRupiah(akhir),
      cocok: cocokRupiah(akhir),
      petunjuk: (m) =>
        sama(nilaiRupiah(m), awal)
          ? `Kelihatannya kembali ke semula, ya? Tapi turun ${p}% dihitung dari harga yang SUDAH naik (${formatRupiah(naik)}), yang lebih besar. Jadi potongannya lebih besar dari kenaikannya.`
          : null,
      penjelasan: `Naik ${p}%: ${formatRupiah(awal)} × ${des((100 + p) / 100)} = ${formatRupiah(naik)}. Turun ${p}%: ${formatRupiah(naik)} × ${des((100 - p) / 100)} = ${formatRupiah(akhir)}. Lebih murah dari semula!`,
      jebakan: true,
      format: FORMAT_RUPIAH,
      pahami: {
        diketahui: [`Harga awal ${Rp(awal)}`, `Naik ${p}%, lalu turun ${p}% dari harga yang sudah naik`],
        ditanya: `Berapa harga ${barang} sekarang?`,
      },
      cara: [
        {
          judul: 'Kali dengan persen',
          langkah: [
            `Naik ${p}% berarti menjadi ${100 + p}% = ${des((100 + p) / 100)}: ${Rp(awal)} × ${des((100 + p) / 100)} = ${Rp(naik)}.`,
            `Turun ${p}% berarti tinggal ${100 - p}% = ${des((100 - p) / 100)}: ${Rp(naik)} × ${des((100 - p) / 100)} = ${Rp(akhir)}.`,
            jadi,
          ],
        },
        {
          judul: 'Hitung naik dan turunnya',
          langkah: [
            `Kenaikan: ${p}% × ${Rp(awal)} = ${Rp(naik - awal)}. Harganya jadi ${Rp(awal)} + ${Rp(naik - awal)} = ${Rp(naik)}.`,
            `Penurunan: ${p}% × ${Rp(naik)} = ${Rp(naik - akhir)}. Harganya jadi ${Rp(naik)} − ${Rp(naik - akhir)} = ${Rp(akhir)}.`,
            `Penurunannya (${Rp(naik - akhir)}) lebih besar dari kenaikannya (${Rp(naik - awal)}), karena dihitung dari harga yang sudah naik.`,
            jadi,
          ],
        },
        {
          judul: 'Gabungkan jadi satu kali',
          langkah: [
            `Naik lalu turun sama dengan dikali ${des((100 + p) / 100)} × ${des((100 - p) / 100)} = ${des(f)}.`,
            `Artinya harga akhir ${A(f * 100)}% dari semula, turun ${A(100 - f * 100)}%.`,
            `${Rp(awal)} × ${des(f)} = ${Rp(akhir)}.`,
            jadi,
          ],
        },
      ],
    };
  },
  'bunga-tabungan': (acak) => {
    const modal = pilihAcak(acak, [1000000, 2000000, 500000, 5000000, 3000000] as const);
    const r = pilihAcak(acak, [2, 3, 4, 5, 6] as const);
    const t = acakBulat(acak, 1, 4);
    const bunga = (modal * r * t) / 100;
    const total = modal + bunga;
    return {
      tanya: `Kamu menabung ${formatRupiah(modal)} dengan bunga sederhana ${r}% per tahun. Berapa total uangmu setelah ${t} tahun?`,
      jawab: formatRupiah(total),
      cocok: cocokRupiah(total),
      petunjuk: (m) => {
        const y = nilaiRupiah(m);
        if (sama(y, bunga)) return `Itu bunganya saja. Total = tabungan awal + bunga.`;
        if (sama(y, modal + (modal * r) / 100) && t > 1) return `Itu bunga 1 tahun. Bunganya didapat ${t} kali (${t} tahun).`;
        return null;
      },
      penjelasan: `Bunga 1 tahun = ${r}% × ${formatRupiah(modal)} = ${formatRupiah((modal * r) / 100)}. Selama ${t} tahun: ${formatRupiah(bunga)}. Total = ${formatRupiah(modal)} + ${formatRupiah(bunga)} = ${formatRupiah(total)}.`,
      format: FORMAT_RUPIAH,
      pahami: {
        diketahui: [`Tabungan awal ${Rp(modal)}`, `Bunga sederhana ${r}% per tahun`, `Lama menabung ${t} tahun`],
        ditanya: `Berapa total uangmu setelah ${t} tahun?`,
      },
      cara: [
        {
          judul: 'Bunga per tahun',
          langkah: [
            `Bunga 1 tahun = ${r}% × ${Rp(modal)} = ${Rp(modal)} ÷ 100 × ${r} = ${Rp((modal * r) / 100)}.`,
            ...(t > 1 ? [`Selama ${t} tahun: ${t} × ${Rp((modal * r) / 100)} = ${Rp(bunga)}.`] : []),
            `Total = tabungan awal + bunga = ${Rp(modal)} + ${Rp(bunga)} = ${Rp(total)}.`,
            `Jadi, total uangmu setelah ${t} tahun ${Rp(total)}.`,
          ],
        },
        ...(t > 1
          ? [
              {
                judul: 'Jumlahkan persennya dulu',
                langkah: [
                  `Bunga sederhana ${r}% setiap tahun, selama ${t} tahun: ${t} × ${r}% = ${r * t}%.`,
                  `Bunga seluruhnya: ${r * t}% × ${Rp(modal)} = ${Rp(bunga)}.`,
                  `Total = ${Rp(modal)} + ${Rp(bunga)} = ${Rp(total)}.`,
                  `Jadi, total uangmu setelah ${t} tahun ${Rp(total)}.`,
                ],
              },
            ]
          : []),
        {
          judul: 'Kali dengan persen total',
          langkah: [
            `Tabungan awal = 100%. Ditambah bunga ${r * t}%, uangmu menjadi ${100 + r * t}% dari tabungan awal.`,
            `${100 + r * t}% × ${Rp(modal)} = ${Rp(modal)} ÷ 100 × ${100 + r * t} = ${Rp(total)}.`,
            `Jadi, total uangmu setelah ${t} tahun ${Rp(total)}.`,
          ],
        },
      ],
    };
  },
};

