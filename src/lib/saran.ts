/** Wadah saran: validasi isian dan pengiriman ke tabel `saran` di Supabase (REST). */

export const JENIS_SARAN = [
  { id: 'kesalahan', label: '🐞 Ada yang keliru' },
  { id: 'materi', label: '💡 Saran materi' },
  { id: 'fitur', label: '✨ Ide fitur' },
  { id: 'lainnya', label: '💬 Lainnya' },
] as const;

export type JenisSaran = (typeof JENIS_SARAN)[number]['id'];

export const BATAS = { pesanMin: 5, pesanMaks: 2000, nama: 80, kontak: 120, halaman: 300 } as const;

export interface IsianSaran {
  jenis: JenisSaran;
  pesan: string;
  nama?: string;
  kontak?: string;
  halaman?: string;
  judul_halaman?: string;
}

export type HasilPeriksa = { ok: true; data: IsianSaran } | { ok: false; galat: string };

const potong = (s: string | undefined, n: number) => {
  const t = (s ?? '').trim();
  return t ? t.slice(0, n) : undefined;
};

/** Rapikan dan periksa isian. Pesan galat ramah, siap ditampilkan. */
export function periksaSaran(masuk: Partial<IsianSaran>): HasilPeriksa {
  const jenis = masuk.jenis;
  if (!JENIS_SARAN.some((j) => j.id === jenis)) return { ok: false, galat: 'Pilih dulu jenis saranmu, ya.' };
  const pesan = (masuk.pesan ?? '').trim();
  if (pesan.length < BATAS.pesanMin) return { ok: false, galat: 'Tulis saranmu dulu, minimal beberapa kata.' };
  if (pesan.length > BATAS.pesanMaks) return { ok: false, galat: `Pesannya kepanjangan (maksimal ${BATAS.pesanMaks} karakter). Boleh dipecah jadi dua, kok.` };
  const kontak = potong(masuk.kontak, BATAS.kontak);
  return {
    ok: true,
    data: {
      jenis: jenis as JenisSaran,
      pesan,
      nama: potong(masuk.nama, BATAS.nama),
      kontak,
      halaman: potong(masuk.halaman, BATAS.halaman),
      judul_halaman: potong(masuk.judul_halaman, BATAS.halaman),
    },
  };
}

export interface KonfigSupabase { url: string; kunci: string; }

/** Kirim ke Supabase. Anon hanya boleh INSERT, jadi minta `return=minimal`. */
export async function kirimSaran(data: IsianSaran, konfig: KonfigSupabase, ambil: typeof fetch = fetch): Promise<void> {
  const r = await ambil(`${konfig.url.replace(/\/$/, '')}/rest/v1/saran`, {
    method: 'POST',
    headers: { apikey: konfig.kunci, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error(`Gagal menyimpan saran (${r.status})`);
}
