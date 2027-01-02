# Menyiapkan Supabase untuk wadah saran

Wadah saran (SPEC F10) menyimpan saran ke tabel `saran` di Supabase dan
mengirim notifikasi email ke pemilik. Tanpa langkah ini, situs tetap jalan:
halaman `/saran/` hanya menampilkan jalur GitHub.

## 1. Proyek dan tabel

1. Buat proyek di [supabase.com](https://supabase.com) (paket gratis cukup).
   Region Singapura paling dekat dengan Indonesia, tapi region lain juga
   tidak masalah untuk wadah saran.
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
2. Pasang Edge Function `kabari-saran`. Lewat dashboard (tanpa CLI):
   - **Edge Functions → Deploy a new function → Via Editor**. Tempel isi
     `supabase/functions/kabari-saran/index.ts`, beri nama `kabari-saran`,
     lalu **Deploy function**.
   - Tab **Settings** fungsi itu: matikan **Enforce JWT Verification**, lalu
     **Save changes**. Fungsi dijaga header rahasia sendiri. Perubahan butuh
     beberapa saat untuk aktif; bila berhasil, `POST` tanpa header menjawab
     `Tidak diizinkan`, bukan `Missing authorization header`.
   - Atau lewat CLI: `npx supabase functions deploy kabari-saran`
     (`supabase/config.toml` sudah mematikan verifikasi JWT).

   Bila kode fungsi di repo berubah, deploy ulang agar keduanya sama.
3. **Edge Functions → Secrets**, tambahkan:
   - `RESEND_API_KEY`: key `re_…` dari Resend.
   - `EMAIL_TUJUAN`: email pemilik akun Resend.
   - `WEBHOOK_RAHASIA`: string acak panjang karanganmu sendiri.

   Email tujuan disimpan sebagai secret, jadi tidak tertulis di repo publik.
4. **Integrations → Database Webhooks** (pasang bila diminta), tab
   **Webhooks → Create a new hook**:
   - Tabel `saran`, event **Insert** saja.
   - Tipe **Supabase Edge Functions**, pilih `kabari-saran`, metode POST.
   - HTTP header `x-kunci-webhook` berisi nilai yang sama persis dengan
     `WEBHOOK_RAHASIA`. Tombol *Add auth header with service key* tidak perlu.
5. Uji: kirim saran dari `/saran/`, lalu cek email (termasuk Spam) dan
   **Table Editor → saran**.

### Bila email tidak masuk

Buka **Edge Functions → kabari-saran → Logs**.

| Di Logs | Artinya |
| --- | --- |
| Kosong | Webhook tidak memanggil fungsi: cek tabel dan event |
| 401 | `x-kunci-webhook` tidak sama dengan `WEBHOOK_RAHASIA` |
| `Resend menolak: 403` | `EMAIL_TUJUAN` bukan email akun Resend |
| `Resend menolak: 401` | `RESEND_API_KEY` salah |

## Membaca dan mengelola saran

Buka **Table Editor → saran**. Ubah kolom `status`
(`baru` → `dibaca` → `selesai`/`diabaikan`) dan isi `catatan` bila perlu.
Saran yang perlu dikerjakan bisa disalin menjadi GitHub Issue.

## Bila muncul spam

Formulir sudah punya kolom jebakan dan batas panjang di database. Bila spam
tetap masuk, langkah berikutnya adalah Cloudflare Turnstile: formulir
mengirim ke Edge Function yang memverifikasi token Turnstile, lalu Edge
Function yang menulis ke tabel, dan hak `INSERT` untuk `anon` dicabut.
