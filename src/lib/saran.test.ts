import { describe, expect, it, vi } from 'vitest';
import { BATAS, kirimSaran, periksaSaran } from './saran.ts';

describe('periksaSaran', () => {
  it('menolak jenis yang tidak dikenal', () => {
    expect(periksaSaran({ jenis: 'spam' as never, pesan: 'halo semuanya' }).ok).toBe(false);
  });

  it('menolak pesan kosong atau terlalu pendek', () => {
    expect(periksaSaran({ jenis: 'materi', pesan: '   ' }).ok).toBe(false);
    expect(periksaSaran({ jenis: 'materi', pesan: 'ok' }).ok).toBe(false);
  });

  it('menolak pesan terlalu panjang', () => {
    expect(periksaSaran({ jenis: 'materi', pesan: 'a'.repeat(BATAS.pesanMaks + 1) }).ok).toBe(false);
  });

  it('merapikan spasi dan membuang kolom opsional yang kosong', () => {
    const h = periksaSaran({ jenis: 'kesalahan', pesan: '  Jawaban soal 3 keliru  ', nama: '  ', kontak: ' a@b.c ', halaman: '/unit/kpk/' });
    expect(h).toEqual({
      ok: true,
      data: { jenis: 'kesalahan', pesan: 'Jawaban soal 3 keliru', nama: undefined, kontak: 'a@b.c', halaman: '/unit/kpk/', judul_halaman: undefined },
    });
  });

  it('memotong nama yang terlalu panjang', () => {
    const h = periksaSaran({ jenis: 'fitur', pesan: 'Tambah mode waktu', nama: 'x'.repeat(200) });
    expect(h.ok && h.data.nama?.length).toBe(BATAS.nama);
  });
});

describe('kirimSaran', () => {
  const data = { jenis: 'materi' as const, pesan: 'Contohnya kurang' };

  it('POST ke /rest/v1/saran dengan apikey dan return=minimal', async () => {
    const ambil = vi.fn().mockResolvedValue({ ok: true, status: 201 });
    await kirimSaran(data, { url: 'https://abc.supabase.co/', kunci: 'sb_publishable_x' }, ambil);
    const [url, opsi] = ambil.mock.calls[0];
    expect(url).toBe('https://abc.supabase.co/rest/v1/saran');
    expect(opsi.headers).toMatchObject({ apikey: 'sb_publishable_x', Prefer: 'return=minimal' });
    expect(JSON.parse(opsi.body)).toEqual(data);
  });

  it('melempar galat bila server menolak', async () => {
    const ambil = vi.fn().mockResolvedValue({ ok: false, status: 401 });
    await expect(kirimSaran(data, { url: 'https://abc.supabase.co', kunci: 'k' }, ambil)).rejects.toThrow('401');
  });
});
