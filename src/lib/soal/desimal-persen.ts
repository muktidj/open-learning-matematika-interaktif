import { acakBulat, bacaBilangan, formatDesimal, pilihAcak, sederhanakan } from '../matematika.ts';
import { bacaPersen, bacaRupiah, bagiPanjang, bulatkan, desimalKePecahan, formatAngka, formatRupiah, tulisDesimal } from '../desimal-persen.ts';
import { cocokNilai, cocokPecahanSederhana, cocokTeks, kocok, type Pembangkit } from './jenis.ts';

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
    };
  },
  'pecdes-ke-pecahan': (acak) => {
    const x = pilihAcak(acak, [0.5, 0.25, 0.75, 0.2, 0.4, 0.6, 0.8, 0.35, 0.45, 0.15, 0.125, 0.375, 0.05, 0.12, 0.64] as const);
    const p = desimalKePecahan(x);
    const d = des(x).length - 2;
    return {
      tanya: `Ubah ${des(x)} menjadi pecahan paling sederhana.`,
      jawab: `${p.a}/${p.b}`,
      cocok: cocokPecahanSederhana(p.a, p.b),
      petunjuk: (m) =>
        sama(bacaBilangan(m), x) ? `Nilainya sudah benar! Tinggal disederhanakan: bagi pembilang dan penyebut dengan FPB-nya.` : null,
      penjelasan: `${des(x)} = ${Math.round(x * 10 ** d)}/${10 ** d}. Bagi atas dan bawah dengan FPB-nya (${Math.round((x * 10 ** d) / p.a)}), hasilnya ${p.a}/${p.b}.`,
      format: 'contoh: 3/4',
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
    };
  },
  'opdes-bensin': (acak) => {
    const harga = pilihAcak(acak, [10000, 12000, 13000, 12500] as const);
    const liter = pilihAcak(acak, [1.5, 2.5, 3.5, 4.5, 2.2, 3.4, 5.5, 0.8] as const);
    const total = Math.round(harga * liter);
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
    };
  },

  // ───────── makna-persen ─────────
  'persen-dari-seratus': (acak) => {
    const [benar, total] = pilihAcak(acak, [[18, 25], [9, 20], [42, 50], [7, 10], [3, 4], [12, 20], [23, 25], [36, 40], [45, 50], [3, 5]] as const);
    const p = (benar * 100) / total;
    return {
      tanya: `Di ulangan, Budi menjawab benar ${benar} dari ${total} soal. Berapa persen jawabannya yang benar?`,
      jawab: `${p}%`,
      cocok: cocokPersen(p),
      petunjuk: (m) => (sama(bacaPersen(m), benar) ? `${benar} itu banyaknya soal, belum persen. Persen = per seratus: ubah ${benar}/${total} menjadi .../100.` : null),
      penjelasan: `${benar}/${total} = ${p}/100 = ${p}% (kali atas dan bawah dengan ${100 / total}).`,
      format: FORMAT_PERSEN,
    };
  },
  'persen-ke-pecahan': (acak) => {
    const p = pilihAcak(acak, [20, 25, 40, 75, 35, 60, 5, 12, 45, 80, 15, 90] as const);
    const s = sederhanakan({ a: p, b: 100 });
    return {
      tanya: `Ubah ${p}% menjadi pecahan paling sederhana.`,
      jawab: `${s.a}/${s.b}`,
      cocok: cocokPecahanSederhana(s.a, s.b),
      petunjuk: (m) => (sama(bacaBilangan(m), p / 100) ? `Nilainya sudah benar. Sederhanakan ${p}/100 dengan membagi atas dan bawah dengan FPB-nya.` : null),
      penjelasan: `${p}% = ${p}/100 = ${s.a}/${s.b} (dibagi FPB ${p / s.a}).`,
      format: 'contoh: 3/4',
    };
  },
  'persen-sisa-kuota': (acak) => {
    // Jebakan: menjawab bagian yang terpakai, bukan sisanya; atau lupa bahwa total bukan 100.
    const total = pilihAcak(acak, [10, 20, 25, 50] as const);
    const pakai = acakBulat(acak, 1, total - 1);
    const sisaP = ((total - pakai) * 100) / total;
    const pakaiP = (pakai * 100) / total;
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
      };
    if (arah === 1)
      return {
        tanya: `${des(x)} = …%`,
        jawab: `${formatAngka(p)}%`,
        cocok: cocokPersen(p),
        petunjuk: (m) => (sama(bacaPersen(m), x * 10) ? `Geser koma DUA langkah ke kanan (kali 100), bukan satu.` : null),
        penjelasan: `Desimal ke persen: kali 100 (koma geser dua langkah ke kanan). ${des(x)} = ${formatAngka(p)}%.`,
        format: FORMAT_PERSEN,
      };
    if (arah === 2)
      return {
        tanya: `${formatAngka(p)}% = … (tulis sebagai desimal)`,
        jawab: des(x),
        cocok: (m) => !/[%/]/.test(m) && cocokNilai(x)(m),
        petunjuk: (m) => (/[%/]/.test(m) ? 'Tulis sebagai bilangan desimal (pakai koma), tanpa tanda % atau garis pecahan.' : null),
        penjelasan: `Persen ke desimal: bagi 100 (koma geser dua langkah ke kiri). ${formatAngka(p)}% = ${des(x)}.`,
        format: 'contoh: 0,35',
      };
    return {
      tanya: `${formatAngka(p)}% = … (tulis sebagai pecahan paling sederhana)`,
      jawab: `${a}/${b}`,
      cocok: cocokPecahanSederhana(a, b),
      petunjuk: (m) => (sama(bacaBilangan(m), x) ? `Nilainya sudah benar. Sederhanakan ${formatAngka(p)}/100 dengan FPB.` : null),
      penjelasan: `${formatAngka(p)}% = ${formatAngka(p)}/100 = ${a}/${b}.`,
      format: 'contoh: 3/4',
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
    };
  },
  'tigabaju-berulang': (acak) => {
    const [a, b] = pilihAcak(acak, [[1, 3], [2, 3], [1, 6], [5, 6], [1, 9], [1, 12]] as const);
    const h = bagiPanjang(a, b);
    const p = Math.round((a / b) * 1000) / 10; // persen dibulatkan 1 angka di belakang koma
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
    };
  },
  'persen-ongkir': (acak) => {
    const p = pilihAcak(acak, [10, 5, 20, 15, 2] as const);
    const harga = acakBulat(acak, 4, 30) * 10000;
    const hasil = (p * harga) / 100;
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
    };
  },
  'diskon-bertingkat': (acak) => {
    // Jebakan: "diskon 50% + 20% = 70%".
    const [d1, d2] = pilihAcak(acak, [[50, 20], [50, 10], [40, 10], [30, 20], [20, 10], [50, 50], [40, 25]] as const);
    const harga = acakBulat(acak, 2, 20) * 20000;
    const bayar = (harga * (100 - d1) * (100 - d2)) / 10000;
    const salah = (harga * (100 - d1 - d2)) / 100;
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
    };
  },
  'diskon-naik-turun': (acak) => {
    // Jebakan: "naik 20% lalu turun 20% = kembali semula".
    const p = pilihAcak(acak, [10, 20, 25, 50] as const);
    const barang = pilihAcak(acak, ['cabai rawit per kg', 'bawang merah per kg', 'telur per kg'] as const);
    const awal = acakBulat(acak, 2, 8) * 20000;
    const naik = (awal * (100 + p)) / 100;
    const akhir = (naik * (100 - p)) / 100;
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
    };
  },
};

