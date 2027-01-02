---
name: buat-unit
description: Membuat atau merevisi satu unit materi matematika (file MDX) di proyek Peta Matematika, lengkap dengan frontmatter hubungan graf, penjelasan, visual, contoh sehari-hari, miskonsepsi, dan latihan. Pakai saat diminta "buat unit", "tambah materi", "tulis unit <topik>", atau merevisi isi unit.
---

# Membuat unit materi

1. Baca baris unit tersebut di `docs/PETA-MATERI.md` (prasyarat, penerapan, visual)
   dan model data di `docs/SPEC.md` §5.
2. Buat `src/content/unit/<topik>/<id>.mdx` dengan frontmatter lengkap
   (`status: draf`).
3. Isi dengan urutan bagian berikut, masing-masing pendek:
   1. **Pembuka**: satu pertanyaan atau situasi sehari-hari yang memancing rasa penasaran.
   2. **Konsep**: penjelasan 3–6 kalimat. Rumus dengan KaTeX bila perlu.
   3. **Coba sendiri**: komponen visual dari `src/components/viz/`, dengan
      angka awal yang dipilih supaya polanya terlihat.
   4. **Contoh**: 1–2 contoh berlatar Indonesia, dikerjakan langkah demi langkah.
   5. **Hati-hati**: miskonsepsi umum, dan kenapa itu keliru.
   6. **Latihan**: komponen latihan dengan pembangkit soal di `src/lib/soal/`,
      termasuk minimal satu soal jebakan miskonsepsi. Setiap soal wajib punya
      `cara` berisi 2–3 cara penyelesaian yang berbeda jalannya (Cara 1 = cara
      yang diajarkan di unit). Soal cerita (kunci mengandung `cerita`) juga
      wajib punya `pahami` (Diketahui/Ditanya), dan setiap cara ditutup
      "Jadi, …". Aturannya diperiksa `src/lib/soal/cara.test.ts` (SPEC F6).
   7. **Kenapa ini penting?** tidak ditulis manual; dirender otomatis dari `penerapan`.
4. Kalau visual atau pembangkit soal belum ada, buat sebagai fungsi murni +
   komponen, dan tambahkan tes Vitest untuk logikanya.
5. Jalankan `npm run cek-graf` lalu `npm run build`. Perbaiki sampai lulus.
6. Periksa nada: bahasa Indonesia sehari-hari, sapaan "kamu", tidak menghakimi,
   kalimat pendek.
