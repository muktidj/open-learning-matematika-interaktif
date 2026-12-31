import { useEffect, useRef, useState } from 'react';
import { PEMBANGKIT } from '~/lib/soal/index.ts';
import type { Soal } from '~/lib/soal/jenis.ts';
import { rayakan } from './rayakan.ts';

interface Props {
  /** Kunci pembangkit di src/lib/soal/*.ts. Beberapa kunci akan dicampur. */
  jenis: string | string[];
  jumlah?: number;
}

const PUJIAN = ['Hebat!', 'Mantap!', 'Tepat sekali!', 'Keren!', 'Betul!'];
const SEMANGAT = 'Belum tepat. Tidak apa-apa, justru dari sini kita belajar.';

function buatSoal(jenis: string[], jumlah: number): Soal[] {
  const ada = jenis.filter((j) => PEMBANGKIT[j]);
  if (!ada.length) return [];
  const hasil: Soal[] = [];
  for (let i = 0; i < jumlah; i++) hasil.push(PEMBANGKIT[ada[i % ada.length]](Math.random));
  // Pastikan soal jebakan (bila ada) tidak selalu di akhir.
  return hasil.sort(() => Math.random() - 0.5);
}

export default function Latihan({ jenis, jumlah = 5 }: Props) {
  const daftarJenis = Array.isArray(jenis) ? jenis : [jenis];
  const [soal, setSoal] = useState<Soal[] | null>(null);
  const [ke, setKe] = useState(0);
  const [masukan, setMasukan] = useState('');
  const [hasil, setHasil] = useState<null | { benar: boolean; pesan: string }>(null);
  const [skor, setSkor] = useState(0);
  const kotak = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Soal dibuat di browser saja agar acak setiap kali dibuka.
  useEffect(() => setSoal(buatSoal(daftarJenis, jumlah)), []);

  if (soal === null) return <div className="kartu">Menyiapkan soal…</div>;
  if (!soal.length) return <div className="kartu salah">Pembangkit soal "{daftarJenis.join(', ')}" belum ada.</div>;

  const s = soal[ke];
  const selesai = ke >= soal.length;

  function periksa(jawaban: string) {
    if (hasil || !jawaban.trim()) return;
    const benar = s.cocok(jawaban);
    if (benar) {
      setSkor((n) => n + 1);
      rayakan(kotak.current);
    }
    setHasil({
      benar,
      pesan: benar ? PUJIAN[Math.floor(Math.random() * PUJIAN.length)] : (s.petunjuk?.(jawaban) ?? SEMANGAT),
    });
  }

  function lanjut() {
    setKe((n) => n + 1);
    setMasukan('');
    setHasil(null);
    setTimeout(() => input.current?.focus(), 0);
  }

  function ulang() {
    setSoal(buatSoal(daftarJenis, jumlah));
    setKe(0);
    setSkor(0);
    setMasukan('');
    setHasil(null);
  }

  if (selesai) {
    const sempurna = skor === soal.length;
    return (
      <div className="kartu selotip latihan" ref={kotak} style={{ textAlign: 'center' }}>
        <p className={`stempel muncul ${sempurna ? 'hijau' : ''}`}>{sempurna ? 'Sempurna!' : `${skor} / ${soal.length}`}</p>
        <p>{sempurna ? 'Semua benar. Kamu siap menandai unit ini sebagai paham.' : 'Coba sekali lagi dengan soal baru, pasti makin lancar.'}</p>
        <button className="btn utama" onClick={ulang}>Soal baru</button>
      </div>
    );
  }

  return (
    <div className="kartu selotip latihan" ref={kotak} aria-live="polite">
      <style>{CSS}</style>
      <div className="lat-atas">
        <span className="pudar">Soal {ke + 1} dari {soal.length}</span>
        {s.jebakan && <span className="chip" style={{ ['--warna' as string]: 'var(--stabilo)' }}>Awas, soal jebakan!</span>}
        <span className="lat-titik" aria-hidden>
          {soal.map((_, i) => <i key={i} data-k={i < ke ? 'lewat' : i === ke ? 'kini' : ''} />)}
        </span>
      </div>
      <p className="lat-tanya">{s.tanya}</p>

      {s.pilihan ? (
        <div className="lat-pilihan">
          {s.pilihan.map((p) => (
            <button
              key={p}
              className="btn"
              disabled={!!hasil}
              aria-pressed={hasil ? masukan === p : undefined}
              onClick={() => {
                setMasukan(p);
                periksa(p);
              }}
            >
              {p}
            </button>
          ))}
        </div>
      ) : (
        <form
          className="lat-isi"
          onSubmit={(e) => {
            e.preventDefault();
            hasil ? lanjut() : periksa(masukan);
          }}
        >
          <input
            ref={input}
            className="masukan"
            value={masukan}
            onChange={(e) => setMasukan(e.target.value)}
            readOnly={!!hasil}
            aria-label="Jawabanmu"
            autoComplete="off"
            inputMode="text"
          />
          {!hasil && <button className="btn utama" type="submit">Periksa</button>}
          {s.format && <small className="pudar">{s.format}</small>}
        </form>
      )}

      {hasil && (
        <div className="lat-hasil">
          <p className={hasil.benar ? 'benar' : 'salah'}>{hasil.pesan}</p>
          {!hasil.benar && <p>Jawaban yang benar: <mark>{s.jawab}</mark></p>}
          <p className="pudar">{s.penjelasan}</p>
          <button className="btn utama" onClick={lanjut} autoFocus>
            {ke + 1 < soal.length ? 'Soal berikutnya →' : 'Lihat hasil'}
          </button>
        </div>
      )}
    </div>
  );
}

const CSS = `
.latihan{margin:32px 0}
.lat-atas{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:15px}
.lat-titik{display:flex;gap:6px;margin-left:auto}
.lat-titik i{width:12px;height:12px;border-radius:50%;border:2px solid var(--tinta)}
.lat-titik i[data-k=lewat]{background:var(--tinta)}
.lat-titik i[data-k=kini]{background:var(--stabilo)}
.lat-tanya{font:700 24px/1.35 var(--tulisan);margin:12px 0 16px}
.lat-isi,.lat-pilihan{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.lat-hasil{margin-top:16px;padding-top:12px;border-top:2px dashed var(--kotak)}
.lat-hasil p{margin:4px 0 8px}
`;
