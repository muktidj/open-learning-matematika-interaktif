# Peta Matematika

Situs belajar matematika open source berbahasa Indonesia: unit materi interaktif
yang saling terhubung sebagai peta konsep (graf pengetahuan).

Baca sebelum bekerja:

- [docs/SPEC.md](docs/SPEC.md): fitur, model data, aturan graf, gaya, tahapan.
- [docs/PETA-MATERI.md](docs/PETA-MATERI.md): daftar unit awal, hubungan, visual, miskonsepsi.

## Aturan

- Teks yang dilihat pengguna: Bahasa Indonesia, sapaan "kamu", ramah, tidak menghakimi.
- Satu unit = satu file `src/content/unit/<bab>/<id>.mdx`; `id` sama dengan nama file.
- Setelah menambah atau mengubah hubungan antar-unit, jalankan `npm run cek-graf`.
- Logika matematika (KPK, FPB, penyederhanaan, pembangkit soal) ditaruh di
  `src/lib/` sebagai fungsi murni dan diberi tes Vitest.
- Komponen visual harus bisa dipakai dengan keyboard dan sentuhan, punya
  ringkasan untuk screen reader, dan menghormati `prefers-reduced-motion`.
- Jangan menyalin materi atau data graf dari proyek lain; susun sendiri
  berdasarkan Capaian Pembelajaran Kurikulum Merdeka.
- Untuk membuat unit baru, ikuti skill `buat-unit`.
