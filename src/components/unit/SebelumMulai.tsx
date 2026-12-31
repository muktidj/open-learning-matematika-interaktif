import { useEffect, useState } from 'react';
import { daftarSelesai, dengarProgres } from '~/lib/progres.ts';

interface Props {
  prasyarat: { id: string; judul: string }[];
}

/** Daftar prasyarat beserta tanda sudah/belum dari progres di browser. */
export default function SebelumMulai({ prasyarat }: Props) {
  const [selesai, setSelesai] = useState<Set<string> | null>(null);
  useEffect(() => {
    const segarkan = () => setSelesai(daftarSelesai());
    segarkan();
    return dengarProgres(segarkan);
  }, []);

  if (!prasyarat.length) return <p className="sm-pesan">Unit ini bisa jadi titik awal. Tidak perlu bekal apa-apa. 🚀</p>;
  const kurang = selesai ? prasyarat.filter((p) => !selesai.has(p.id)) : [];
  return (
    <div>
      <ul className="sm-daftar">
        {prasyarat.map((p) => {
          const sudah = selesai?.has(p.id);
          return (
            <li key={p.id}>
              <span aria-hidden className={sudah ? 'benar' : 'pudar'}>{sudah ? '✓' : '○'}</span>{' '}
              <a href={`/unit/${p.id}/`}>{p.judul}</a>
              <span className="sr-only">{sudah ? ' (sudah paham)' : ' (belum ditandai)'}</span>
            </li>
          );
        })}
      </ul>
      {selesai && (
        <p className="sm-pesan">
          {kurang.length === 0
            ? 'Bekalmu lengkap. Ayo mulai!'
            : 'Belum semua ditandai paham. Kamu tetap boleh lanjut, atau mampir dulu ke unit di atas.'}
        </p>
      )}
    </div>
  );
}
