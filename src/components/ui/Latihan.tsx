import { useEffect, useRef, useState } from 'react';
import { PEMBANGKIT } from '~/lib/soal/index.ts';
import type { Soal } from '~/lib/soal/jenis.ts';
import KartuSoal from './KartuSoal.tsx';

interface Props {
  /** Kunci pembangkit di src/lib/soal/*.ts. Beberapa kunci akan dicampur. */
  jenis: string | string[];
  jumlah?: number;
}

function satuSoal(ada: string[]): Soal {
  return PEMBANGKIT[ada[Math.floor(Math.random() * ada.length)]](Math.random);
}

function buatSoal(ada: string[], jumlah: number): Soal[] {
  const hasil: Soal[] = [];
  for (let i = 0; i < jumlah; i++) hasil.push(PEMBANGKIT[ada[i % ada.length]](Math.random));
  // Acak urutan supaya soal jebakan tidak selalu di tempat yang sama.
  return hasil.sort(() => Math.random() - 0.5);
}

type Mode = 'paket' | 'bebas';

/**
 * Latihan di akhir unit. Mode "paket": beberapa soal lalu skor.
 * Mode "bebas": soal acak terus-menerus sampai pengguna berhenti.
 * Di kedua mode, soal yang belum dijawab boleh diganti (🎲).
 */
export default function Latihan({ jenis, jumlah = 5 }: Props) {
  const ada = (Array.isArray(jenis) ? jenis : [jenis]).filter((j) => PEMBANGKIT[j]);
  const [mode, setMode] = useState<Mode>('paket');
  const [soal, setSoal] = useState<Soal[] | null>(null);
  const [ke, setKe] = useState(0);
  const [skor, setSkor] = useState(0);
  const [runtun, setRuntun] = useState(0);
  const [terbaik, setTerbaik] = useState(0);
  const [dijawab, setDijawab] = useState(false);
  const [putaran, setPutaran] = useState(0);
  const [ganti, setGanti] = useState(0);
  const atas = useRef<HTMLDivElement>(null);

  // Soal dibuat di browser saja agar acak setiap kali dibuka.
  useEffect(() => { if (ada.length) setSoal(buatSoal(ada, jumlah)); else setSoal([]); }, []);

  if (soal === null) return <div className="kartu">Menyiapkan soal…</div>;
  if (!ada.length) return <div className="kartu salah">Pembangkit soal "{String(jenis)}" belum ada.</div>;

  const fokusAtas = () => requestAnimationFrame(() => atas.current?.scrollIntoView({ block: 'nearest' }));

  function mulai(m: Mode) {
    setMode(m);
    setSoal(m === 'paket' ? buatSoal(ada, jumlah) : [satuSoal(ada)]);
    setKe(0); setSkor(0); setRuntun(0); setDijawab(false);
    setPutaran((p) => p + 1);
    fokusAtas();
  }

  function gantiSoal() {
    setSoal((s) => s && s.map((x, i) => (i === ke ? satuSoal(ada) : x)));
    setGanti((g) => g + 1);
  }

  function catat(benar: boolean) {
    setDijawab(true);
    if (benar) {
      setSkor((n) => n + 1);
      setRuntun((r) => { const b = r + 1; setTerbaik((t) => Math.max(t, b)); return b; });
    } else setRuntun(0);
  }

  function berikut() {
    setDijawab(false);
    if (mode === 'bebas') setSoal((s) => [...(s ?? []), satuSoal(ada)]);
    setKe((n) => n + 1);
  }

  const selesaiPaket = mode === 'paket' && ke >= soal.length;
  const selesaiBebas = mode === 'bebas' && ke < 0;

  if (selesaiPaket || selesaiBebas) {
    const total = mode === 'paket' ? soal.length : soal.length - (dijawab ? 0 : 1);
    const sempurna = total > 0 && skor === total;
    return (
      <div className="kartu selotip lat-akhir" ref={atas}>
        <p className={`stempel muncul ${sempurna ? 'hijau' : ''}`}>{sempurna ? 'Sempurna!' : `${skor} / ${total}`}</p>
        <p>
          {mode === 'bebas'
            ? `Kamu menjawab ${total} soal${terbaik > 1 ? `, runtunan terbaik ${terbaik} benar berturut-turut` : ''}. Keren, terus semangat!`
            : sempurna ? 'Semua benar. Kamu siap menandai unit ini sebagai paham.' : 'Coba sekali lagi dengan soal baru, pasti makin lancar.'}
        </p>
        <p className="pudar">Mau latihan lagi?</p>
        <div className="lat-pilih">
          <button className="btn utama" onClick={() => mulai('paket')}>🔁 {jumlah} soal baru</button>
          <button className="btn" onClick={() => mulai('bebas')}>♾️ Terus latihan (tanpa batas)</button>
        </div>
        <style>{CSS}</style>
      </div>
    );
  }

  const kini = soal[ke];
  const lanjutLabel = mode === 'bebas' ? 'Soal berikutnya →' : ke + 1 < soal.length ? 'Soal berikutnya →' : 'Lihat hasil';

  return (
    <div ref={atas}>
      <KartuSoal
        soal={kini}
        kunci={`${putaran}-${ke}-${ganti}`}
        dijawab={catat}
        lanjut={{ label: lanjutLabel, aksi: berikut }}
        atas={
          <>
            {mode === 'paket' ? (
              <>
                <span className="pudar">Soal {ke + 1} dari {soal.length}</span>
                <span className="lat-titik" aria-hidden>
                  {soal.map((_, i) => <i key={i} data-k={i < ke ? 'lewat' : i === ke ? 'kini' : ''} />)}
                </span>
              </>
            ) : (
              <>
                <span className="pudar">♾️ Soal ke-{ke + 1} · benar {skor}</span>
                {runtun >= 2 && <span className="lat-runtun">🔥 {runtun} berturut-turut</span>}
                <button className="btn kecil lat-berhenti" type="button" onClick={() => setKe(-1)}>Selesai</button>
              </>
            )}
            {!dijawab && (
              <button className="btn kecil lat-ganti" type="button" onClick={gantiSoal} title="Ganti dengan soal acak lain">
                🎲 Ganti soal
              </button>
            )}
            <style>{CSS}</style>
          </>
        }
      />
    </div>
  );
}

const CSS = `
.lat-titik{display:flex;gap:6px;margin-left:auto;order:9}
.lat-titik i{width:12px;height:12px;border-radius:50%;border:2px solid var(--tinta)}
.lat-titik i[data-k=lewat]{background:var(--tinta)}
.lat-titik i[data-k=kini]{background:var(--stabilo)}
.lat-ganti{order:10}
.lat-berhenti{margin-left:auto;order:9}
.lat-runtun{font-weight:700;color:var(--pulpen)}
.lat-akhir{text-align:center;margin:32px 0}
.lat-pilih{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
`;
