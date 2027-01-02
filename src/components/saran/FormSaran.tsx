import { useEffect, useId, useState, type FormEvent } from 'react';
import { BATAS, JENIS_SARAN, kirimSaran, periksaSaran, type JenisSaran } from '~/lib/saran.ts';

interface Props { url: string; kunci: string; }

type Keadaan = { t: 'isi' } | { t: 'kirim' } | { t: 'berhasil' } | { t: 'gagal'; pesan: string };

export default function FormSaran({ url, kunci }: Props) {
  const id = useId();
  const [jenis, setJenis] = useState<JenisSaran | ''>('');
  const [pesan, setPesan] = useState('');
  const [nama, setNama] = useState('');
  const [kontak, setKontak] = useState('');
  const [jebakan, setJebakan] = useState('');
  const [konteks, setKonteks] = useState<{ halaman?: string; judul?: string }>({});
  const [keadaan, setKeadaan] = useState<Keadaan>({ t: 'isi' });

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setKonteks({ halaman: q.get('halaman') ?? undefined, judul: q.get('judul') ?? undefined });
  }, []);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    // Bot biasanya mengisi semua kolom, termasuk yang tersembunyi: pura-pura berhasil.
    if (jebakan) { setKeadaan({ t: 'berhasil' }); return; }
    const h = periksaSaran({ jenis: jenis || undefined, pesan, nama, kontak, halaman: konteks.halaman, judul_halaman: konteks.judul });
    if (!h.ok) { setKeadaan({ t: 'gagal', pesan: h.galat }); return; }
    setKeadaan({ t: 'kirim' });
    try {
      await kirimSaran(h.data, { url, kunci });
      setKeadaan({ t: 'berhasil' });
    } catch {
      setKeadaan({ t: 'gagal', pesan: 'Saranmu belum terkirim karena koneksi atau server sedang bermasalah. Coba lagi sebentar lagi, ya.' });
    }
  }

  if (keadaan.t === 'berhasil') {
    return (
      <div className="kartu terkirim" role="status">
        <p className="cap">Terima kasih! 🎉</p>
        <p>Saranmu sudah sampai. Kami baca satu per satu{kontak ? ' dan akan membalas lewat kontak yang kamu tulis' : ''}.</p>
        <button className="btn" type="button" onClick={() => { setPesan(''); setKeadaan({ t: 'isi' }); }}>Kirim saran lain</button>
      </div>
    );
  }

  return (
    <form className="kartu form-saran" onSubmit={kirim} noValidate>
      {konteks.halaman && (
        <p className="konteks">Tentang halaman: <strong>{konteks.judul ?? konteks.halaman}</strong> <code>{konteks.halaman}</code></p>
      )}

      <fieldset>
        <legend>Saranmu tentang apa?</legend>
        <div className="pilihan">
          {JENIS_SARAN.map((j) => (
            <label key={j.id} className="chip-pilih">
              <input type="radio" name={`${id}-jenis`} value={j.id} checked={jenis === j.id} onChange={() => setJenis(j.id)} />
              <span>{j.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor={`${id}-pesan`}>Ceritakan saranmu</label>
      <textarea
        id={`${id}-pesan`} rows={6} maxLength={BATAS.pesanMaks} required value={pesan}
        onChange={(e) => setPesan(e.target.value)}
        placeholder="Misalnya: di soal nomor 3 jawabannya harusnya 3/4, atau: penjelasan KPK lebih seru kalau pakai contoh jadwal bus."
        aria-describedby={`${id}-hitung`}
      />
      <small id={`${id}-hitung`} className="pudar">{pesan.trim().length}/{BATAS.pesanMaks} karakter</small>

      <div className="dua">
        <div>
          <label htmlFor={`${id}-nama`}>Nama <span className="pudar">(boleh dikosongkan)</span></label>
          <input id={`${id}-nama`} maxLength={BATAS.nama} value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="nickname" />
        </div>
        <div>
          <label htmlFor={`${id}-kontak`}>Email atau kontak <span className="pudar">(kalau mau dibalas)</span></label>
          <input id={`${id}-kontak`} maxLength={BATAS.kontak} value={kontak} onChange={(e) => setKontak(e.target.value)} autoComplete="email" inputMode="email" />
        </div>
      </div>

      <div className="jebakan" aria-hidden="true">
        <label htmlFor={`${id}-situs`}>Jangan diisi</label>
        <input id={`${id}-situs`} tabIndex={-1} autoComplete="off" value={jebakan} onChange={(e) => setJebakan(e.target.value)} />
      </div>

      <p className="pudar privasi">Kontak hanya dipakai untuk membalas saranmu dan tidak ditampilkan di mana pun.</p>

      <div className="aksi">
        <button className="btn utama" type="submit" disabled={keadaan.t === 'kirim'}>
          {keadaan.t === 'kirim' ? 'Mengirim…' : 'Kirim saran'}
        </button>
        <p role="status" aria-live="polite" className="galat">{keadaan.t === 'gagal' ? keadaan.pesan : ''}</p>
      </div>
    </form>
  );
}
