# Peta Matematika

Situs belajar matematika **open source** berbahasa Indonesia. Setiap konsep bisa dimainkan
lewat visual interaktif, dan semua konsep saling terhubung dalam sebuah **peta**: kamu
selalu tahu konsep ini butuh apa, dan nanti dipakai untuk apa.

Materi awal: Perkalian & pembagian, Cara hitung para ahli (Mesir kuno, kisi, Napier, Weda),
Faktor & kelipatan (KPK, FPB), Pecahan, Desimal & persen, dan Akar.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:4321
npm run cek-graf   # periksa hubungan antar-unit
npm test           # tes logika matematika & pembangkit soal
npm run build      # build statis ke dist/ (+ indeks pencarian Pagefind)
```

Butuh Node 22 atau lebih baru.

## Struktur

```text
src/content/unit/<bab>/<id>.mdx   satu unit materi (frontmatter = hubungan di peta)
src/components/viz/               visual interaktif (React)
src/components/peta/              Peta lengkap & Peta saya
src/lib/                          logika murni: graf, matematika, progres, pembangkit soal
docs/SPEC.md                      spesifikasi fitur
docs/PETA-MATERI.md               daftar unit dan hubungannya
```

## Ikut berkontribusi

1. Baca [docs/SPEC.md](docs/SPEC.md) dan [docs/PETA-MATERI.md](docs/PETA-MATERI.md).
2. Tambah atau perbaiki unit di `src/content/unit/`. Ikuti susunan di
   [.claude/skills/buat-unit/SKILL.md](.claude/skills/buat-unit/SKILL.md).
3. Jalankan `npm run cek-graf && npm test && npm run build`, lalu kirim pull request.

Guru matematika sangat diharapkan ikut meninjau materi berstatus `draf`.

## Deploy (Cloudflare Pages)

Hubungkan repositori GitHub di dasbor Cloudflare Pages dengan pengaturan:

- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION=22`
- Wadah saran (opsional): `PUBLIC_SUPABASE_URL` dan `PUBLIC_SUPABASE_KEY`.
  Langkah lengkapnya ada di [docs/SUPABASE.md](docs/SUPABASE.md).

## Lisensi

Kode: MIT. Materi di `src/content/`: CC BY-SA 4.0. Lihat [LICENSE](LICENSE).
