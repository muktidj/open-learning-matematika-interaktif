# Menyiapkan Supabase untuk wadah saran

Wadah saran (SPEC F10) menyimpan saran ke tabel `saran` di Supabase dan
mengirim notifikasi email ke pemilik. Tanpa langkah ini, situs tetap jalan:
halaman `/saran/` hanya menampilkan jalur GitHub.

## 1. Proyek dan tabel

1. Buat proyek di [supabase.com](https://supabase.com) (paket gratis cukup).
   Pilih region Singapura agar dekat dengan Indonesia.
2. Buka **SQL Editor**, tempel isi
   `supabase/migrations/20261231000000_saran.sql`, lalu **Run**.
3. Buka **Project Settings → API Keys**, salin **Project URL** dan
   **Publishable key** (`sb_publishable_…`; proyek lama: `anon` key).

Kedua nilai itu aman dipublikasikan. Keamanan dijaga RLS: pengunjung hanya
boleh `INSERT` kolom isian, tidak bisa membaca, mengubah, atau menghapus.
**Jangan pernah** memakai `service_role`/secret key di situs.

## 2. Hubungkan situs

Lokal: salin `.env.example` ke `.env`, lalu isi:

```sh
PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
PUBLIC_SUPABASE_KEY=sb_publishable_xxxxxxxx
```

Cloudflare Pages: **Settings → Environment variables**, tambahkan dua variabel
yang sama untuk Production dan Preview, lalu deploy ulang.

## 3. Notifikasi email (opsional)

1. Daftar di [resend.com](https://resend.com) memakai email yang ingin
   menerima notifikasi, lalu buat API key. Tanpa domain sendiri, Resend hanya
   bisa mengirim ke email pemilik akun, dan itu cukup untuk keperluan ini.
2. Pasang Edge Function `supabase/functions/kabari-saran` dengan
   [Supabase CLI](https://supabase.com/docs/guides/cli):

   ```sh
   npx supabase login
   npx supabase link --project-ref <ref-proyek>
   npx supabase secrets set RESEND_API_KEY=re_xxx EMAIL_TUJUAN=<email-kamu> WEBHOOK_RAHASIA=<string-acak-panjang>
   npx supabase functions deploy kabari-saran
   ```

   Email tujuan disimpan sebagai secret, jadi tidak tertulis di repo publik.
3. Di dashboard: **Database → Webhooks → Create a new hook**.
   - Tabel `saran`, event **Insert**.
   - Tipe **Supabase Edge Functions**, pilih `kabari-saran`, metode POST.
   - Tambahkan header `x-kunci-webhook` dengan nilai yang sama seperti
     `WEBHOOK_RAHASIA`.
4. Uji: kirim saran dari `/saran/`, lalu cek email dan **Table Editor → saran**.

## Membaca dan mengelola saran

Buka **Table Editor → saran**. Ubah kolom `status`
(`baru` → `dibaca` → `selesai`/`diabaikan`) dan isi `catatan` bila perlu.
Saran yang perlu dikerjakan bisa disalin menjadi GitHub Issue.

## Bila muncul spam

Formulir sudah punya kolom jebakan dan batas panjang di database. Bila spam
tetap masuk, langkah berikutnya adalah Cloudflare Turnstile: formulir
mengirim ke Edge Function yang memverifikasi token Turnstile, lalu Edge
Function yang menulis ke tabel, dan hak `INSERT` untuk `anon` dicabut.
