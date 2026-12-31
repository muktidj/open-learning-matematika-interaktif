import { useRef, useState } from 'react';
import type { Soal } from '~/lib/soal/jenis.ts';
import KotakJawab from './KotakJawab.tsx';
import TeksMat from './TeksMat.tsx';
import { rayakan } from './rayakan.ts';

const PUJIAN = ['Hebat!', 'Mantap!', 'Tepat sekali!', 'Keren!', 'Betul!'];
const SEMANGAT = 'Belum tepat. Tidak apa-apa, justru dari sini kita belajar.';

interface Props {
  soal: Soal;
  /** Ubah untuk mengosongkan jawaban (mis. nomor soal). */
  kunci: unknown;
  /** Dipanggil sekali saat soal dijawab. */
  dijawab?: (benar: boolean) => void;
  /** Tombol setelah menjawab. */
  lanjut?: { label: string; aksi: () => void };
  /** Bagian atas kartu (nomor soal, skor, dsb.). */
  atas?: React.ReactNode;
}

/** Satu soal: pertanyaan, kotak jawaban, periksa, umpan balik, dan langkah penyelesaian. */
export default function KartuSoal({ soal: s, kunci, dijawab, lanjut, atas }: Props) {
  const [masukan, setMasukan] = useState('');
  const [hasil, setHasil] = useState<null | { benar: boolean; pesan: string }>(null);
  const [kosong, setKosong] = useState(false);
  const [kunciLama, setKunciLama] = useState(kunci);
  const kotak = useRef<HTMLDivElement>(null);

  // Soal baru → kosongkan hasil.
  if (kunci !== kunciLama) {
    setKunciLama(kunci);
    setHasil(null);
    setMasukan('');
    setKosong(false);
  }

  function periksa(jawaban: string) {
    if (hasil) return;
    if (!jawaban.trim()) return setKosong(true);
    setKosong(false);
    const benar = s.cocok(jawaban);
    if (benar) rayakan(kotak.current);
    setHasil({ benar, pesan: benar ? PUJIAN[Math.floor(Math.random() * PUJIAN.length)] : (s.petunjuk?.(jawaban) ?? SEMANGAT) });
    dijawab?.(benar);
  }

  const jenis = s.masukan ?? 'teks';
  return (
    <div className="kartu selotip ks" ref={kotak} aria-live="polite">
      <style>{CSS}</style>
      {(atas || s.jebakan) && (
        <div className="ks-atas">
          {atas}
          {s.jebakan && <span className="chip" style={{ ['--warna' as string]: 'var(--stabilo)' }}>Awas, soal jebakan!</span>}
        </div>
      )}
      <TeksMat as="p" teks={s.tanya} />

      {s.pilihan ? (
        <div className="ks-isi">
          {s.pilihan.map((p) => (
            <button
              key={p}
              className="btn ks-pilih"
              disabled={!!hasil}
              aria-pressed={hasil ? masukan === p : undefined}
              onClick={() => {
                setMasukan(p);
                periksa(p);
              }}
            >
              <TeksMat teks={p} />
            </button>
          ))}
        </div>
      ) : (
        <div className="ks-isi">
          {jenis === 'teks' ? (
            <input
              key={String(kunci)}
              className="masukan"
              value={masukan}
              onChange={(e) => setMasukan(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), periksa(masukan))}
              readOnly={!!hasil}
              aria-label="Jawabanmu"
              autoComplete="off"
            />
          ) : (
            <KotakJawab jenis={jenis} ubah={setMasukan} penyebutTetap={s.penyebutTetap} terkunci={!!hasil} kirim={() => periksa(masukan)} kunciReset={kunci} />
          )}
          {!hasil && <button className="btn utama" onClick={() => periksa(masukan)}>Periksa</button>}
          {s.format && !hasil && <small className="pudar">{s.format}</small>}
          {kosong && !masukan && <small className="salah">Isi jawabannya dulu, ya.</small>}
        </div>
      )}

      {hasil && (
        <div className="ks-hasil">
          <p className={hasil.benar ? 'benar' : 'salah'}>
            <TeksMat teks={hasil.pesan} />
          </p>
          {!hasil.benar && (
            <p>
              Jawaban yang benar: <mark><TeksMat teks={s.jawab} /></mark>
            </p>
          )}
          {s.penjelasan && <TeksMat as="p" teks={s.penjelasan} />}
          {s.langkah && s.langkah.length > 0 && (
            <>
              <h4 className="ks-judul-langkah">Langkahnya</h4>
              <ol className="ks-langkah">
                {s.langkah.map((l, i) => <TeksMat key={i} as="li" teks={l} />)}
              </ol>
            </>
          )}
          {lanjut && (
            <button className="btn utama" onClick={lanjut.aksi} autoFocus>
              {lanjut.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const CSS = `
.ks{margin:24px 0}
.ks-atas{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:15px}
.ks > p:first-of-type{font:700 24px/1.5 var(--tulisan);margin:12px 0 16px}
.ks-isi{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.ks-pilih{min-width:64px;font-size:20px}
.ks-hasil{margin-top:16px;padding-top:12px;border-top:2px dashed var(--kotak)}
.ks-hasil p{margin:4px 0 8px}
.ks-judul-langkah{font:700 20px var(--tulisan);margin:12px 0 4px}
.ks-langkah{margin:0 0 16px;padding-left:1.6em}
.ks-langkah li{padding:6px 0;border-bottom:1.5px dashed var(--kotak)}
.ks-langkah li::marker{font:700 18px var(--tulisan);color:var(--pulpen)}
`;
