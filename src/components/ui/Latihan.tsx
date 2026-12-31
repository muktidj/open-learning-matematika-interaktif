import { useEffect, useRef, useState } from 'react';
import { PEMBANGKIT } from '~/lib/soal/index.ts';
import type { Soal } from '~/lib/soal/jenis.ts';
import KartuSoal from './KartuSoal.tsx';

interface Props {
  /** Kunci pembangkit di src/lib/soal/*.ts. Beberapa kunci akan dicampur. */
  jenis: string | string[];
  jumlah?: number;
}

function buatSoal(jenis: string[], jumlah: number): Soal[] {
  const ada = jenis.filter((j) => PEMBANGKIT[j]);
  if (!ada.length) return [];
  const hasil: Soal[] = [];
  for (let i = 0; i < jumlah; i++) hasil.push(PEMBANGKIT[ada[i % ada.length]](Math.random));
  // Acak urutan supaya soal jebakan tidak selalu di tempat yang sama.
  return hasil.sort(() => Math.random() - 0.5);
}

/** Latihan singkat di akhir unit: beberapa soal acak, lalu skor. */
export default function Latihan({ jenis, jumlah = 5 }: Props) {
  const daftarJenis = Array.isArray(jenis) ? jenis : [jenis];
  const [soal, setSoal] = useState<Soal[] | null>(null);
  const [ke, setKe] = useState(0);
  const [skor, setSkor] = useState(0);
  const [putaran, setPutaran] = useState(0);
  const atas = useRef<HTMLDivElement>(null);

  // Soal dibuat di browser saja agar acak setiap kali dibuka.
  useEffect(() => setSoal(buatSoal(daftarJenis, jumlah)), [putaran]);

  if (soal === null) return <div className="kartu">Menyiapkan soal…</div>;
  if (!soal.length) return <div className="kartu salah">Pembangkit soal "{daftarJenis.join(', ')}" belum ada.</div>;

  if (ke >= soal.length) {
    const sempurna = skor === soal.length;
    return (
      <div className="kartu selotip" ref={atas} style={{ textAlign: 'center', margin: '32px 0' }}>
        <p className={`stempel muncul ${sempurna ? 'hijau' : ''}`}>{sempurna ? 'Sempurna!' : `${skor} / ${soal.length}`}</p>
        <p>{sempurna ? 'Semua benar. Kamu siap menandai unit ini sebagai paham.' : 'Coba sekali lagi dengan soal baru, pasti makin lancar.'}</p>
        <button
          className="btn utama"
          onClick={() => {
            setKe(0);
            setSkor(0);
            setPutaran((p) => p + 1);
          }}
        >
          Soal baru
        </button>
      </div>
    );
  }

  return (
    <div ref={atas}>
      <KartuSoal
        soal={soal[ke]}
        kunci={`${putaran}-${ke}`}
        dijawab={(benar) => benar && setSkor((n) => n + 1)}
        lanjut={{ label: ke + 1 < soal.length ? 'Soal berikutnya →' : 'Lihat hasil', aksi: () => setKe((n) => n + 1) }}
        atas={
          <>
            <span className="pudar">Soal {ke + 1} dari {soal.length}</span>
            <span className="lat-titik" aria-hidden>
              {soal.map((_, i) => <i key={i} data-k={i < ke ? 'lewat' : i === ke ? 'kini' : ''} />)}
            </span>
            <style>{`.lat-titik{display:flex;gap:6px;margin-left:auto;order:9}.lat-titik i{width:12px;height:12px;border-radius:50%;border:2px solid var(--tinta)}.lat-titik i[data-k=lewat]{background:var(--tinta)}.lat-titik i[data-k=kini]{background:var(--stabilo)}`}</style>
          </>
        }
      />
    </div>
  );
}
