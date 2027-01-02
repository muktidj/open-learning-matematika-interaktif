import { acakBulat, bacaBilangan, faktorisasiPrima, formatDesimal, pilihAcak, sederhanakanAkar } from '../matematika.ts';
import { bacaAkar, faktorKuadrat, kuadratSempurna, tulisPangkat } from '../faktor-akar.ts';
import { cocokNilai, cocokTeks, kocok, type Cara, type Pembangkit } from './jenis.ts';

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

/** a × b dipecah jadi dua perkalian yang lebih mudah (a ≥ 3). */
function pecahKali(a: number, b: number): string[] {
  const p = a > 10 ? 10 : a > 5 ? 5 : 2;
  return [`Pecah ${a} menjadi ${p} + ${a - p}.`, `${p} × ${b} = ${p * b} dan ${a - p} × ${b} = ${(a - p) * b}.`, `Jumlahkan: ${p * b} + ${(a - p) * b} = ${a * b}.`];
}

/** Angka satuan u (0–9) yang kuadratnya bersatuan d. */
const satuanAkar = (d: number) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((u) => (u * u) % 10 === d);

/** Langkah "pohon faktor, pasangkan faktor yang sama" untuk √n. */
function pasangkanFaktor(n: number): string[] {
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
  const tulisan = [...pasangan.map((p) => `(${p} × ${p})`), ...sisa.map(String)].join(' × ');
  return [
    `Pohon faktor: ${n} = ${fp.join(' × ')}.`,
    `Pasangkan faktor yang sama: ${tulisan}.`,
    `Setiap pasangan keluar dari akar sebagai satu bilangan: ${pasangan.length > 1 ? `${pasangan.join(' × ')} = ${luar}` : luar}.`,
    sisa.length ? `Yang tidak punya pasangan tetap di dalam akar: √${sisa.length > 1 ? `(${sisa.join(' × ')}) = √${dalam}` : dalam}.` : 'Semua faktor punya pasangan, tidak ada yang tertinggal di dalam akar.',
    `Jadi √${n} = ${tulisAkar(luar, dalam)}.`,
  ];
}

/** Keluarkan faktor kuadrat terkecil berulang-ulang: √72 = 2√18 = 6√2. null bila hanya satu tahap. */
function bertahap(n: number): string[] | null {
  let luar = 1;
  let dalam = n;
  const tahap: string[] = [];
  for (;;) {
    let p = 2;
    while (p * p <= dalam && dalam % (p * p) !== 0) p++;
    if (p * p > dalam) break;
    const pecah = `√${dalam} = √(${p * p} × ${dalam / (p * p)}) = ${p}√${dalam / (p * p)}`;
    tahap.push(luar === 1 ? `${pecah}.` : `${pecah}, jadi ${tulisAkar(luar, dalam)} = ${tulisAkar(luar * p, dalam / (p * p))}.`);
    luar *= p;
    dalam /= p * p;
  }
  if (tahap.length < 2) return null;
  return [
    'Tidak perlu langsung menemukan kuadrat terbesar. Keluarkan kuadrat kecil dulu, lalu ulangi.',
    ...tahap,
    `${dalam} tidak punya faktor kuadrat lagi. Jadi √${n} = ${tulisAkar(luar, dalam)}.`,
  ];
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
      cara: [
        { judul: 'Kali dirinya sendiri', langkah: [`${n}² artinya ${n} × ${n}.`, `${n} × ${n} = ${n * n}.`, `Jadi ${n}² = ${n * n}.`] },
        { judul: 'Pecah jadi bagian mudah', langkah: [`${n}² = ${n} × ${n}.`, ...pecahKali(n, n), `Jadi ${n}² = ${n * n}.`] },
        {
          judul: 'Dari kuadrat sebelumnya',
          langkah: [
            `Mulai dari ${n - 1}² = ${(n - 1) * (n - 1)}.`,
            `Persegi ${n - 1} × ${n - 1} diperbesar jadi ${n} × ${n} dengan menambah satu baris dan satu kolom: tambah ${n - 1} + ${n} = ${2 * n - 1} ubin.`,
            `${(n - 1) * (n - 1)} + ${2 * n - 1} = ${n * n}. Jadi ${n}² = ${n * n}.`,
          ],
        },
      ],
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
      pahami: { diketahui: ['Kebun berbentuk persegi.', `Panjang sisinya ${s} meter.`], ditanya: 'Luas kebun (dalam meter persegi).' },
      cara: [
        {
          judul: 'Rumus luas persegi',
          langkah: [`Luas persegi = sisi × sisi = sisi².`, `${s} × ${s} = ${s * s}.`, `Jadi, luas kebun Pak Darto ${s * s} m².`],
        },
        {
          judul: 'Potong kebun jadi dua',
          langkah: (() => {
            const p = s > 10 ? 10 : s > 5 ? 5 : 2;
            const q = s - p;
            return [
              `Potong kebun menjadi dua persegi panjang: ${p} m × ${s} m dan ${q} m × ${s} m.`,
              `Luas masing-masing: ${p} × ${s} = ${p * s} m² dan ${q} × ${s} = ${q * s} m².`,
              `Jumlahkan: ${p * s} + ${q * s} = ${s * s} m².`,
              `Jadi, luas kebun Pak Darto ${s * s} m².`,
            ];
          })(),
        },
        {
          judul: 'Hitung petak 1 m²',
          langkah: [
            `Bagi kebun menjadi petak-petak 1 m × 1 m. Ada ${s} baris, tiap baris ${s} petak.`,
            `Hitung per baris: ${Array.from({ length: Math.min(s, 3) }, (_, i) => s * (i + 1)).join(' → ')} → … sampai baris ke-${s}: ${s * s} petak.`,
            `Setiap petak luasnya 1 m².`,
            `Jadi, luas kebun Pak Darto ${s * s} m².`,
          ],
        },
      ],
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
      cara: [
        {
          judul: 'Cari bilangan × dirinya',
          langkah: [`Bilangan kuadrat = bilangan dikali dirinya sendiri.`, `${k} × ${k} = ${benar}, jadi ${benar} ubin bisa disusun jadi persegi ${k} × ${k}.`, `Jawabannya ${benar}.`],
        },
        {
          judul: 'Apit dengan kuadrat',
          langkah: [
            ...pilihan
              .map(Number)
              .filter((x) => x !== benar)
              .map((x) => {
                const j = Math.floor(Math.sqrt(x));
                return `${x} ada di antara ${j}² = ${j * j} dan ${j + 1}² = ${(j + 1) * (j + 1)}, jadi bukan bilangan kuadrat.`;
              }),
            `Tinggal ${benar} = ${k}², jadi jawabannya ${benar}.`,
          ],
        },
        {
          judul: 'Faktorisasi prima',
          langkah: [
            `Bilangan kuadrat punya faktorisasi prima yang semua pangkatnya genap.`,
            ...pilihan.map((x) => `${x} = ${tulisPangkat(faktorisasiPrima(Number(x)))}${Number(x) === benar ? ' (semua pangkat genap)' : ' (ada pangkat ganjil)'}`),
            `Jadi jawabannya ${benar}.`,
          ],
        },
      ],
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
      cara: (() => {
        const d = n % 10;
        const t = Math.floor(k / 10);
        const calon = satuanAkar(d).map((u) => 10 * t + u).filter((c) => c > 0);
        const fk = faktorisasiPrima(k);
        return [
          {
            judul: 'Cari bilangan yang dikuadratkan',
            langkah: [`Cari bilangan yang jika dikali dirinya sendiri hasilnya ${n}.`, `${k - 1} × ${k - 1} = ${(k - 1) * (k - 1)} (kurang), ${k} × ${k} = ${n} (pas!).`, `Jadi √${n} = ${k}.`],
          },
          {
            judul: 'Faktorisasi prima',
            langkah: [
              `${n} = ${tulisPangkat(faktorisasiPrima(n))}.`,
              `Akar kuadrat = bagi setiap pangkat dengan 2: ${tulisPangkat(fk)}${fk.length > 1 ? ` = ${k}` : ''}.`,
              `Jadi √${n} = ${k}.`,
            ],
          },
          {
            judul: 'Tebak satuan, taksir puluhan',
            langkah: [
              `Angka satuan ${n} adalah ${d}. Bilangan yang kuadratnya bersatuan ${d} berakhiran ${satuanAkar(d).join(' atau ')}.`,
              t === 0
                ? `${n} kurang dari 10² = 100, jadi akarnya bilangan satu angka.`
                : `${10 * t}² = ${100 * t * t} dan ${10 * t + 10}² = ${(10 * t + 10) ** 2}. ${n} ada di antaranya${n === 100 * t * t ? ' (tepat di awal)' : ''}, jadi akarnya ${10 * t}-an.`,
              calon.length > 1
                ? `Calonnya ${calon.join(' atau ')}. Cek: ${calon.map((c) => `${c}² = ${c * c}`).join(', ')}. Yang cocok ${k}.`
                : `Calonnya hanya ${k}. Cek: ${k} × ${k} = ${n}.`,
              `Jadi √${n} = ${k}.`,
            ],
          },
        ];
      })(),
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
      cara: [
        {
          judul: 'Jumlahkan dulu, baru diakar',
          langkah: [`Kerjakan yang di dalam kurung dulu: ${a * a} + ${b * b} = ${c * c}.`, `√${c * c} = ${c}, karena ${c} × ${c} = ${c * c}.`, `Jadi √(${a * a} + ${b * b}) = ${c}.`],
        },
        {
          judul: 'Cek dengan mengkuadratkan',
          langkah: [
            `Jawaban x benar bila x × x = ${a * a} + ${b * b} = ${c * c}.`,
            `Coba ${a} + ${b} = ${a + b}: ${a + b} × ${a + b} = ${(a + b) ** 2}, terlalu besar. Jadi bukan ${a + b}.`,
            `Coba ${c}: ${c} × ${c} = ${c * c}. Pas! Jadi jawabannya ${c}.`,
          ],
        },
      ],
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
      cara: [
        {
          judul: 'Kali dirinya sendiri',
          langkah: [`Cari bilangan yang jika dikali dirinya sendiri hasilnya ${tulisN}.`, `${formatDesimal(akar)} × ${formatDesimal(akar)} = ${tulisN}.`, `Jadi √${tulisN} = ${formatDesimal(akar)}.`],
        },
        {
          judul: 'Ubah ke pecahan',
          langkah: [
            `${tulisN} = ${k * k}/100.`,
            `Akar pembilang dan penyebut: √${k * k} = ${k} dan √100 = 10.`,
            `√${tulisN} = ${k}/10 = ${formatDesimal(akar)}.`,
          ],
        },
      ],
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
      cara: [
        {
          judul: 'Apit di antara dua kuadrat',
          langkah: [
            `Cari dua bilangan kuadrat yang mengapit ${n}: ${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) * (k + 1)}.`,
            `${k * k} < ${n} < ${(k + 1) * (k + 1)}, jadi √${k * k} < √${n} < √${(k + 1) * (k + 1)}.`,
            `Jadi √${n} ada di antara ${k} dan ${k + 1}.`,
          ],
        },
        {
          judul: 'Garis bilangan',
          langkah: [
            `Buat dua garis sejajar. Garis atas: ${k - 1}, ${k}, ${k + 1}, ${k + 2}. Garis bawah (kuadratnya): ${(k - 1) ** 2}, ${k * k}, ${(k + 1) ** 2}, ${(k + 2) ** 2}.`,
            `Letakkan ${n} di garis bawah: jatuh di antara ${k * k} dan ${(k + 1) ** 2}.`,
            `Naik ke garis atas: √${n} jatuh di antara ${k} dan ${k + 1}.`,
          ],
        },
      ],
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
      cara: [
        {
          judul: 'Apit lalu bandingkan jarak',
          langkah: [
            `${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) ** 2}, jadi √${n} ada di antara ${k} dan ${k + 1}.`,
            `Jarak ${n} ke ${k * k} adalah ${n - k * k}; jarak ${n} ke ${(k + 1) ** 2} adalah ${(k + 1) ** 2 - n}.`,
            `${n} lebih dekat ke ${dekat === k ? k * k : (k + 1) ** 2}, jadi √${n} lebih dekat ke ${dekat}.`,
          ],
        },
        {
          judul: 'Kuadratkan titik tengah',
          langkah: [
            `√${n} ada di antara ${k} dan ${k + 1}. Titik tengahnya ${formatDesimal(k + 0.5)}.`,
            `${formatDesimal(k + 0.5)}² = ${formatDesimal((k + 0.5) ** 2)}.`,
            n < (k + 0.5) ** 2
              ? `${n} < ${formatDesimal((k + 0.5) ** 2)}, jadi √${n} < ${formatDesimal(k + 0.5)}: lebih dekat ke ${k}.`
              : `${n} > ${formatDesimal((k + 0.5) ** 2)}, jadi √${n} > ${formatDesimal(k + 0.5)}: lebih dekat ke ${k + 1}.`,
          ],
        },
      ],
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
    const pilihan = kocok(acak, [benar, setengah, ...pengecoh.filter((p) => p !== setengah).slice(0, 2)]);
    return {
      tanya: `Mana taksiran terbaik untuk √${n}?`,
      jawab: benar,
      cocok: cocokTeks(benar),
      pilihan,
      petunjuk: (j) => (j === setengah ? `√${n} bukan ${n} : 2. Cek: ${setengah} × ${setengah} jauh lebih besar dari ${n}.` : null),
      penjelasan: `${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) * (k + 1)}. Cek: ${benar} × ${benar} ≈ ${formatDesimal((Math.round(r * 10) / 10) ** 2, 2)}, paling dekat ke ${n}.`,
      jebakan: true,
      cara: [
        {
          judul: 'Apit lalu coret',
          langkah: [
            `${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) ** 2}, jadi √${n} pasti di antara ${k} dan ${k + 1}.`,
            ...(() => {
              const luar = pilihan.filter((p) => bacaBilangan(p)! < k || bacaBilangan(p)! > k + 1);
              return luar.length ? [`Coret pilihan di luar ${k}–${k + 1}: ${luar.join('; ')}.`] : [];
            })(),
            `${n} ${n - k * k < (k + 1) ** 2 - n ? `lebih dekat ke ${k * k}, jadi √${n} lebih dekat ke ${k}` : `lebih dekat ke ${(k + 1) ** 2}, jadi √${n} lebih dekat ke ${k + 1}`}.`,
            `Cek: ${benar}² = ${formatDesimal(bacaBilangan(benar)! ** 2, 2)}, dekat sekali dengan ${n}. Jadi taksiran terbaiknya ${benar}.`,
          ],
        },
        {
          judul: 'Kuadratkan setiap pilihan',
          langkah: [
            `Taksiran yang baik, jika dikuadratkan, hasilnya paling dekat ke ${n}.`,
            ...pilihan.map((p) => `${p}² = ${formatDesimal(bacaBilangan(p)! ** 2, 2)}`),
            `Yang paling dekat ke ${n} adalah ${benar}² = ${formatDesimal(bacaBilangan(benar)! ** 2, 2)}. Jadi jawabannya ${benar}.`,
          ],
        },
      ],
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
      cara: (() => {
        const jawab = Math.round(r * 10) / 10;
        const f = (x: number, d = 2) => formatDesimal(x, d);
        const lo = Math.floor(r * 10) / 10;
        const hi = Math.round(lo * 10 + 1) / 10;
        const tengah = Math.round(lo * 100 + 5) / 100;
        const kira = k + (n - k * k) / (2 * k + 1);
        let coba = Math.round(kira * 10) / 10;
        const cek: string[] = [`Kuadratkan untuk mengecek: ${f(coba, 1)}² = ${f(coba * coba)}.`];
        while (coba < jawab - 1e-9) {
          const t = Math.round(coba * 100 + 5) / 100;
          cek.push(`${f(t)}² = ${f(t * t, 4)} masih kurang dari ${n}, jadi naikkan 0,1: ${f(coba + 0.1, 1)}² = ${f((coba + 0.1) ** 2)}.`);
          coba = Math.round(coba * 10 + 1) / 10;
        }
        return [
          {
            judul: 'Apit lalu coba-coba',
            langkah: [
              `${k}² = ${k * k} dan ${k + 1}² = ${(k + 1) ** 2}, jadi √${n} ada di antara ${k} dan ${k + 1}.`,
              `Coba persepuluhan: ${f(lo, 1)}² = ${f(lo * lo)} dan ${f(hi, 1)}² = ${f(hi * hi)}. ${n} ada di antaranya.`,
              `Mana yang lebih dekat? Kuadratkan titik tengahnya: ${f(tengah)}² = ${f(tengah * tengah, 4)}. ${n} ${n < tengah * tengah ? 'lebih kecil' : 'lebih besar'}, jadi pilih ${f(jawab, 1)}.`,
              `Jadi √${n} ≈ ${f(jawab, 1)}.`,
            ],
          },
          {
            judul: 'Taksir dari jarak, lalu cek',
            langkah: [
              `Dari ${k * k} ke ${(k + 1) ** 2} ada ${2 * k + 1} langkah, dan ${n} sudah maju ${n - k * k} langkah dari ${k * k}.`,
              `Jadi √${n} kira-kira ${k} + ${n - k * k}/${2 * k + 1} ≈ ${f(kira)} ≈ ${f(Math.round(kira * 10) / 10, 1)}.`,
              ...cek,
              `Jadi √${n} ≈ ${f(jawab, 1)}.`,
            ],
          },
        ];
      })(),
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
      cara: [
        {
          judul: 'Kuadrat terbesar yang membagi',
          langkah: [
            `Faktor kuadrat dari ${n}: ${faktorKuadrat(n).join(', ')}. Yang terbesar ${luar * luar}.`,
            `${n} = ${luar * luar} × ${dalam}, jadi √${n} = √${luar * luar} × √${dalam}.`,
            `√${luar * luar} = ${luar}. Jadi √${n} = ${jawab}.`,
          ],
        },
        { judul: 'Pohon faktor, pasangkan', langkah: pasangkanFaktor(n) },
        ...((): Cara[] => {
          const l = bertahap(n);
          return l ? [{ judul: 'Sederhanakan bertahap', langkah: l }] : [];
        })(),
      ],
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
      cara: [
        {
          judul: 'Bagi dengan angka di dalam akar',
          langkah: [`${n} ÷ ${dalam} = ${luar * luar}, jadi ${n} = ${luar * luar} × ${dalam}.`, `√${n} = √${luar * luar} × √${dalam} = ${luar}√${dalam}.`, `Jadi □ = ${luar}.`],
        },
        { judul: 'Pohon faktor, pasangkan', langkah: [...pasangkanFaktor(n).slice(0, -1), `Jadi √${n} = ${luar}√${dalam}, sehingga □ = ${luar}.`] },
        {
          judul: 'Kuadratkan kedua ruas',
          langkah: [
            `Kalau √${n} = □√${dalam}, kuadratkan kedua ruas: ${n} = □² × ${dalam}.`,
            `□² = ${n} ÷ ${dalam} = ${luar * luar}.`,
            `□ = √${luar * luar} = ${luar}.`,
          ],
        },
      ],
    };
  },
};
