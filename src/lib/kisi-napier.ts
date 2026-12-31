/**
 * Logika murni kelompok "kisi-napier": perkalian kisi (gelosia), tulang Napier,
 * porogapit (pembagian bersusun), dan ciri habis dibagi.
 */

/** Nama nilai tempat ke-k (0 = satuan). */
export function namaTempat(k: number): string {
  const nama = ['satuan', 'puluhan', 'ratusan', 'ribuan', 'puluh ribuan', 'ratus ribuan', 'jutaan'];
  return nama[k] ?? `10^${k}`;
}

export const digitDari = (n: number): number[] => String(Math.abs(Math.trunc(n))).split('').map(Number);

/* ------------------------------------------------------------------ */
/* Perkalian kisi                                                      */
/* ------------------------------------------------------------------ */

export interface SelKisi {
  /** Baris (digit ke-i pengali b, dari atas). */
  i: number;
  /** Kolom (digit ke-j bilangan a, dari kiri). */
  j: number;
  da: number;
  db: number;
  puluhan: number;
  satuan: number;
  /** Nilai tempat diagonal untuk angka puluhan dan satuan sel ini. */
  kPuluhan: number;
  kSatuan: number;
}

export interface DiagonalKisi {
  /** Nilai tempat (0 = satuan, di kanan bawah). */
  k: number;
  /** Angka-angka di dalam diagonal ini. */
  angka: number[];
  /** Simpanan yang masuk dari diagonal sebelumnya. */
  simpananMasuk: number;
  jumlah: number;
  ditulis: number;
  simpananKeluar: number;
}

export interface Kisi {
  a: number;
  b: number;
  digitA: number[];
  digitB: number[];
  /** Sel urut baris demi baris (urutan pengisian). */
  sel: SelKisi[];
  /** Diagonal urut dari kanan bawah (k = 0) ke kiri atas. */
  diagonal: DiagonalKisi[];
  hasil: number;
}

/** Bangun kisi a × b: a di atas (kolom), b di kanan (baris). */
export function buatKisi(a: number, b: number): Kisi {
  const digitA = digitDari(a);
  const digitB = digitDari(b);
  const m = digitA.length;
  const n = digitB.length;
  const sel: SelKisi[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const p = digitA[j] * digitB[i];
      const kSatuan = m - 1 - j + (n - 1 - i);
      sel.push({ i, j, da: digitA[j], db: digitB[i], puluhan: Math.floor(p / 10), satuan: p % 10, kSatuan, kPuluhan: kSatuan + 1 });
    }
  const diagonal: DiagonalKisi[] = [];
  let simpan = 0;
  for (let k = 0; k < m + n; k++) {
    // Urutan angka dalam diagonal: dari kanan atas ke kiri bawah, seperti dibaca mata.
    const angka: number[] = [];
    for (const s of sel) {
      if (s.kPuluhan === k) angka.push(s.puluhan);
      if (s.kSatuan === k) angka.push(s.satuan);
    }
    const jumlah = angka.reduce((x, y) => x + y, 0) + simpan;
    diagonal.push({ k, angka, simpananMasuk: simpan, jumlah, ditulis: jumlah % 10, simpananKeluar: Math.floor(jumlah / 10) });
    simpan = Math.floor(jumlah / 10);
  }
  const hasil = diagonal.reduce((t, d) => t + d.ditulis * 10 ** d.k, 0) + simpan * 10 ** (m + n);
  return { a, b, digitA, digitB, sel, diagonal, hasil };
}

/* ------------------------------------------------------------------ */
/* Tulang Napier: satu baris = satu baris kisi                         */
/* ------------------------------------------------------------------ */

export interface BacaNapier {
  /** Isi tiap tulang pada baris itu: [puluhan, satuan]. */
  kotak: [number, number][];
  diagonal: DiagonalKisi[];
  hasil: number;
  /** Bacaan keliru bila angka-angka hanya ditempel tanpa menjumlah diagonal. */
  bacaanTempel: number;
}

/** Baca baris `r` dari tulang-tulang berangka `digit` (mis. [4,7,2]). */
export function bacaNapier(digit: number[], r: number): BacaNapier {
  const m = digit.length;
  const kotak = digit.map((d) => [Math.floor((d * r) / 10), (d * r) % 10] as [number, number]);
  const diagonal: DiagonalKisi[] = [];
  let simpan = 0;
  for (let k = 0; k <= m; k++) {
    const angka: number[] = [];
    // diagonal k berisi puluhan tulang ke-(m-k) dan satuan tulang ke-(m-1-k)
    if (m - k >= 0 && m - k < m) angka.push(kotak[m - k][0]);
    if (m - 1 - k >= 0) angka.push(kotak[m - 1 - k][1]);
    const jumlah = angka.reduce((x, y) => x + y, 0) + simpan;
    diagonal.push({ k, angka, simpananMasuk: simpan, jumlah, ditulis: jumlah % 10, simpananKeluar: Math.floor(jumlah / 10) });
    simpan = Math.floor(jumlah / 10);
  }
  const hasil = diagonal.reduce((t, d) => t + d.ditulis * 10 ** d.k, 0) + simpan * 10 ** (m + 1);
  const bacaanTempel = Number(kotak.map(([p, s]) => `${p}${s}`).join(''));
  return { kotak, diagonal, hasil, bacaanTempel };
}

/* ------------------------------------------------------------------ */
/* Porogapit (pembagian bersusun)                                      */
/* ------------------------------------------------------------------ */

export type LangkahPorogapit =
  | { jenis: 'ambil'; kolom: number; nilai: number; teks: string }
  | { jenis: 'bagi'; kolom: number; nilai: number; hasil: number; teks: string }
  | { jenis: 'kali'; kolom: number; nilai: number; teks: string }
  | { jenis: 'kurang'; kolom: number; nilai: number; teks: string }
  | { jenis: 'turunkan'; kolom: number; digit: number; nilai: number; teks: string }
  | { jenis: 'selesai'; teks: string };

export interface Porogapit {
  a: number;
  b: number;
  digit: number[];
  langkah: LangkahPorogapit[];
  /** Digit hasil beserta kolomnya (kolom = posisi digit a yang di bawahnya). */
  digitHasil: { kolom: number; digit: number }[];
  hasil: number;
  sisa: number;
}

/** Langkah porogapit a ÷ b (a ≥ 0, b ≥ 1): bagi, kali, kurang, turunkan. */
export function buatPorogapit(a: number, b: number): Porogapit {
  if (b < 1 || !Number.isInteger(a) || !Number.isInteger(b) || a < 0) throw new Error('porogapit butuh a ≥ 0 dan b ≥ 1 bulat');
  const digit = digitDari(a);
  const L = digit.length;
  const langkah: LangkahPorogapit[] = [];
  const digitHasil: { kolom: number; digit: number }[] = [];

  let kolom = 0;
  let P = digit[0];
  while (P < b && kolom < L - 1) {
    kolom++;
    P = P * 10 + digit[kolom];
  }
  langkah.push({
    jenis: 'ambil',
    kolom,
    nilai: P,
    teks:
      kolom === 0
        ? `Mulai dari digit paling kiri: ${P}.`
        : P >= b
          ? `${digit[0]} terlalu kecil untuk dibagi ${b}, jadi kita ambil ${kolom + 1} digit sekaligus: ${P}.`
          : `${a} lebih kecil dari ${b}, jadi hasilnya 0 dan seluruh ${a} menjadi sisa.`,
  });

  for (;;) {
    const q = Math.floor(P / b);
    const kali = q * b;
    const sisa = P - kali;
    digitHasil.push({ kolom, digit: q });
    langkah.push({
      jenis: 'bagi',
      kolom,
      nilai: P,
      hasil: q,
      teks:
        q === 0
          ? `${P} ÷ ${b}: ${P} lebih kecil dari ${b}, jadi muat 0 kali. Jangan lupa tulis 0 di hasil!`
          : `${P} ÷ ${b}: berapa kali ${b} muat di ${P}? ${q} kali (${b} × ${q} = ${kali}${q < 9 ? `, sedangkan ${b} × ${q + 1} = ${b * (q + 1)} terlalu besar` : ''}). Tulis ${q} di atas.`,
    });
    langkah.push({ jenis: 'kali', kolom, nilai: kali, teks: `Kali: ${q} × ${b} = ${kali}. Tulis di bawah ${P}.` });
    langkah.push({ jenis: 'kurang', kolom, nilai: sisa, teks: `Kurang: ${P} − ${kali} = ${sisa}. Sisa ini pasti lebih kecil dari ${b}.` });
    if (kolom === L - 1) break;
    kolom++;
    const d = digit[kolom];
    P = sisa * 10 + d;
    langkah.push({ jenis: 'turunkan', kolom, digit: d, nilai: P, teks: `Turunkan digit berikutnya, ${d}. Sekarang kita punya ${P}.` });
  }
  const hasil = Math.floor(a / b);
  const sisa = a - hasil * b;
  langkah.push({
    jenis: 'selesai',
    teks: `Selesai! ${a} ÷ ${b} = ${hasil}${sisa ? ` sisa ${sisa}` : ''}. Cek: ${b} × ${hasil}${sisa ? ` + ${sisa}` : ''} = ${a}.`,
  });
  return { a, b, digit, langkah, digitHasil, hasil, sisa };
}

/* ------------------------------------------------------------------ */
/* Ciri habis dibagi                                                   */
/* ------------------------------------------------------------------ */

export const PEMBAGI_CIRI = [2, 3, 4, 5, 6, 9, 10, 11] as const;
export type PembagiCiri = (typeof PEMBAGI_CIRI)[number];

export interface HasilCiri {
  pembagi: PembagiCiri;
  habis: boolean;
  /** Ciri singkat, mis. "jumlah digit habis dibagi 3". */
  ciri: string;
  /** Alasan untuk bilangan ini. */
  alasan: string;
}

/** Jumlah digit di posisi ganjil dan genap, dihitung dari kanan (posisi 1 = satuan). */
export function jumlahBerselang(s: string): { ganjil: number[]; genap: number[] } {
  const d = s.split('').map(Number).reverse();
  return { ganjil: d.filter((_, i) => i % 2 === 0), genap: d.filter((_, i) => i % 2 === 1) };
}

const jumlah = (xs: number[]) => xs.reduce((x, y) => x + y, 0);

/** Periksa ciri habis dibagi untuk bilangan bulat tak negatif (ditulis sebagai string digit). */
export function periksaCiri(teks: string): HasilCiri[] {
  const s = teks.replace(/^0+(?=\d)/, '');
  if (!/^\d+$/.test(s)) return [];
  const digit = s.split('').map(Number);
  const akhir = digit[digit.length - 1];
  const duaAkhir = Number(s.slice(-2));
  const jd = jumlah(digit);
  const tulisJumlah = digit.length > 1 ? `${digit.join('+')} = ${jd}` : `${jd}`;
  const { ganjil, genap } = jumlahBerselang(s);
  const jg = jumlah(ganjil);
  const je = jumlah(genap);
  const selisih = Math.abs(jg - je);

  const habis2 = akhir % 2 === 0;
  const habis3 = jd % 3 === 0;
  const hasil: HasilCiri[] = [
    {
      pembagi: 2,
      habis: habis2,
      ciri: 'digit terakhir genap (0, 2, 4, 6, 8)',
      alasan: `Digit terakhir ${akhir}, ${habis2 ? 'genap' : 'ganjil'}.`,
    },
    {
      pembagi: 3,
      habis: habis3,
      ciri: 'jumlah digitnya habis dibagi 3',
      alasan: `Jumlah digit ${tulisJumlah}, ${habis3 ? '' : 'tidak '}habis dibagi 3.`,
    },
    {
      pembagi: 4,
      habis: duaAkhir % 4 === 0,
      ciri: 'dua digit terakhir habis dibagi 4',
      alasan: `Dua digit terakhir ${s.length > 1 ? s.slice(-2) : s}; ${duaAkhir} ${duaAkhir % 4 === 0 ? '' : 'tidak '}habis dibagi 4.`,
    },
    {
      pembagi: 5,
      habis: akhir === 0 || akhir === 5,
      ciri: 'digit terakhir 0 atau 5',
      alasan: `Digit terakhir ${akhir}${akhir === 0 || akhir === 5 ? '.' : ', bukan 0 atau 5.'}`,
    },
    {
      pembagi: 6,
      habis: habis2 && habis3,
      ciri: 'habis dibagi 2 dan habis dibagi 3',
      alasan: `${habis2 ? 'Habis' : 'Tidak habis'} dibagi 2 dan ${habis3 ? 'habis' : 'tidak habis'} dibagi 3${habis2 && habis3 ? '.' : '; keduanya harus terpenuhi.'}`,
    },
    {
      pembagi: 9,
      habis: jd % 9 === 0,
      ciri: 'jumlah digitnya habis dibagi 9',
      alasan: `Jumlah digit ${tulisJumlah}, ${jd % 9 === 0 ? '' : 'tidak '}habis dibagi 9.`,
    },
    {
      pembagi: 10,
      habis: akhir === 0,
      ciri: 'digit terakhir 0',
      alasan: `Digit terakhir ${akhir}${akhir === 0 ? '.' : ', bukan 0.'}`,
    },
    {
      pembagi: 11,
      habis: selisih % 11 === 0,
      ciri: 'selisih jumlah digit posisi ganjil dan genap (dari kanan) habis dibagi 11',
      alasan: `Posisi ganjil dari kanan: ${ganjil.join('+')} = ${jg}; posisi genap: ${genap.length ? `${genap.join('+')} = ${je}` : '0'}. Selisih ${selisih}, ${selisih % 11 === 0 ? '' : 'tidak '}habis dibagi 11.`,
    },
  ];
  return hasil;
}
