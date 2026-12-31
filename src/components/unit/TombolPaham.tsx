import { useEffect, useRef, useState } from 'react';
import { catatDibuka, daftarSelesai, dengarProgres, tandaiSelesai } from '~/lib/progres.ts';
import { rayakan } from '../ui/rayakan.ts';

/** Tombol "Saya sudah paham" + stempel. Juga mencatat unit ini sebagai terakhir dibuka. */
export default function TombolPaham({ id }: { id: string }) {
  const [paham, setPaham] = useState<boolean | null>(null);
  const [baru, setBaru] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    catatDibuka(id);
    const segarkan = () => setPaham(daftarSelesai().has(id));
    segarkan();
    return dengarProgres(segarkan);
  }, [id]);

  if (paham === null) return null;
  return (
    <div className="tp">
      {paham ? (
        <>
          <span className={`stempel hijau ${baru ? 'muncul' : ''}`}>Paham ✓</span>
          <button className="btn kecil" onClick={() => tandaiSelesai(id, false)}>Batalkan tanda</button>
        </>
      ) : (
        <button
          ref={tombol}
          className="btn utama"
          onClick={() => {
            setBaru(true);
            tandaiSelesai(id);
            rayakan(tombol.current, 40);
          }}
        >
          ✓ Saya sudah paham
        </button>
      )}
      <style>{`.tp{display:flex;flex-wrap:wrap;gap:16px;align-items:center;min-height:56px}`}</style>
    </div>
  );
}
