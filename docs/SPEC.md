# Spesifikasi produk — Peta Matematika (nama sementara)

## 1. Visi

Situs belajar matematika **open source**, berbahasa Indonesia, yang membuat orang
yang dulu takut atau tidak suka matematika jadi penasaran dan semangat lagi.

Tiga pilar:

1. **Paham, bukan hafal.** Setiap konsep dijelaskan dengan visual yang bisa
   dimainkan (digeser, diklik, diubah angkanya), bukan hanya dibaca.
2. **Semua saling terhubung.** Matematika ditampilkan sebagai **peta konsep**
   (graf pengetahuan): setiap unit tahu prasyaratnya dan ke mana ia mengalir.
   Siswa selalu bisa menjawab "buat apa saya belajar ini?".
3. **Menyenangkan.** Nada ramah, contoh dari kehidupan sehari-hari di Indonesia,
   rasa "aha!", progres yang terlihat seperti peta game.

## 2. Pengguna

| Pengguna | Kebutuhan |
| --- | --- |
| Siswa SD–SMA | Belajar satu konsep sampai paham, tahu langkah berikutnya |
| Orang dewasa yang ingin belajar ulang | Mulai dari mana saja, tidak dihakimi, melihat gambaran besar |
| Guru / orang tua | Melihat prasyarat sebuah topik, memakai visual di kelas |
| Kontributor | Menambah atau memperbaiki unit lewat pull request dengan mudah |

## 3. Konsep inti: unit pengetahuan

**Unit** = satu konsep kecil yang bisa dipelajari dalam 5–15 menit
(contoh: "Pecahan senilai", "KPK"). Satu unit = satu file MDX.

Hubungan antar-unit (edge pada graf):

| Jenis | Arti | Gaya garis di peta |
| --- | --- | --- |
| `prasyarat` | Harus paham unit itu dulu | Tegas |
| `mendukung` | Membantu, tapi tidak wajib | Putus-putus |
| `penerapan` | Unit ini dipakai di unit itu nanti | Titik-titik, warna aksen |

Arah: `prasyarat` dan `mendukung` ditulis di unit **tujuan** (menunjuk ke
belakang). `penerapan` ditulis di unit **asal** (menunjuk ke depan). Saat build,
semuanya digabung menjadi satu graf berarah.

## 4. Fitur

Status: **MVP** = wajib di rilis pertama, **Nanti** = setelah MVP.

### F1. Halaman unit (MVP)

- Judul, fase, topik, perkiraan waktu belajar.
- Kotak **"Sebelum mulai"**: daftar prasyarat beserta statusnya (sudah/belum).
- Isi: penjelasan singkat → visual interaktif → contoh sehari-hari →
  miskonsepsi umum → latihan.
- Kotak **"🎯 Kenapa perlu menguasai ini?"** di atas, dari frontmatter
  `kegunaan` (2–4 butir: kegunaan sehari-hari dan di matematika berikutnya).
- Bagian **"Membuka jalan ke"**: rantai penerapan ke depan
  (contoh: pecahan → perbandingan → kemiringan garis → turunan).
- Tombol **"Saya sudah paham"** yang menandai unit selesai.
- Navigasi "Siap dipelajari berikutnya".
- **Sidebar** (layar ≥ 1180px, lengket saat menggulir; di layar kecil
  disembunyikan karena isinya sudah ada di badan halaman):
  - 📍 *Di halaman ini*: daftar isi, bagian yang sedang dibaca disorot.
  - ⭐ *Rekomendasi berikutnya* (maks. 4), dari `rekomendasi()` di
    `src/lib/graf.ts` dan progres: lanjutan langsung dulu (yang siap lebih
    dulu; yang belum siap menyebut prasyarat yang kurang), lalu unit siap yang
    menjadi dasar (leluhur) unit ini, lalu unit siap di bab yang sama, lalu
    unit siap lain dengan fase terendah.
  - ↩️ *Sebelum ini*: prasyarat dengan tanda ✓ bila sudah paham.
  - 📚 *Bab ini*: urutan unit di bab, posisi sekarang, dan jumlah yang sudah paham.
  - Tautan ke Arena latihan bila bab itu punya arena.

### F2. Peta lengkap (MVP)

- Menampilkan **semua unit** sebagai graf, kolom per fase (A–F), warna per topik.
- Tiga gaya garis sesuai jenis hubungan, plus legenda.
- Filter topik dan fase, pencarian judul, zoom/geser.
- Klik unit: unit itu dan semua tetangganya disorot, sisanya diredupkan,
  muncul panel ringkas dengan tautan ke halaman unit.
- Warna node per **bab** (bukan per topik), karena di awal hampir semua unit bertopik bilangan.
- Teknologi: Cytoscape.js + layout ELK (layered).

### F3. Peta saya (MVP)

- Tampilan **terfokus** di sekitar unit yang sedang dipelajari:
  2 langkah ke belakang, 2 langkah ke depan.
- Status setiap unit: **selesai**, **siap** (semua prasyarat selesai),
  **terkunci** (masih ada prasyarat yang belum).
  Unit terkunci tetap bisa dibuka (tidak memaksa), hanya diberi tanda.
- Jalur yang sudah dilewati diwarnai, ada penghitung
  "X dari Y konsep dikuasai".
- Teknologi: SVG di komponen React, beranimasi saat unit baru terbuka.

### F4. Progres belajar (MVP)

- Disimpan di `localStorage` (tanpa akun, tanpa server).
- Data: daftar id unit yang selesai, unit terakhir dibuka, waktu.
- Ada ekspor/impor progres (file JSON) dan tombol reset.
- Nanti: akun dan sinkronisasi (Supabase).

### F5. Visual interaktif (MVP, bertahap)

Komponen React yang bisa dipakai ulang di MDX. Daftar awal ada di
[PETA-MATERI.md](PETA-MATERI.md). Syarat setiap komponen:

- Bisa dipakai dengan keyboard dan layar sentuh (target sentuh ≥ 44px).
- Ada teks alternatif atau ringkasan yang dibaca screen reader.
- Menghormati `prefers-reduced-motion`.
- Menerima props awal (angka contoh) agar bisa dipakai di banyak unit.

### F6. Latihan (MVP)

- Soal acak yang dibangkitkan dari parameter (bukan bank soal statis).
- Umpan balik langsung: benar/salah, ditambah petunjuk yang menyasar
  miskonsepsi tertentu.
- Minimal satu **soal jebakan miskonsepsi** per unit.
- Jenis masukan: teks/angka, **kotak pecahan** (pembilang dan penyebut, opsional
  kotak utuh untuk pecahan campuran), atau pilihan ganda.
- Setelah menjawab (benar **maupun** salah), tampil **beberapa cara
  penyelesaian** sebagai tab: *Cara 1*, *Cara 2*, dan bila ada, *Cara 3*.
  - Setiap soal wajib punya **2–3 cara** yang benar-benar berbeda jalannya
    (mis. samakan penyebut dengan KPK vs kali silang; bagi dulu vs kali dulu;
    kali kebalikan vs samakan penyebut). Setiap cara punya judul pendek dan
    langkah bernomor. Cara 1 adalah cara yang diajarkan di unit.
  - Bila hanya ada satu jalan hitung, cara lainnya boleh berupa cara melihat
    yang berbeda (gambar/potongan, garis bilangan, desimal/persen) atau
    **cara mengecek** jawaban (operasi kebalikan), selama tetap sampai pada
    jawaban.
  - **Soal cerita** juga menampilkan kotak **Pahami soalnya** (*Diketahui* dan
    *Ditanya*) sebelum tab cara, dan langkah terakhir setiap cara menjawab
    dengan kalimat yang diawali "Jadi, …".
  - Tes `src/lib/soal/cara.test.ts` memeriksa aturan ini untuk semua
    pembangkit dan semua mode Arena.
- Pecahan di teks soal ("3/4", "2 1/4") ditampilkan bertumpuk seperti di buku.
- **🎲 Ganti soal**: soal yang belum dijawab boleh diganti dengan soal acak lain
  dari jenis yang sama. Tombol hilang setelah menjawab agar skor tidak diakali.
- Setelah satu paket selesai, pengguna memilih **paket soal baru** atau
  **♾️ terus latihan**: soal acak tanpa batas di halaman unit, dengan hitungan
  benar dan runtunan, berhenti kapan saja lewat tombol *Selesai*. Arena (F9)
  tetap untuk latihan per bab dengan rekor tersimpan.

### F7. Pencarian (MVP)

- Pagefind, mencari judul dan isi unit.

### F9. Arena latihan (MVP)

Halaman latihan sepuasnya `/latihan/<id>/` untuk **setiap bab** (dasar, cara
hitung, faktor, pecahan, desimal-persen, akar) ditambah satu arena lintas bab
**Tantangan hitung cepat** (F9a). Asal konsepnya: latihan Lab pecahan.

- Pilih **jenis soal** (mode, minimal 5 per arena); setiap mode punya
  penjelasan singkat dengan contoh, dan boleh punya kotak **💡 Tips & trik**
  (`trik`) berisi jalan pintas menghitung.
- **Soal acak** tanpa batas, atau **isi soal sendiri** untuk mode yang
  angkanya bisa dipilih bebas (dengan pesan ramah bila soalnya tidak valid,
  mis. hasil negatif, dibagi 0, atau angka terlalu besar).
- Jawaban lewat kotak pecahan / angka / teks / pilihan ganda.
- Umpan balik: benar/salah, **diagnosis kesalahan yang spesifik**
  (mis. "pembilangnya lupa ikut dikali"), lalu **2–3 cara penyelesaian** (F6).
- Skor sesi, **runtunan benar** (streak), dan rekor per mode disimpan lewat
  `src/lib/progres.ts`.
- Mesinnya umum (`src/lib/arena/`): satu file per arena, didaftarkan di
  `src/lib/arena/index.ts`; halamannya dibuat otomatis oleh
  `src/pages/latihan/[id].astro`.

### F9a. Arena "Tantangan hitung cepat"

Soal campuran lintas bab bergaya tes seleksi/psikotes numerik, tanpa menyebut
nama tes tertentu di situs. Fokus: menghitung cepat dan tepat di bawah tekanan
waktu dengan memilih cara yang paling hemat.

- Mode (contoh): hitung campuran pecahan–desimal–persen, **bandingkan P dan
  Q** (P > Q, P < Q, P = Q, tidak bisa ditentukan), **deret angka**
  (pola tambah, kali, bertingkat, selang-seling), persen bertingkat dan
  perubahan persen, taksiran cepat (pilih jawaban terdekat), soal cerita
  (diskon, perbandingan, rata-rata, pekerjaan sederhana).
- Sebagian besar pilihan ganda 4–5 opsi dengan pengecoh dari kesalahan umum.
- Setiap soal punya 2–3 cara, salah satunya diberi judul yang diawali
  "Trik" (jalan pintas), dan setiap mode punya `trik` (tips & trik umum,
  mis. "0,125 = 1/8", "25% = bagi 4", "naik 20% lalu turun 20% ≠ kembali").

### F10. Wadah saran (MVP)

Supaya siapa pun bisa memberi saran atau melaporkan kesalahan, **tanpa akun**:

- **Menu saran**: tombol mengambang "💬 Saran" di pojok kanan bawah setiap
  halaman (kecuali `/saran/`), tautan di footer, dan tombol "Beri saran untuk
  halaman ini" di setiap unit. Semuanya membuka `/saran/` dengan konteks
  halaman (`?halaman=…&judul=…`) terisi otomatis.
- **Formulir di `/saran/`**: jenis (kesalahan materi, saran materi, ide fitur,
  lainnya), pesan (wajib, 5–2000 karakter), nama dan kontak (opsional, hanya
  untuk membalas). Ada kolom jebakan (honeypot) untuk bot.
- **Penyimpanan: Supabase**, tabel `saran` (lihat `supabase/migrations/`).
  RLS: pengunjung (`anon`) hanya boleh `INSERT` kolom isian; tidak bisa
  membaca, mengubah, atau menghapus. Pemilik membaca lewat dashboard Supabase.
  Klien memanggil REST API langsung dengan *publishable key*
  (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_KEY` di `.env`); tanpa itu formulir
  menampilkan jalur GitHub saja.
- **Notifikasi email**: Database Webhook (INSERT pada `saran`) → Edge Function
  `kabari-saran` → Resend → email pemilik. Alamat email dan API key disimpan
  sebagai *secret* Supabase, tidak pernah ditulis di repo atau di halaman.
- **Jalur kontributor**: GitHub Issue dengan templat *Kesalahan materi*,
  *Saran materi/unit baru*, *Ide fitur*; `CONTRIBUTING.md` menjelaskan cara
  ikut menulis materi.
- Nanti: Cloudflare Turnstile (verifikasi di Edge Function) bila spam muncul.

### Nanti (setelah MVP)

- Akun dan sinkronisasi progres (Supabase, proyek yang sama dengan wadah saran).
- Mode guru: pilih sekumpulan unit, bagikan sebagai tautan.
- Bahasa Inggris.
- Pengulangan berjarak (spaced repetition) untuk latihan.

## 5. Model data

Frontmatter setiap unit (`src/content/unit/<topik>/<id>.mdx`), divalidasi Zod:

```yaml
id: menyamakan-penyebut        # kebab-case, unik, sama dengan nama file
judul: Menyamakan penyebut
ringkas: Membuat potongan dua pecahan sama besar sebelum dijumlahkan.
fase: C                        # A=kls1-2 B=3-4 C=5-6 D=7-9 E=10 F=11-12
topik: bilangan                # bilangan | aljabar | geometri | pengukuran | data | peluang
bab: pecahan                   # dasar | cara-hitung | faktor | pecahan | desimal-persen | akar | lanjut
menit: 10
prasyarat: [pecahan-senilai, kpk]
mendukung: []
penerapan: [penjumlahan-pecahan]
status: draf                   # draf | ditinjau | terbit | segera (stub, tampil terkunci)
kegunaan:                      # 2–4 butir, wajib kecuali status segera
  - Menyamakan penyebut saat menjumlah pecahan
  - Menentukan kapan dua jadwal bus bertemu lagi
```

Aturan graf (dicek oleh `npm run cek-graf` dan di CI; build gagal bila dilanggar):

1. Setiap id yang dirujuk harus ada.
2. Tidak ada siklus pada `prasyarat`.
3. Tidak ada unit yang merujuk dirinya sendiri.
4. Fase sebuah unit tidak boleh lebih rendah dari fase prasyaratnya.

Saat build, semua unit dirangkum menjadi `graph.json`
(`{ nodes: [...], edges: [{ from, to, jenis }] }`) untuk F2 dan F3.

## 6. Gaya dan nada

- Visual: gaya buku tulis kotak-kotak, stabilo, coretan pulpen merah
  (lanjutan dari Lab pecahan). Font Kalam untuk judul/angka, Atkinson
  Hyperlegible untuk teks. Mendukung mode terang dan gelap.
- Bahasa: Indonesia sehari-hari yang sopan, kalimat pendek, sapaan "kamu".
  Tidak menghakimi ("Belum tepat, coba lihat lagi..." bukan "Salah!").
- Contoh dari kehidupan di Indonesia: martabak, angkot/bus, diskon
  marketplace, hampers, uang rupiah.

## 7. Stack

Astro + MDX, komponen React, KaTeX, Mafs/SVG/D3, Cytoscape.js + ELK, Zod,
Pagefind, Vitest (logika) dan Playwright (halaman). Hosting Cloudflare Pages
dari GitHub. Lisensi: kode MIT, materi CC BY-SA 4.0.

## 8. Tahapan

1. **Tahap 1 — Fondasi**: kerangka Astro, skema unit, `cek-graf`, layout halaman unit.
2. **Tahap 2 — Peta**: graph.json, Peta lengkap, Peta saya, progres localStorage.
3. **Tahap 3 — Materi awal**: 38 unit dalam bab Dasar, Cara hitung para ahli,
   Faktor & kelipatan, Pecahan, Desimal & persen, Akar, ditambah stub bab Lanjut
   (lihat PETA-MATERI.md), dengan visual dan latihan.
4. **Tahap 4 — Rilis beta**: deploy, uji dengan beberapa siswa, perbaiki.
