/**
 * Arena latihan: Arena kuadrat & akar. Lihat docs/SPEC.md F9 (dan F6 untuk aturan "banyak cara").
 * Semua soal mengikuti tipe Soal (src/lib/soal/jenis.ts) sehingga bisa dipakai KartuSoal.
 * Fungsi murni: semua keacakan datang dari parameter `acak`.
 */
import { acakBulat, faktorisasiPrima, formatDesimal, pilihAcak, sederhanakanAkar } from '../matematika.ts';
import { bacaAkar, faktorKuadrat, kelompokPangkat, kuadratSempurna, tulisPangkat } from '../faktor-akar.ts';
import { tulisAkar } from '../soal/akar.ts';
import { cocokTeks, kocok, type Cara, type Soal } from '../soal/jenis.ts';
import { angka, type BabArena, type ModeArena } from './jenis.ts';

/* ------------------------------------------------------------ bantuan */

/** Tulis bilangan bulat dengan titik ribuan bila ≥ 10.000 (gaya Indonesia): 16900 → "16.900". */
export const rb = (n: number) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(n));

/**
 * Baca jawaban bilangan bulat: "1225", "1.225" (titik ribuan), "12 100", "144 m²", "30 cm", "12,0".
 * null bila tidak terbaca atau bukan bilangan bulat.
 */
export function bacaBulat(teks: string): number | null {
  let t = teks.trim().toLowerCase();
  t = t.replace(/\s*(?:c?m|meter|sentimeter)(?:\s*(?:²|2|persegi))?$/, '');
  t = t.replace(/\s+/g, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const m = t.match(/^(\d+)(?:[.,]0+)?$/);
  return m ? Number(m[1]) : null;
}
const cocokBulat = (target: number) => (m: string) => bacaBulat(m) === target;

/** Angka satuan u (0–9) yang kuadratnya bersatuan d. */
const satuanKuadrat = (d: number) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((u) => (u * u) % 10 === d);
/** Angka satuan pangkat tiga → angka satuan akarnya (selalu tunggal). */
const SATUAN_KUBIK: Record<number, number> = { 0: 0, 1: 1, 8: 2, 7: 3, 4: 4, 5: 5, 6: 6, 3: 7, 2: 8, 9: 9 };

/** Akar kuadrat bulat bila n kuadrat sempurna, selain itu null. */
const akarBulat = (n: number) => (kuadratSempurna(n) ? Math.round(Math.sqrt(n)) : null);
/** Akar pangkat tiga bulat bila n kubik sempurna, selain itu null. */
function akarTigaBulat(n: number): number | null {
  if (!Number.isInteger(n) || n < 0) return null;
  const k = Math.round(Math.cbrt(n));
  return k * k * k === n ? k : null;
}

/** a × b dengan memecah a menjadi puluhan + satuan (atau ratusan + sisanya). Hasil: langkah-langkah. */
function pecahKali(a: number, b: number): string[] {
  const p = a >= 100 ? a - (a % 100) : a >= 10 ? a - (a % 10) : a > 5 ? 5 : 0;
  const q = a - p;
  if (p === 0 || q === 0) return [`${rb(a)} × ${rb(b)} = ${rb(a * b)}.`];
  return [`Pecah ${a} menjadi ${p} + ${q}: ${rb(a)} × ${rb(b)} = (${p} × ${rb(b)}) + (${q} × ${rb(b)}).`, `${p} × ${rb(b)} = ${rb(p * b)} dan ${q} × ${rb(b)} = ${rb(q * b)}.`, `Jumlahkan: ${rb(p * b)} + ${rb(q * b)} = ${rb(a * b)}.`];
}

/** Ganti langkah terakhir setiap cara dengan kalimat "Jadi, …" (untuk soal cerita). */
const tutupCerita = (cara: Cara[], jadi: string): Cara[] => cara.map((c) => ({ judul: c.judul, langkah: [...c.langkah.slice(0, -1), jadi] }));

/* ------------------------------------------------------------ kuadrat */

/** Cara menghitung n². Langkah terakhir setiap cara adalah kesimpulan "Jadi n² = …". */
export function caraKuadrat(n: number): Cara[] {
  const h = n * n;
  const q = n % 10;
  const p = n - q;
  const akhir = `Jadi ${n}² = ${rb(h)}.`;
  const cara: Cara[] = [];

  // Cara 1: kali langsung.
  if (n >= 10 && q === 0) {
    let z = 0, b = n;
    while (b % 10 === 0) {
      b /= 10;
      z++;
    }
    cara.push({
      judul: 'Kalikan tanpa nol, lalu tambah nol',
      langkah: [`${n}² = ${n} × ${n}. Sisihkan dulu angka nolnya: ${b} × ${b} = ${rb(b * b)}.`, `Setiap ${n} punya ${z} nol, jadi tambahkan ${2 * z} nol di belakang: ${rb(h)}.`, akhir],
    });
  } else {
    cara.push({ judul: 'Kali dirinya sendiri', langkah: [`${n}² artinya ${n} × ${n}, bukan ${n} × 2.`, ...pecahKali(n, n), akhir] });
  }

  // Cara 2: (a + b)², atau dari kuadrat sebelumnya untuk bilangan satu angka.
  if (n >= 10) {
    const [a, b] = q !== 0 ? [p, q] : n === 10 ? [5, 5] : [n - 10, 10];
    cara.push({
      judul: 'Rumus (a + b)²',
      langkah: [
        `Tulis ${n} = ${a} + ${b}. Rumusnya (a + b)² = a² + 2ab + b².`,
        `a² = ${a}² = ${rb(a * a)}; 2ab = 2 × ${a} × ${b} = ${rb(2 * a * b)}; b² = ${b}² = ${b * b}.`,
        `Jumlahkan: ${rb(a * a)} + ${rb(2 * a * b)} + ${b * b} = ${rb(h)}.`,
        akhir,
      ],
    });
  } else {
    const m = n - 1;
    cara.push({
      judul: 'Dari kuadrat sebelumnya',
      langkah: [
        `Mulai dari ${m}² = ${m * m}: persegi ${m} × ${m} ubin.`,
        `Supaya jadi ${n} × ${n}, tambah satu baris dan satu kolom: ${m} + ${n} = ${m + n} ubin.`,
        `${m * m} + ${m + n} = ${h}.`,
        akhir,
      ],
    });
  }

  // Cara 3: trik akhiran 5, atau geser ke puluhan terdekat.
  if (q === 5) {
    const t = (n - 5) / 10;
    cara.push({
      judul: 'Trik akhiran 5',
      langkah: [
        `${n} berakhiran 5. Ambil angka di depan 5, yaitu ${t}.`,
        `Kalikan dengan bilangan sesudahnya: ${t} × ${t + 1} = ${t * (t + 1)}.`,
        `Tulis 25 di belakangnya: ${t * (t + 1) || ''}25.`,
        akhir,
      ],
    });
  } else if (n >= 10 && q !== 0) {
    const d = q < 5 ? q : 10 - q;
    const x = n - d, y = n + d;
    cara.push({
      judul: 'Geser ke puluhan terdekat',
      langkah: [
        `Rumusnya n² = (n − d) × (n + d) + d². Pilih d = ${d} supaya salah satu bilangan jadi puluhan bulat.`,
        `(${n} − ${d}) × (${n} + ${d}) = ${x} × ${y} = ${rb(x * y)}.`,
        `Tambah d² = ${d}² = ${d * d}: ${rb(x * y)} + ${d * d} = ${rb(h)}.`,
        akhir,
      ],
    });
  }
  return cara;
}

export function soalKuadrat(n: number): Soal {
  const h = n * n;
  const q = n % 10, p = n - q;
  const t = (n - 5) / 10;
  return {
    tanya: `Berapa ${n}² ?`,
    jawab: rb(h),
    masukan: 'angka',
    cocok: cocokBulat(h),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === h) return null;
      if (x === 2 * n) return `${n}² artinya ${n} × ${n}, bukan ${n} × 2. Bayangkan persegi ${n} ubin kali ${n} ubin.`;
      if (q === 5 && n >= 15 && x === t * t * 100 + 25) return `Hampir! Pada trik akhiran 5, angka depannya dikali bilangan SESUDAHNYA: ${t} × ${t + 1}, bukan ${t} × ${t}.`;
      if (n >= 10 && q !== 0 && x === p * p + q * q)
        return `Kamu menghitung ${p}² + ${q}² saja. Bagian tengahnya lupa: (a + b)² = a² + 2ab + b², jadi masih ditambah 2 × ${p} × ${q} = ${2 * p * q}.`;
      if (x % 10 === 2 || x % 10 === 3 || x % 10 === 7 || x % 10 === 8) return 'Bilangan kuadrat tidak pernah berakhiran 2, 3, 7, atau 8. Coba hitung ulang.';
      return null;
    },
    penjelasan: `${n}² = ${n} × ${n} = ${rb(h)}, yaitu banyak ubin pada persegi bersisi ${n}.`,
    jebakan: n >= 10 && q !== 0,
    cara: caraKuadrat(n),
  };
}

/* ------------------------------------------------------------ akar kuadrat */

/** Cara mencari √n (n kuadrat sempurna). Langkah terakhir setiap cara adalah kesimpulan. */
export function caraAkar(n: number): Cara[] {
  const k = Math.round(Math.sqrt(n));
  const d = n % 10;
  const A = Math.floor(n / 100);
  const t = Math.floor(Math.sqrt(A));
  const sat = satuanKuadrat(d);
  const calon = sat.map((u) => 10 * t + u).filter((c) => c > 0);
  const akhir = `Jadi √${rb(n)} = ${k}.`;
  const tebak: string[] = [`Angka satuan ${rb(n)} adalah ${d}. Bilangan yang kuadratnya bersatuan ${d} berakhiran ${sat.join(' atau ')}.`];
  if (A === 0) tebak.push(`${n} kurang dari 100, jadi akarnya bilangan satu angka.`);
  else tebak.push(`Tutup dua angka terakhir: tersisa ${A}. Kuadrat terbesar yang tidak lebih dari ${A} adalah ${t}² = ${t * t}, jadi angka depannya ${t}.`);
  if (calon.length > 1) {
    const tengah = 10 * t + 5;
    const kecil = n < tengah * tengah;
    tebak.push(
      `Calonnya ${calon.join(' atau ')}. Bandingkan dengan ${tengah}² = ${rb(tengah * tengah)}: ${rb(n)} ${kecil ? 'lebih kecil' : 'lebih besar'}, jadi pilih yang ${kecil ? 'lebih kecil' : 'lebih besar'}, yaitu ${k}.`,
    );
  } else tebak.push(`Calonnya hanya ${k}.`);
  const fp = faktorisasiPrima(n);
  const fk = faktorisasiPrima(k);
  return [
    { judul: 'Tebak satuan, lalu puluhan', langkah: [...tebak, akhir] },
    {
      judul: 'Faktorisasi prima',
      langkah: [
        `${rb(n)} = ${tulisPangkat(fp)}.`,
        `Akar kuadrat = bagi setiap pangkat dengan 2: ${tulisPangkat(fk)}${fk.length > 1 ? ` = ${k}` : ''}.`,
        akhir,
      ],
    },
    {
      judul: 'Apit lalu cek',
      langkah: [
        `Cari bilangan yang jika dikali dirinya sendiri hasilnya ${rb(n)}.`,
        `${k - 1}² = ${rb((k - 1) ** 2)} masih kurang, ${k + 1}² = ${rb((k + 1) ** 2)} sudah lebih.`,
        `Cek ${k}: ${k} × ${k} = ${rb(n)}. Pas!`,
        akhir,
      ],
    },
  ];
}

export function soalAkar(n: number): Soal {
  const k = Math.round(Math.sqrt(n));
  const d = n % 10, t = Math.floor(Math.sqrt(Math.floor(n / 100)));
  const calonLain = satuanKuadrat(d).map((u) => 10 * t + u).filter((c) => c > 0 && c !== k);
  return {
    tanya: `Berapa √${rb(n)} ?`,
    jawab: String(k),
    masukan: 'angka',
    cocok: cocokBulat(k),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === k) return null;
      if (x * 2 === n) return `Akar bukan dibagi 2. Cari bilangan yang jika dikali dirinya sendiri hasilnya ${rb(n)}.`;
      if (calonLain.includes(x)) return `Angka satuannya sudah cocok, tapi ${x}² = ${rb(x * x)}, bukan ${rb(n)}. Coba calon yang satunya.`;
      if (x * x < n) return `${x}² = ${rb(x * x)}, masih kurang dari ${rb(n)}. Akarnya lebih besar.`;
      return `${x}² = ${rb(x * x)}, sudah lebih dari ${rb(n)}. Akarnya lebih kecil.`;
    },
    penjelasan: `${k} × ${k} = ${rb(n)}, jadi √${rb(n)} = ${k}. Persegi seluas ${rb(n)} ubin punya sisi ${k}.`,
    jebakan: calonLain.length > 0,
    cara: caraAkar(n),
  };
}

/* ------------------------------------------------------------ taksiran */

const antara = (x: number) => `${x} dan ${x + 1}`;

/** √n di antara dua bilangan bulat (pilihan ganda). Tanpa `acak`, urutan pilihan diputar menurut n. */
export function soalAntara(n: number, acak?: () => number): Soal {
  const k = Math.floor(Math.sqrt(n));
  const benar = antara(k);
  const setengah = Math.floor(n / 2);
  const kecoh = [antara(k - 1), antara(k + 1), [k - 1, k, k + 1].includes(setengah) || setengah < 1 ? antara(k + 2) : antara(setengah)];
  const geser = n % 4;
  const urut = [benar, ...kecoh];
  const pilihan = acak ? kocok(acak, urut) : [...urut.slice(geser), ...urut.slice(0, geser)];
  const cara: Cara[] = [
    {
      judul: 'Apit di antara dua kuadrat',
      langkah: [
        `Cari dua bilangan kuadrat berurutan yang mengapit ${rb(n)}: ${k}² = ${rb(k * k)} dan ${k + 1}² = ${rb((k + 1) ** 2)}.`,
        `${rb(k * k)} < ${rb(n)} < ${rb((k + 1) ** 2)}, jadi ${k} < √${rb(n)} < ${k + 1}.`,
        `Jadi √${rb(n)} ada di antara ${k} dan ${k + 1}.`,
      ],
    },
    {
      judul: 'Garis bilangan',
      langkah: [
        `Buat dua garis sejajar. Garis atas: ${k - 1}, ${k}, ${k + 1}, ${k + 2}. Garis bawah (kuadratnya): ${rb((k - 1) ** 2)}, ${rb(k * k)}, ${rb((k + 1) ** 2)}, ${rb((k + 2) ** 2)}.`,
        `Letakkan ${rb(n)} di garis bawah: jatuh di antara ${rb(k * k)} dan ${rb((k + 1) ** 2)}.`,
        `Naik ke garis atas: √${rb(n)} ada di antara ${k} dan ${k + 1}.`,
      ],
    },
  ];
  if (n >= 100) {
    const A = Math.floor(n / 100), t = Math.floor(Math.sqrt(A));
    cara.push({
      judul: 'Tutup dua angka terakhir',
      langkah: [
        `Tutup dua angka terakhir ${rb(n)}: tersisa ${A}. ${t}² = ${t * t} ≤ ${A} < ${(t + 1) ** 2} = ${t + 1}², jadi √${rb(n)} ada di antara ${10 * t} dan ${10 * t + 10}.`,
        `Sekarang cari di rentang itu: ${k}² = ${rb(k * k)} dan ${k + 1}² = ${rb((k + 1) ** 2)} mengapit ${rb(n)}.`,
        `Jadi √${rb(n)} ada di antara ${k} dan ${k + 1}.`,
      ],
    });
  }
  return {
    tanya: `√${rb(n)} terletak di antara dua bilangan bulat berurutan. Yang mana?`,
    jawab: benar,
    cocok: cocokTeks(benar),
    pilihan,
    petunjuk: (j) => {
      if (j === benar) return null;
      if (j === antara(k - 1)) return `${k}² = ${rb(k * k)} masih lebih kecil dari ${rb(n)}, jadi √${rb(n)} sudah lewat ${k}.`;
      if (j === antara(k + 1)) return `${k + 1}² = ${rb((k + 1) ** 2)} sudah lebih besar dari ${rb(n)}, jadi √${rb(n)} belum sampai ${k + 1}.`;
      if (j === antara(setengah)) return `Akar bukan dibagi 2. Cari dua bilangan kuadrat yang mengapit ${rb(n)}.`;
      return `${k + 2}² = ${rb((k + 2) ** 2)} jauh lebih besar dari ${rb(n)}. Cari dua kuadrat yang mengapit ${rb(n)}.`;
    },
    penjelasan: `${k}² = ${rb(k * k)} dan ${k + 1}² = ${rb((k + 1) ** 2)}. ${rb(n)} ada di antaranya, jadi √${rb(n)} ada di antara ${k} dan ${k + 1}.`,
    jebakan: true,
    cara,
  };
}

export function soalDekat(n: number): Soal {
  const k = Math.floor(Math.sqrt(n));
  const dekat = n <= k * k + k ? k : k + 1;
  const bawah = n - k * k, atas = (k + 1) ** 2 - n;
  const tengah = formatDesimal(k + 0.5);
  const tengah2 = formatDesimal((k + 0.5) ** 2);
  return {
    tanya: `√${rb(n)} lebih dekat ke bilangan bulat berapa?`,
    jawab: String(dekat),
    masukan: 'angka',
    cocok: cocokBulat(dekat),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === dekat) return null;
      if (x === k || x === k + 1) return `Betul, √${rb(n)} ada di antara ${k} dan ${k + 1}. Sekarang bandingkan jaraknya: ${rb(n)} lebih dekat ke ${rb(dekat * dekat)} = ${dekat}².`;
      if (Math.abs(x - n / 2) <= 1) return `Akar bukan dibagi 2. Cari dulu dua bilangan kuadrat yang mengapit ${rb(n)}.`;
      return null;
    },
    penjelasan: `√${rb(n)} ≈ ${formatDesimal(Math.sqrt(n), 2)}. ${k}² = ${rb(k * k)} dan ${k + 1}² = ${rb((k + 1) ** 2)}, jadi yang paling dekat adalah ${dekat}.`,
    cara: [
      {
        judul: 'Apit lalu bandingkan jarak',
        langkah: [
          `${k}² = ${rb(k * k)} dan ${k + 1}² = ${rb((k + 1) ** 2)}, jadi √${rb(n)} ada di antara ${k} dan ${k + 1}.`,
          `Jarak ${rb(n)} ke ${rb(k * k)} adalah ${bawah}; jarak ${rb(n)} ke ${rb((k + 1) ** 2)} adalah ${atas}.`,
          `${rb(n)} lebih dekat ke ${rb(dekat * dekat)}, jadi √${rb(n)} lebih dekat ke ${dekat}.`,
        ],
      },
      {
        judul: 'Kuadratkan titik tengah',
        langkah: [
          `√${rb(n)} ada di antara ${k} dan ${k + 1}. Titik tengahnya ${tengah}.`,
          `${tengah}² = ${tengah2}.`,
          dekat === k
            ? `${rb(n)} < ${tengah2}, jadi √${rb(n)} < ${tengah}: lebih dekat ke ${k}.`
            : `${rb(n)} > ${tengah2}, jadi √${rb(n)} > ${tengah}: lebih dekat ke ${k + 1}.`,
        ],
      },
      {
        judul: 'Trik k² + k',
        langkah: [
          `Batas tengah antara ${k}² dan ${k + 1}² kira-kira ${k}² + ${k} = ${rb(k * k + k)}.`,
          dekat === k
            ? `${rb(n)} ≤ ${rb(k * k + k)}, jadi √${rb(n)} lebih dekat ke ${k}.`
            : `${rb(n)} > ${rb(k * k + k)}, jadi √${rb(n)} lebih dekat ke ${k + 1}.`,
        ],
      },
    ],
  };
}

/* ------------------------------------------------------------ pangkat tiga */

export function soalPangkatTiga(k: number): Soal {
  const k2 = k * k, h = k2 * k;
  const fk = faktorisasiPrima(k);
  const cara: Cara[] = [
    { judul: 'Kali dua tahap', langkah: [`${k}³ = ${k} × ${k} × ${k}.`, `${k} × ${k} = ${k2}.`, `${k2} × ${k} = ${rb(h)}.`, `Jadi ${k}³ = ${rb(h)}.`] },
    {
      judul: 'Bayangkan kubus',
      langkah: [
        `Kubus ${k} × ${k} × ${k} tersusun dari ${k} lapis kubus kecil.`,
        `Satu lapis berisi ${k} × ${k} = ${k2} kubus kecil.`,
        ...pecahKali(k, k2).map((l, i) => (i === 0 ? `Ada ${k} lapis, jadi hitung ${k} × ${k2}. ${l}` : l)),
        `Jadi ${k}³ = ${rb(h)}.`,
      ],
    },
  ];
  if (fk.length > 1) {
    const kel = tulisPangkat(fk);
    const tiga = tulisPangkat([...fk, ...fk, ...fk]);
    const nilai = kelompokPangkat(k).map(([p, e]) => p ** (3 * e));
    cara.push({
      judul: 'Faktorisasi prima',
      langkah: [`${k} = ${kel}.`, `Pangkat tiga = kalikan setiap pangkat dengan 3: ${k}³ = ${tiga}.`, `Hitung: ${tiga} = ${nilai.map(rb).join(' × ')} = ${rb(h)}.`, `Jadi ${k}³ = ${rb(h)}.`],
    });
  }
  return {
    tanya: `Berapa ${k}³ ?`,
    jawab: rb(h),
    masukan: 'angka',
    cocok: cocokBulat(h),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === h) return null;
      if (x === 3 * k) return `${k}³ artinya ${k} × ${k} × ${k}, bukan ${k} × 3.`;
      if (x === k2) return `Itu baru ${k} × ${k} = ${k}². Kalikan sekali lagi dengan ${k}.`;
      const uh = ((k % 10) ** 3) % 10;
      if (x % 10 !== uh) return `Cek angka satuannya: ${k % 10}³ berakhiran ${uh}, jadi ${k}³ juga berakhiran ${uh}.`;
      return null;
    },
    penjelasan: `${k}³ = ${k} × ${k} × ${k} = ${rb(h)}, yaitu banyak kubus kecil dalam kubus bersisi ${k}.`,
    jebakan: true,
    cara,
  };
}

export function soalAkarTiga(n: number): Soal {
  const k = Math.round(Math.cbrt(n));
  const d = n % 10, u = SATUAN_KUBIK[d];
  const A = Math.floor(n / 1000);
  let t = 0;
  while ((t + 1) ** 3 <= A) t++;
  const akhir = `Jadi ∛${rb(n)} = ${k}.`;
  const tebak = [`Angka satuan ${rb(n)} adalah ${d}. Dari angka 0 sampai 9, hanya ${u} yang pangkat tiganya (${u}³ = ${u ** 3}) berakhiran ${d}, jadi satuan akarnya ${u}.`];
  tebak.push(
    A === 0
      ? `${n} kurang dari 1000 = 10³, jadi akarnya bilangan satu angka: ${u}.`
      : `Tutup tiga angka terakhir: tersisa ${A}. Pangkat tiga terbesar yang tidak lebih dari ${A} adalah ${t}³ = ${t ** 3}, jadi angka depannya ${t}.`,
  );
  const fp = faktorisasiPrima(n), fk = faktorisasiPrima(k);
  return {
    tanya: `Berapa ∛${rb(n)} ?`,
    jawab: String(k),
    masukan: 'angka',
    cocok: cocokBulat(k),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === k) return null;
      if (x * 3 === n) return `Akar pangkat tiga bukan dibagi 3. Cari bilangan yang dikali dirinya sendiri TIGA kali hasilnya ${rb(n)}.`;
      if (x * x === n) return `${x} × ${x} = ${rb(n)}, itu akar kuadrat (dua kali). Akar pangkat tiga butuh tiga kali: ${k} × ${k} × ${k} = ${rb(n)}.`;
      if (x % 10 !== u) return `Lihat angka satuannya: ${rb(n)} berakhiran ${d}, jadi akarnya pasti berakhiran ${u}.`;
      return `${x}³ = ${rb(x ** 3)}, bukan ${rb(n)}. Cek lagi angka depannya.`;
    },
    penjelasan: `${k} × ${k} × ${k} = ${rb(n)}, jadi ∛${rb(n)} = ${k}. Kubus berisi ${rb(n)} kubus kecil punya rusuk ${k}.`,
    jebakan: kuadratSempurna(n),
    cara: [
      { judul: 'Tebak satuan, lalu puluhan', langkah: [...tebak, akhir] },
      {
        judul: 'Faktorisasi prima',
        langkah: [`${rb(n)} = ${tulisPangkat(fp)}.`, `Akar pangkat tiga = bagi setiap pangkat dengan 3: ${tulisPangkat(fk)}${fk.length > 1 ? ` = ${k}` : ''}.`, akhir],
      },
      { judul: 'Cek dengan mengalikan', langkah: [`Coba ${k}: ${k} × ${k} = ${k * k}.`, `${k * k} × ${k} = ${rb(n)}. Pas!`, akhir] },
    ],
  };
}

/* ------------------------------------------------------------ bentuk akar */

/** Langkah "pohon faktor, pasangkan faktor yang sama" untuk √n. */
function pasangkan(n: number): string[] {
  const fp = faktorisasiPrima(n);
  const pasangan: number[] = [];
  const sisa: number[] = [];
  for (let i = 0; i < fp.length; i++) {
    if (fp[i] === fp[i + 1]) {
      pasangan.push(fp[i]);
      i++;
    } else sisa.push(fp[i]);
  }
  const { luar, dalam } = sederhanakanAkar(n);
  return [
    `Pohon faktor: ${n} = ${fp.join(' × ')}.`,
    `Pasangkan faktor yang sama: ${[...pasangan.map((p) => `(${p} × ${p})`), ...sisa.map(String)].join(' × ')}.`,
    `Setiap pasangan keluar dari akar sebagai satu bilangan: ${pasangan.length > 1 ? `${pasangan.join(' × ')} = ${luar}` : luar}.`,
    sisa.length ? `Yang tidak punya pasangan tetap di dalam akar: √${sisa.length > 1 ? `(${sisa.join(' × ')}) = √${dalam}` : dalam}.` : 'Semua faktor punya pasangan, jadi tidak ada yang tertinggal di dalam akar.',
    `Jadi √${n} = ${tulisAkar(luar, dalam)}.`,
  ];
}

/** Keluarkan faktor kuadrat terkecil berulang-ulang. null bila hanya satu tahap. */
function bertahap(n: number): string[] | null {
  let luar = 1, dalam = n;
  const tahap: string[] = [];
  for (;;) {
    let p = 2;
    while (p * p <= dalam && dalam % (p * p) !== 0) p++;
    if (p * p > dalam) break;
    const baru = tulisAkar(luar * p, dalam / (p * p));
    tahap.push(
      luar === 1
        ? `√${dalam} = √(${p * p} × ${dalam / (p * p)}) = ${baru}.`
        : `√${dalam} = √(${p * p} × ${dalam / (p * p)}) = ${tulisAkar(p, dalam / (p * p))}, jadi ${tulisAkar(luar, dalam)} = ${luar} × ${tulisAkar(p, dalam / (p * p))} = ${baru}.`,
    );
    luar *= p;
    dalam /= p * p;
  }
  if (tahap.length < 2) return null;
  return ['Tidak perlu langsung menemukan kuadrat terbesar. Keluarkan kuadrat kecil dulu, lalu ulangi.', ...tahap, `Tidak ada faktor kuadrat lagi. Jadi √${n} = ${tulisAkar(luar, dalam)}.`];
}

export function soalSederhana(n: number): Soal {
  const { luar, dalam } = sederhanakanAkar(n);
  const jawab = tulisAkar(luar, dalam);
  const fk = faktorKuadrat(n);
  const l3 = bertahap(n);
  return {
    tanya: `Sederhanakan √${n}.`,
    jawab,
    format: 'contoh: 6√2 (boleh ketik 6v2 atau 6 akar 2)',
    cocok: (m) => {
      const x = bacaAkar(m);
      return x !== null && x.luar === luar && x.dalam === dalam;
    },
    petunjuk: (m) => {
      const x = bacaAkar(m);
      if (!x) return 'Tulis dalam bentuk seperti 6√2 (boleh juga 6v2 atau 6 akar 2).';
      if (x.luar === luar && x.dalam === dalam) return null;
      if (x.luar * x.luar * x.dalam === n) return `Nilainya sudah benar, tapi √${x.dalam} masih bisa disederhanakan. Pakai faktor kuadrat TERBESAR dari ${n}, yaitu ${luar * luar}.`;
      if (x.luar * x.dalam === n && x.luar > 1 && kuadratSempurna(x.luar))
        return `${x.luar} itu faktor kuadratnya. Yang keluar dari akar adalah akarnya: √${x.luar} = ${Math.round(Math.sqrt(x.luar))}, bukan ${x.luar}.`;
      return `Cek: (${tulisAkar(x.luar, x.dalam)})² = ${x.luar}² × ${x.dalam} = ${x.luar * x.luar * x.dalam}, bukan ${n}.`;
    },
    penjelasan: `Faktor kuadrat terbesar dari ${n} adalah ${luar * luar}. √${n} = √${luar * luar} × √${dalam} = ${jawab}.`,
    jebakan: fk.length > 1,
    cara: [
      {
        judul: 'Kuadrat terbesar yang membagi',
        langkah: [
          fk.length > 1 ? `Faktor kuadrat dari ${n}: ${fk.join(', ')}. Yang terbesar ${luar * luar}.` : `Satu-satunya faktor kuadrat dari ${n} adalah ${luar * luar}.`,
          `${n} = ${luar * luar} × ${dalam}, jadi √${n} = √${luar * luar} × √${dalam}.`,
          `√${luar * luar} = ${luar}. Jadi √${n} = ${jawab}.`,
        ],
      },
      { judul: 'Pohon faktor, pasangkan', langkah: pasangkan(n) },
      l3
        ? { judul: 'Sederhanakan bertahap', langkah: l3 }
        : {
            judul: 'Cek dengan mengkuadratkan',
            langkah: [
              `Tebak bentuknya dari kuadrat yang kamu hafal: ${n} = ${luar * luar} × ${dalam}, jadi calonnya ${jawab}.`,
              `Cek: (${jawab})² = ${luar}² × ${dalam} = ${luar * luar} × ${dalam} = ${n}. Cocok.`,
              dalam === 1 ? `Tidak ada akar yang tersisa. Jadi √${n} = ${jawab}.` : `${dalam} tidak bisa dibagi 4, 9, 25, 49, …, jadi sudah paling sederhana. Jadi √${n} = ${jawab}.`,
            ],
          },
    ],
  };
}

/* ------------------------------------------------------------ cerita luas ↔ sisi */

interface Konteks {
  tokoh: string;
  benda: string;
  sat: 'm' | 'cm';
  tepi: string;
}
const KONTEKS: readonly Konteks[] = [
  { tokoh: 'Bu Sari', benda: 'kebun sayur', sat: 'm', tepi: 'pagar bambu' },
  { tokoh: 'Pak Made', benda: 'kolam ikan', sat: 'm', tepi: 'batu pembatas' },
  { tokoh: 'Dimas', benda: 'taplak meja', sat: 'cm', tepi: 'renda' },
  { tokoh: 'Ayu', benda: 'sapu tangan', sat: 'cm', tepi: 'pita' },
  { tokoh: 'Nadia', benda: 'papan gabus', sat: 'cm', tepi: 'bingkai kayu' },
  { tokoh: 'Pak Yusuf', benda: 'lahan jemur padi', sat: 'm', tepi: 'tali pembatas' },
];

/** Luas → sisi. */
export function soalLuasKeSisi(s: number, kx: Konteks): Soal {
  const L = s * s;
  const { tokoh, benda, sat } = kx;
  const jadi = `Jadi, panjang sisi ${benda} ${tokoh} ${s} ${sat}.`;
  const cara = tutupCerita(caraAkar(L), jadi);
  cara[0].langkah.unshift(`Luas persegi = sisi × sisi, jadi sisi = √luas = √${rb(L)}.`);
  return {
    tanya: `${tokoh} punya ${benda} berbentuk persegi dengan luas ${rb(L)} ${sat}². Berapa ${sat} panjang sisinya?`,
    jawab: `${s} ${sat}`,
    masukan: 'angka',
    format: 'jawab dengan angka saja',
    cocok: cocokBulat(s),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === s) return null;
      if (x * 2 === L) return `Sisi bukan luas dibagi 2. Cari bilangan yang jika dikali dirinya sendiri hasilnya ${rb(L)}.`;
      if (x * 4 === L) return `Luas dibagi 4 itu cara mencari sisi dari KELILING, bukan dari luas. Dari luas, sisi = √luas.`;
      return `Cek: ${x} × ${x} = ${rb(x * x)}, bukan ${rb(L)}.`;
    },
    penjelasan: `Sisi = √${rb(L)} = ${s} ${sat}, karena ${s} × ${s} = ${rb(L)}.`,
    pahami: { diketahui: [`${benda[0].toUpperCase()}${benda.slice(1)} berbentuk persegi.`, `Luasnya ${rb(L)} ${sat}².`], ditanya: `Panjang sisinya (dalam ${sat}).` },
    cara,
  };
}

/** Sisi → luas. */
export function soalSisiKeLuas(s: number, kx: Konteks): Soal {
  const L = s * s;
  const { tokoh, benda, sat } = kx;
  const jadi = `Jadi, luas ${benda} ${tokoh} ${rb(L)} ${sat}².`;
  const cara = tutupCerita(caraKuadrat(s), jadi);
  cara[0].langkah.unshift(`Luas persegi = sisi × sisi = ${s}².`);
  return {
    tanya: `${benda[0].toUpperCase()}${benda.slice(1)} ${tokoh} berbentuk persegi dengan sisi ${s} ${sat}. Berapa ${sat}² luasnya?`,
    jawab: `${rb(L)} ${sat}²`,
    masukan: 'angka',
    format: 'jawab dengan angka saja',
    cocok: cocokBulat(L),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === L) return null;
      if (x === 4 * s) return `${4 * s} ${sat} itu keliling (panjang tepinya). Luas = sisi × sisi.`;
      if (x === 2 * s) return `Luas persegi = sisi × sisi = ${s} × ${s}, bukan ${s} × 2.`;
      return null;
    },
    penjelasan: `Luas persegi = sisi × sisi = ${s} × ${s} = ${rb(L)} ${sat}².`,
    pahami: { diketahui: [`${benda[0].toUpperCase()}${benda.slice(1)} berbentuk persegi.`, `Panjang sisinya ${s} ${sat}.`], ditanya: `Luasnya (dalam ${sat}²).` },
    cara,
  };
}

/** Luas → keliling (panjang tepi). */
export function soalLuasKeKeliling(s: number, kx: Konteks): Soal {
  const L = s * s, K = 4 * s;
  const { tokoh, benda, sat, tepi } = kx;
  const jadi = `Jadi, ${tokoh} membutuhkan ${tepi} sepanjang ${K} ${sat}.`;
  const fp = faktorisasiPrima(L), fk = faktorisasiPrima(s);
  return {
    tanya: `${tokoh} punya ${benda} berbentuk persegi dengan luas ${rb(L)} ${sat}². Di sekeliling tepinya akan dipasang ${tepi}. Berapa ${sat} panjang ${tepi} yang dibutuhkan?`,
    jawab: `${K} ${sat}`,
    masukan: 'angka',
    format: 'jawab dengan angka saja',
    cocok: cocokBulat(K),
    petunjuk: (m) => {
      const x = bacaBulat(m);
      if (x === null || x === K) return null;
      if (x === s) return `${s} ${sat} itu panjang SATU sisi. ${tepi[0].toUpperCase()}${tepi.slice(1)} mengelilingi keempat sisi.`;
      if (x * 4 === L) return `Luas tidak dibagi 4. Cari sisinya dulu: sisi = √${rb(L)}, baru dikali 4.`;
      if (x === 4 * L) return `Yang dikali 4 adalah sisinya, bukan luasnya. Sisi = √${rb(L)} dulu.`;
      if (x === 2 * s) return `Persegi punya 4 sisi, bukan 2. Keliling = 4 × sisi.`;
      return null;
    },
    penjelasan: `Sisi = √${rb(L)} = ${s} ${sat}, lalu keliling = 4 × ${s} = ${K} ${sat}.`,
    pahami: {
      diketahui: [`${benda[0].toUpperCase()}${benda.slice(1)} berbentuk persegi.`, `Luasnya ${rb(L)} ${sat}².`, `${tepi[0].toUpperCase()}${tepi.slice(1)} dipasang di sekeliling tepinya.`],
      ditanya: `Panjang ${tepi} (keliling persegi, dalam ${sat}).`,
    },
    cara: [
      {
        judul: 'Akar dulu, lalu × 4',
        langkah: [`Luas = sisi × sisi, jadi sisi = √${rb(L)} = ${s} ${sat}, karena ${s} × ${s} = ${rb(L)}.`, `Keliling persegi = 4 × sisi = 4 × ${s} = ${K} ${sat}.`, jadi],
      },
      {
        judul: 'Faktorisasi, lalu jumlah 4 sisi',
        langkah: [
          `${rb(L)} = ${tulisPangkat(fp)}. Bagi setiap pangkat dengan 2: sisi = ${tulisPangkat(fk)}${fk.length > 1 ? ` = ${s}` : ''} ${sat}.`,
          `${tepi[0].toUpperCase()}${tepi.slice(1)} menutup 4 sisi: ${s} + ${s} + ${s} + ${s} = ${K} ${sat}.`,
          jadi,
        ],
      },
      {
        judul: 'Coba-coba sisi',
        langkah: [`Coba sisi ${s - 1}: ${s - 1} × ${s - 1} = ${rb((s - 1) ** 2)}, masih kurang. Coba ${s}: ${s} × ${s} = ${rb(L)}, pas.`, `Sisinya ${s} ${sat}, kelilingnya 4 × ${s} = ${K} ${sat}.`, jadi],
      },
    ],
  };
}

/* ------------------------------------------------------------ mode */

/** Bilangan acak bulat di [min, maks] yang BUKAN kuadrat sempurna. */
function bukanKuadrat(acak: () => number, min: number, maks: number): number {
  for (;;) {
    const n = acakBulat(acak, min, maks);
    if (!kuadratSempurna(n)) return n;
  }
}

const AKAR_BEBAS = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15] as const;

export const MODE_AKAR: ModeArena[] = [
  {
    id: 'kuadrat',
    nama: 'Kuadrat bilangan',
    penjelasan: [
      'Kuadrat artinya bilangan dikali dirinya sendiri: 7² = 7 × 7 = 49, bukan 7 × 2. Bayangkan persegi 7 ubin kali 7 ubin.',
      'Untuk bilangan dua angka, pecah jadi puluhan dan satuan: 23² = 20² + 2 × 20 × 3 + 3² = 400 + 120 + 9 = 529.',
    ],
    trik: [
      'Berakhiran 5: kalikan angka depannya dengan bilangan sesudahnya, lalu tulis 25 di belakang. 35² → 3 × 4 = 12 → 1225.',
      '(a + b)² = a² + 2ab + b². 43² = 1600 + 240 + 9 = 1849. Jangan lupa bagian tengah 2ab.',
      'Geser ke puluhan: n² = (n − d)(n + d) + d². 48² = 50 × 46 + 2² = 2300 + 4 = 2304.',
      'Angka satuan bilangan kuadrat hanya 0, 1, 4, 5, 6, atau 9. Kalau hasilmu berakhiran 2, 3, 7, atau 8, pasti ada yang keliru.',
    ],
    acak: (r) => {
      const x = r();
      if (x < 0.25) return soalKuadrat(10 * acakBulat(r, 1, 9) + 5);
      if (x < 0.85) return soalKuadrat(acakBulat(r, 11, 99));
      return soalKuadrat(acakBulat(r, 101, 125));
    },
    isian: {
      bagian: [{ jenis: 'angka', id: 'n', label: 'bilangan' }, { jenis: 'teks', teks: '² = ?' }],
      awal: { n: '35' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 2) return 'Pakai bilangan bulat mulai dari 2, ya.';
        if (n > 999) return 'Angkanya terlalu besar untuk dihitung di kepala. Coba bilangan sampai 999.';
        return soalKuadrat(n);
      },
    },
  },
  {
    id: 'akar',
    nama: 'Akar kuadrat sempurna',
    penjelasan: [
      '√n adalah bilangan yang jika dikali dirinya sendiri hasilnya n. √144 = 12, karena 12 × 12 = 144. Akar bukan dibagi 2.',
      'Untuk bilangan besar, tebak dari angka satuan dan angka depannya. Contoh √1849: satuan 9 → akarnya berakhiran 3 atau 7; tutup 49, tersisa 18 → puluhannya 4; 1849 < 45² = 2025, jadi 43.',
    ],
    trik: [
      'Satuan bilangan kuadrat → satuan akarnya: 1 → 1 atau 9; 4 → 2 atau 8; 9 → 3 atau 7; 6 → 4 atau 6; 5 → 5; 0 → 0.',
      'Tutup dua angka terakhir untuk menebak puluhannya. √1849: tersisa 18, dan 4² = 16 ≤ 18 < 25 = 5², jadi puluhannya 4.',
      'Ada dua calon? Bandingkan dengan kuadrat akhiran 5 di tengahnya. 1849 < 45² = 2025, jadi pilih yang lebih kecil: 43.',
      'Selalu cek: kuadratkan jawabanmu. 43 × 43 = 1849.',
    ],
    acak: (r) => {
      const x = r();
      const k = x < 0.15 ? acakBulat(r, 4, 10) : x < 0.85 ? acakBulat(r, 11, 99) : acakBulat(r, 101, 130);
      return soalAkar(k * k);
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: '√' }, { jenis: 'angka', id: 'n', label: 'bilangan kuadrat' }],
      awal: { n: '1849' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 4) return 'Coba bilangan kuadrat mulai dari 4, misalnya 144 atau 2025.';
        if (n > 99999) return 'Angkanya terlalu besar. Coba bilangan sampai 99.999.';
        const k = Math.floor(Math.sqrt(n));
        if (!kuadratSempurna(n))
          return `${rb(n)} bukan bilangan kuadrat sempurna: ${k}² = ${rb(k * k)} dan ${k + 1}² = ${rb((k + 1) ** 2)}. Coba salah satunya, atau latih mode "Taksiran akar".`;
        return soalAkar(n);
      },
    },
  },
  {
    id: 'taksir',
    nama: 'Taksiran akar',
    penjelasan: [
      'Kalau n bukan bilangan kuadrat, √n bukan bilangan bulat. Apit n di antara dua kuadrat berurutan: 49 < 55 < 64, jadi √55 ada di antara 7 dan 8.',
      'Lebih dekat ke mana? 55 berjarak 6 dari 49 dan 9 dari 64, jadi √55 lebih dekat ke 7 (√55 ≈ 7,42).',
    ],
    trik: [
      'Hafalkan kuadrat 1 sampai 20 (1, 4, 9, …, 400) supaya cepat menemukan dua kuadrat yang mengapit.',
      'Batas tengah antara k² dan (k + 1)² kira-kira k² + k. Kalau n ≤ k² + k, √n lebih dekat ke k; kalau lebih, ke k + 1. √55: 7² + 7 = 56, dan 55 ≤ 56, jadi dekat ke 7.',
      'Bilangan besar? Tutup dua angka terakhir: √850 → tersisa 8, dan 2² = 4 ≤ 8 < 9 = 3², jadi √850 di antara 20 dan 30. Lalu persempit: 29² = 841 < 850 < 900 = 30².',
      'Akar bukan dibagi 2: √50 sekitar 7, bukan 25.',
    ],
    acak: (r) => {
      const n = r() < 0.7 ? bukanKuadrat(r, 10, 200) : bukanKuadrat(r, 201, 999);
      return r() < 0.6 ? soalAntara(n, r) : soalDekat(n);
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: '√' }, { jenis: 'angka', id: 'n', label: 'bilangan' }, { jenis: 'teks', teks: 'ada di antara … dan …' }],
      awal: { n: '55' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 5) return 'Coba bilangan mulai dari 5, misalnya 55 atau 130.';
        if (n > 99999) return 'Angkanya terlalu besar. Coba bilangan sampai 99.999.';
        const k = akarBulat(n);
        if (k !== null) return `${rb(n)} = ${k}², jadi √${rb(n)} tepat ${k}, tidak di antara dua bilangan. Coba ${rb(n + 1)} atau ${rb(n - 1)}.`;
        return soalAntara(n);
      },
    },
  },
  {
    id: 'kubik',
    nama: 'Pangkat tiga & akar pangkat tiga',
    penjelasan: [
      'Pangkat tiga artinya dikali dirinya sendiri tiga kali: 4³ = 4 × 4 × 4 = 64, yaitu banyak kubus kecil dalam kubus bersisi 4.',
      'Akar pangkat tiga kebalikannya: ∛64 = 4, karena 4 × 4 × 4 = 64. Contoh besar: ∛12167 → satuan 7 berarti akarnya berakhiran 3; tutup 167, tersisa 12 → puluhannya 2; jadi 23.',
    ],
    trik: [
      'Satuan pangkat tiga tidak pernah kembar: 1→1, 2→8, 3→7, 4→4, 5→5, 6→6, 7→3, 8→2, 9→9, 0→0. Jadi satuan akar pangkat tiga langsung ketahuan.',
      'Tutup tiga angka terakhir untuk menebak puluhannya. ∛12167: tersisa 12, dan 2³ = 8 ≤ 12 < 27 = 3³, jadi puluhannya 2.',
      'Hafalkan pangkat tiga 1–10: 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000.',
      'n³ bukan n × 3: 4³ = 64, bukan 12.',
    ],
    acak: (r) => (r() < 0.4 ? soalPangkatTiga(acakBulat(r, 2, 15)) : soalAkarTiga(acakBulat(r, 2, 40) ** 3)),
    isian: {
      bagian: [{ jenis: 'tanda', id: 'o', pilihan: ['akar pangkat tiga dari', 'pangkat tiga dari'] }, { jenis: 'angka', id: 'n', label: 'bilangan' }],
      awal: { o: 'akar pangkat tiga dari', n: '12167' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (v.o === 'pangkat tiga dari') {
          if (n < 2) return 'Pakai bilangan mulai dari 2, ya.';
          if (n > 50) return 'Angkanya terlalu besar untuk dihitung di kepala. Coba bilangan sampai 50.';
          return soalPangkatTiga(n);
        }
        if (n < 8) return 'Coba bilangan pangkat tiga mulai dari 8, misalnya 27, 343, atau 12167.';
        if (n > 99999) return 'Angkanya terlalu besar. Coba bilangan sampai 99.999.';
        if (akarTigaBulat(n) === null) {
          const k = Math.floor(Math.cbrt(n + 0.5));
          return `${rb(n)} bukan bilangan pangkat tiga sempurna: ${k}³ = ${rb(k ** 3)} dan ${k + 1}³ = ${rb((k + 1) ** 3)}. Coba salah satunya.`;
        }
        return soalAkarTiga(n);
      },
    },
  },
  {
    id: 'sederhana',
    nama: 'Sederhanakan bentuk akar',
    penjelasan: [
      'Cari faktor kuadrat terbesar di dalam akar, lalu keluarkan akarnya. √72 = √(36 × 2) = √36 × √2 = 6√2.',
      'Bentuknya sudah paling sederhana bila angka di dalam akar tidak punya faktor kuadrat lagi (tidak bisa dibagi 4, 9, 25, 49, …).',
    ],
    trik: [
      'Hafalkan kuadrat kecil (4, 9, 16, 25, 36, 49, 64, 81, 100), lalu coba dari yang terbesar: mana yang membagi habis?',
      'Tidak ketemu yang terbesar? Keluarkan bertahap: √72 = 2√18 = 2 × 3√2 = 6√2.',
      'Cek: kuadratkan bentuk akhirmu. (6√2)² = 36 × 2 = 72.',
      'Yang keluar dari akar adalah akarnya: √(36 × 2) = 6√2, bukan 36√2.',
    ],
    acak: (r) => {
      let n: number;
      do n = acakBulat(r, 2, 10) ** 2 * pilihAcak(r, AKAR_BEBAS);
      while (n > 800);
      return soalSederhana(n);
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Sederhanakan √' }, { jenis: 'angka', id: 'n', label: 'bilangan' }],
      awal: { n: '72' },
      buat: (v) => {
        const n = angka(v, 'n');
        if (Number.isNaN(n)) return 'Isi bilangannya dulu, ya.';
        if (n < 4) return 'Coba bilangan mulai dari 4, misalnya 72 atau 50.';
        if (n > 9999) return 'Angkanya terlalu besar. Coba bilangan sampai 9.999.';
        if (faktorKuadrat(n).length === 0) return `√${n} sudah paling sederhana, karena ${n} tidak punya faktor kuadrat (4, 9, 16, …). Coba misalnya 72, 50, atau 180.`;
        return soalSederhana(n);
      },
    },
  },
  {
    id: 'luas-sisi',
    nama: 'Cerita: luas ↔ sisi persegi',
    penjelasan: [
      'Luas persegi = sisi × sisi = sisi². Jadi kalau luasnya diketahui, sisi = √luas. Kebun seluas 144 m² punya sisi √144 = 12 m.',
      'Keliling persegi = 4 × sisi. Dari luas ke keliling: cari sisinya dulu dengan akar, baru kali 4. Kebun 144 m² → sisi 12 m → keliling 48 m.',
    ],
    trik: [
      'Luas → sisi: ambil akarnya. Sisi → luas: kuadratkan.',
      'Luas → keliling: akar dulu, baru kali 4. Jangan membagi luas dengan 4.',
      'Satuan ikut berubah: sisi dalam m, luas dalam m².',
      'Cek jawabanmu: sisi × sisi harus sama dengan luasnya.',
    ],
    acak: (r) => {
      const kx = pilihAcak(r, KONTEKS);
      const s = kx.sat === 'm' ? acakBulat(r, 6, 35) : acakBulat(r, 20, 45);
      const x = r();
      return x < 0.4 ? soalLuasKeSisi(s, kx) : x < 0.7 ? soalSisiKeLuas(s, kx) : soalLuasKeKeliling(s, kx);
    },
    isian: {
      bagian: [{ jenis: 'teks', teks: 'Kebun persegi seluas' }, { jenis: 'angka', id: 'L', label: 'luas (m²)' }, { jenis: 'teks', teks: 'm². Berapa sisinya?' }],
      awal: { L: '625' },
      buat: (v) => {
        const L = angka(v, 'L');
        if (Number.isNaN(L)) return 'Isi luasnya dulu, ya.';
        if (L < 4) return 'Coba luas mulai dari 4 m², misalnya 625.';
        if (L > 99999) return 'Angkanya terlalu besar. Coba luas sampai 99.999 m².';
        const s = akarBulat(L);
        if (s === null) {
          const k = Math.floor(Math.sqrt(L));
          return `Supaya sisinya bilangan bulat, luasnya harus bilangan kuadrat. Coba ${rb(k * k)} atau ${rb((k + 1) ** 2)}.`;
        }
        return soalLuasKeSisi(s, KONTEKS[0]);
      },
    },
  },
];

export const ARENA_AKAR: BabArena = {
  id: 'akar',
  judul: 'Arena kuadrat & akar',
  ajakan: 'Pilih jenis soal: kuadrat, akar, taksiran, pangkat tiga, bentuk akar, atau soal cerita. Ambil soal acak sepuasnya atau tulis soalmu sendiri. Setiap jawaban diberi beberapa cara penyelesaiannya.',
  warna: 'var(--bab-akar)',
  mode: MODE_AKAR,
};
