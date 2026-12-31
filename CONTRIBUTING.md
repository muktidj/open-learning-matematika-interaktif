# Ikut berkontribusi

Terima kasih sudah ingin membantu! Ada banyak cara, tidak semuanya perlu bisa
menulis kode.

## Tanpa menulis kode

- **Laporkan kesalahan atau beri saran**: buka halaman `/saran/` di situs, atau
  buat [Issue](https://github.com/muktidj/open-learning-matematika-interaktif/issues/new/choose)
  dengan templat yang tersedia.
- **Tinjau materi berstatus `draf`** (terutama untuk guru matematika): apakah
  penjelasannya benar, sesuai Kurikulum Merdeka, dan mudah dipahami?

## Menulis atau memperbaiki materi

1. Baca [docs/SPEC.md](docs/SPEC.md) dan [docs/PETA-MATERI.md](docs/PETA-MATERI.md).
2. Satu unit = satu file `src/content/unit/<bab>/<id>.mdx`. Ikuti susunan di
   [.claude/skills/buat-unit/SKILL.md](.claude/skills/buat-unit/SKILL.md):
   pembuka → konsep → coba sendiri → contoh → hati-hati → latihan.
3. Bahasa Indonesia sehari-hari, sapaan "kamu", kalimat pendek, tidak menghakimi.
4. Soal latihan dibuat oleh pembangkit di `src/lib/soal/`; jawabannya dihitung
   dengan kode dan diuji, bukan ditulis manual.

## Alur git

- Branch `main` = situs yang tayang, `dev` = pengembangan.
- Buat branch `features/<nama-singkat>` dari `dev`, lalu buka pull request ke `dev`.
- Sebelum mengirim: `npm run cek-graf && npm test && npm run build`.

## Lisensi

Dengan berkontribusi, kamu setuju kode dirilis dengan lisensi MIT dan materi
(`src/content/`) dengan lisensi CC BY-SA 4.0.
