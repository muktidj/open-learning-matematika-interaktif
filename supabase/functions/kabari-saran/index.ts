// Edge Function: kirim email ke pemilik setiap ada baris baru di tabel `saran`.
// Dipicu Database Webhook (INSERT pada public.saran).
// Secret yang dibutuhkan (supabase secrets set ...):
//   RESEND_API_KEY   API key dari resend.com
//   EMAIL_TUJUAN     alamat email pemilik (JANGAN ditulis di repo)
//   WEBHOOK_RAHASIA  string acak; sama dengan header x-kunci-webhook di webhook
//   EMAIL_PENGIRIM   opsional, bawaan "Peta Matematika <onboarding@resend.dev>"

interface BarisSaran {
  id: number;
  dibuat: string;
  jenis: string;
  pesan: string;
  nama: string | null;
  kontak: string | null;
  halaman: string | null;
  judul_halaman: string | null;
}

const LABEL: Record<string, string> = {
  kesalahan: 'Ada yang keliru',
  materi: 'Saran materi',
  fitur: 'Ide fitur',
  lainnya: 'Lainnya',
};

const pakaiEmail = (s: string | null) => (s && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : undefined);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Metode tidak didukung', { status: 405 });
  if (req.headers.get('x-kunci-webhook') !== Deno.env.get('WEBHOOK_RAHASIA')) {
    return new Response('Tidak diizinkan', { status: 401 });
  }

  const muatan = await req.json();
  if (muatan?.type !== 'INSERT' || muatan?.table !== 'saran') return new Response('Diabaikan', { status: 200 });
  const s = muatan.record as BarisSaran;

  const isi = [
    `Jenis   : ${LABEL[s.jenis] ?? s.jenis}`,
    `Halaman : ${s.judul_halaman ?? '-'} ${s.halaman ?? ''}`.trim(),
    `Dari    : ${s.nama ?? '(tanpa nama)'}${s.kontak ? ` <${s.kontak}>` : ''}`,
    `Waktu   : ${s.dibuat}`,
    '',
    s.pesan,
    '',
    `— saran #${s.id}. Ubah status di dashboard Supabase (tabel saran).`,
  ].join('\n');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: Deno.env.get('EMAIL_PENGIRIM') ?? 'Peta Matematika <onboarding@resend.dev>',
      to: [Deno.env.get('EMAIL_TUJUAN')],
      reply_to: pakaiEmail(s.kontak),
      subject: `[Saran] ${LABEL[s.jenis] ?? s.jenis}${s.judul_halaman ? ` · ${s.judul_halaman}` : ''}`,
      text: isi,
    }),
  });

  if (!r.ok) {
    console.error('Resend menolak:', r.status, await r.text());
    return new Response('Gagal mengirim email', { status: 502 });
  }
  return new Response('Terkirim', { status: 200 });
});
