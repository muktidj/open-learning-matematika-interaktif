-- Wadah saran (SPEC F10). Pengunjung hanya boleh MENGIRIM; tidak bisa membaca saran orang lain.

create table public.saran (
  id            bigint generated always as identity primary key,
  dibuat        timestamptz not null default now(),
  jenis         text not null check (jenis in ('kesalahan', 'materi', 'fitur', 'lainnya')),
  pesan         text not null check (char_length(pesan) between 5 and 2000),
  nama          text check (char_length(nama) <= 80),
  kontak        text check (char_length(kontak) <= 120),
  halaman       text check (char_length(halaman) <= 300),
  judul_halaman text check (char_length(judul_halaman) <= 300),
  status        text not null default 'baru' check (status in ('baru', 'dibaca', 'selesai', 'diabaikan')),
  catatan       text -- catatan pemilik, diisi lewat dashboard
);

comment on table public.saran is 'Saran dan laporan kesalahan dari pengunjung Peta Matematika.';

alter table public.saran enable row level security;

-- Cabut semua hak bawaan, lalu beri hanya INSERT pada kolom isian.
revoke all on public.saran from anon, authenticated;
grant insert (jenis, pesan, nama, kontak, halaman, judul_halaman) on public.saran to anon, authenticated;

create policy "pengunjung boleh mengirim saran"
  on public.saran for insert
  to anon, authenticated
  with check (true);

create index saran_dibuat_idx on public.saran (dibuat desc);
