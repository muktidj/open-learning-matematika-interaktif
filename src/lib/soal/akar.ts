import { acakBulat, bacaBilangan, formatDesimal, pilihAcak, sederhanakanAkar } from '../matematika.ts';
import { bacaAkar, faktorKuadrat, kuadratSempurna } from '../faktor-akar.ts';
import { cocokNilai, cocokTeks, kocok, type Pembangkit } from './jenis.ts';

/** Tulis bentuk akar k√m (k = 1 → √m, m = 1 → k). */
export function tulisAkar(luar: number, dalam: number): string {
  if (dalam === 1) return String(luar);
  return `${luar === 1 ? '' : luar}√${dalam}`;
}

/** Bilangan bulat acak di [min, maks] yang BUKAN kuadrat sempurna. */
function bukanKuadrat(acak: () => number, min: number, maks: number): number {
  for (;;) {
    const n = acakBulat(acak, min, maks);
    if (!kuadratSempurna(n)) return n;
  }
}

/** Pembangkit soal bab "akar". Kunci = nama yang dipakai di <Latihan jenis="..." />. */
export const soal: Record<string, Pembangkit> = {
  // ----- kuadrat -----
  kuadrat: (acak) => {
    const n = acakBulat(acak, 3, 15);
    return {
      tanya: `Berapa ${n}² ?`,
      jawab: String(n * n),
      cocok: cocokNilai(n * n),
      petunjuk: (m) => (Number(m) === 2 * n ? `${n}² artinya ${n} × ${n}, bukan ${n} × 2. Bayangkan persegi ${n} ubin kali ${n} ubin.` : null),
      penjelasan: `${n}² = ${n} × ${n} = ${n * n}, yaitu banyak ubin pada persegi bersisi ${n}.`,
      jebakan: true,
    };
  },
  'kuadrat-luas': (acak) => {
    const s = acakBulat(acak, 5, 20);
    return {
      tanya: `Kebun Pak Darto berbentuk persegi dengan sisi ${s} meter. Berapa meter persegi luasnya?`,
      jawab: `${s * s} m²`,
      cocok: cocokNilai(s * s),
      petunjuk: (m) => (Number(m) === 4 * s ? `${4 * s} m itu keliling (panjang pagarnya). Luas = sisi × sisi.` : Number(m) === 2 * s ? `Luas persegi = sisi × sisi = ${s}², bukan ${s} × 2.` : null),
      penjelasan: `Luas persegi = sisi × sisi = ${s}² = ${s * s} m².`,
      format: 'jawab dengan angka saja',
    };
  },
  'kuadrat-cek': (acak) => {
    const k = acakBulat(acak, 4, 12);
    const benar = k * k;
    const pengecoh = new Set<number>();
    for (const x of [2 * k * 2, benar + 1, benar - 2, benar + k, (k + 1) * (k + 1) - 1, k * (k + 1)]) if (!kuadratSempurna(x)) pengecoh.add(x);
    const pilihan = kocok(acak, [benar, ...kocok(acak, [...pengecoh]).slice(0, 3)]).map(String);
    return {
      tanya: 'Mana yang merupakan bilangan kuadrat (bisa disusun jadi persegi)?',
      jawab: String(benar),
      cocok: cocokTeks(String(benar)),
      pilihan,
      penjelasan: `${benar} = ${k} × ${k}, jadi ${benar} ubin bisa disusun menjadi persegi ${k} × ${k}.`,
    };
  },

  // ----- akar kuadrat -----
  'akar-kuadrat': (acak) => {
    const k = acakBulat(acak, 3, 20);
    const n = k * k;
    return {
      tanya: `Berapa √${n} ?`,
      jawab: String(k),
      cocok: cocokNilai(k),
      petunjuk: (m) => (Number(m) === n / 2 ? `Akar bukan dibagi 2. Cari bilangan yang jika dikali dirinya sendiri hasilnya ${n}.` : null),
      penjelasan: `${k} × ${k} = ${n}, jadi √${n} = ${k}. Persegi seluas ${n} ubin punya sisi ${k}.`,
    };
  },
  'akar-jumlah': (acak) => {
    const [a, b, c] = pilihAcak(acak, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]] as const);
    return {
      tanya: `Berapa √(${a * a} + ${b * b}) ?`,
      jawab: String(c),
      cocok: cocokNilai(c),
      petunjuk: (m) =>
        Number(m) === a + b
          ? `Hati-hati: √(${a * a} + ${b * b}) tidak sama dengan √${a * a} + √${b * b}. Jumlahkan dulu yang di dalam akar: ${a * a} + ${b * b} = ${c * c}.`
          : null,
      penjelasan: `${a * a} + ${b * b} = ${c * c}, lalu √${c * c} = ${c}. Bandingkan: √${a * a} + √${b * b} = ${a + b}, berbeda!`,
      jebakan: true,
    };
  },
  'akar-desimal': (acak) => {
    const k = acakBulat(acak, 1, 9);
    const n = (k * k) / 100;
    const akar = k / 10;
    const tulisN = formatDesimal(n);
    return {
      tanya: `Berapa √${tulisN} ?`,
      jawab: formatDesimal(akar),
      cocok: cocokNilai(akar),
      petunjuk: (m) => {
        const x = bacaBilangan(m);
        return x !== null && x < n
          ? `Untuk bilangan antara 0 dan 1, akarnya justru LEBIH BESAR. Cek: ${formatDesimal(akar)} × ${formatDesimal(akar)} = ${tulisN}.`
          : null;
      },
      penjelasan: `${formatDesimal(akar)} × ${formatDesimal(akar)} = ${tulisN}, jadi √${tulisN} = ${formatDesimal(akar)}. Lebih besar dari ${tulisN}!`,
      format: 'contoh: 0,7',
      jebakan: true,
    };
  },

  // ----- menaksir akar -----
  'taksir-antara': (acak) => {
    const n = bukanKuadrat(acak, 10, 150);
    const k = Math.floor(Math.sqrt(n));
    const teks = (x: number) => `${x} dan ${x + 1}`;
    const benar = teks(k);
    const pilihan = kocok(acak, [benar, teks(k + 1), teks(k - 1), teks(Math.floor(n / 2))]);
    return {
      tanya: `√${n} terletak di antara ...`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan,
      petunjuk: (j) => (j === teks(Math.floor(n / 2)) ? 'Akar bukan dibagi 2. Cari dua bilangan kuadrat yang mengapit: berapa kali berapa yang mendekati ' + n + '?' : null),
      penjelasan: `${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) * (k + 1)}. ${n} ada di antaranya, jadi √${n} ada di antara ${k} dan ${k + 1}.`,
    };
  },
  'taksir-dekat': (acak) => {
    const n = bukanKuadrat(acak, 5, 150);
    const k = Math.floor(Math.sqrt(n));
    const dekat = Math.round(Math.sqrt(n));
    return {
      tanya: `√${n} lebih dekat ke bilangan bulat berapa?`,
      jawab: String(dekat),
      cocok: cocokNilai(dekat),
      penjelasan: `√${n} ≈ ${formatDesimal(Math.sqrt(n), 2)}. ${k}² = ${k * k}, ${k + 1}² = ${(k + 1) * (k + 1)}, jadi yang paling dekat adalah ${dekat}.`,
    };
  },
  'taksir-pilih': (acak) => {
    const n = bukanKuadrat(acak, 10, 99);
    const r = Math.sqrt(n);
    const satu = (x: number) => formatDesimal(Math.round(x * 10) / 10, 1);
    const benar = satu(r);
    const setengah = formatDesimal(n / 2, 1);
    const k = Math.floor(r);
    const jauh = r - k < 0.5 ? satu(k + 0.9) : satu(k + 0.1);
    const pengecoh = [...new Set([setengah, jauh, satu(r + 1.3), satu(r - 1.4)])].filter((p) => p !== benar);
    return {
      tanya: `Mana taksiran terbaik untuk √${n}?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan: kocok(acak, [benar, setengah, ...pengecoh.filter((p) => p !== setengah).slice(0, 2)]),
      petunjuk: (j) => (j === setengah ? `√${n} bukan ${n} : 2. Cek: ${setengah} × ${setengah} jauh lebih besar dari ${n}.` : null),
      penjelasan: `${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) * (k + 1)}. Cek: ${benar} × ${benar} ≈ ${formatDesimal((Math.round(r * 10) / 10) ** 2, 2)}, paling dekat ke ${n}.`,
      jebakan: true,
    };
  },
  'taksir-desimal': (acak) => {
    const n = bukanKuadrat(acak, 5, 99);
    const r = Math.sqrt(n);
    const k = Math.floor(r);
    return {
      tanya: `Taksir √${n} sampai satu angka di belakang koma.`,
      jawab: formatDesimal(Math.round(r * 10) / 10, 1),
      cocok: (m) => {
        const x = bacaBilangan(m);
        return x !== null && Math.abs(x - r) <= 0.1 + 1e-9;
      },
      penjelasan: `√${n} ada di antara ${k} dan ${k + 1}. Coba-coba: ${formatDesimal(Math.round(r * 10) / 10, 1)}² ≈ ${formatDesimal((Math.round(r * 10) / 10) ** 2, 2)}. Nilai sebenarnya ≈ ${formatDesimal(r, 3)}.`,
      format: 'contoh: 4,5 (selisih 0,1 masih dianggap benar)',
    };
  },

  // ----- bentuk akar -----
  'bentuk-akar': (acak) => {
    const n = pilihAcak(acak, [8, 12, 18, 20, 24, 27, 28, 32, 45, 48, 50, 54, 72, 75, 80, 98, 108, 200] as const);
    const { luar, dalam } = sederhanakanAkar(n);
    const jawab = tulisAkar(luar, dalam);
    return {
      tanya: `Sederhanakan √${n}.`,
      jawab,
      cocok: (m) => {
        const x = bacaAkar(m);
        return x !== null && x.luar === luar && x.dalam === dalam;
      },
      petunjuk: (m) => {
        const x = bacaAkar(m);
        if (!x) return 'Tulis dalam bentuk seperti 3√2 (boleh juga 3v2).';
        if (x.luar === luar && x.dalam === dalam) return null;
        if (x.luar * x.luar * x.dalam === n)
          return `Nilainya sudah benar, tapi √${x.dalam} masih bisa disederhanakan: ${x.dalam} masih punya faktor kuadrat. Pakai faktor kuadrat TERBESAR dari ${n}.`;
        if (x.luar * x.dalam === n) return `Yang dikeluarkan dari akar adalah akar dari faktor kuadratnya. ${luar * luar} = ${luar}², jadi yang keluar ${luar}, bukan ${luar * luar}.`;
        return null;
      },
      penjelasan: `Faktor kuadrat terbesar dari ${n} adalah ${luar * luar}. √${n} = √${luar * luar} × √${dalam} = ${jawab}.`,
      format: 'contoh: 3√2 (boleh ketik 3v2)',
      jebakan: faktorKuadrat(n).length > 1,
    };
  },
  'bentuk-akar-luar': (acak) => {
    const dalam = pilihAcak(acak, [2, 3, 5, 6, 7] as const);
    const luar = acakBulat(acak, 2, 9);
    const n = luar * luar * dalam;
    return {
      tanya: `√${n} = □√${dalam}. Berapa □?`,
      jawab: String(luar),
      cocok: cocokNilai(luar),
      petunjuk: (m) => (Number(m) === luar * luar ? `${luar * luar} masih di dalam akar. Keluarkan akarnya: √${luar * luar} = ${luar}.` : null),
      penjelasan: `${n} = ${luar * luar} × ${dalam}, dan √${luar * luar} = ${luar}. Jadi √${n} = ${luar}√${dalam}.`,
    };
  },
};
