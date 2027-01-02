import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Cara, Soal } from '~/lib/soal/jenis.ts';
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
          {s.pahami && (
            <div className="ks-pahami">
              <h4 className="ks-judul-langkah">Pahami soalnya</h4>
              <p><strong>Diketahui:</strong></p>
              <ul>{s.pahami.diketahui.map((d, i) => <TeksMat key={i} as="li" teks={d} />)}</ul>
              <p><strong>Ditanya:</strong> <TeksMat teks={s.pahami.ditanya} /></p>
            </div>
          )}
          {s.cara.length > 0 && <DaftarCara cara={s.cara} kunci={kunci} />}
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

/** Tab Cara 1 / Cara 2 / Cara 3 (pola tablist WAI-ARIA: panah kiri/kanan, Home, End). */
function DaftarCara({ cara, kunci }: { cara: Cara[]; kunci: unknown }) {
  const id = useId();
  const [pilih, setPilih] = useState(0);
  const [kunciLama, setKunciLama] = useState(kunci);
  const tombol = useRef<(HTMLButtonElement | null)[]>([]);
  if (kunci !== kunciLama) { setKunciLama(kunci); setPilih(0); }
  const k = Math.min(pilih, cara.length - 1);

  function tekan(e: KeyboardEvent) {
    const n = cara.length;
    const ke = e.key === 'ArrowRight' ? (k + 1) % n : e.key === 'ArrowLeft' ? (k - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (ke < 0) return;
    e.preventDefault();
    setPilih(ke);
    tombol.current[ke]?.focus();
  }

  return (
    <div className="ks-cara">
      <h4 className="ks-judul-langkah">{cara.length > 1 ? `Ada ${cara.length} cara menyelesaikannya` : 'Langkahnya'}</h4>
      {cara.length > 1 && (
        <div className="ks-tab" role="tablist" aria-label="Cara menyelesaikan" onKeyDown={tekan}>
          {cara.map((c, i) => (
            <button
              key={i} type="button" role="tab" id={`${id}-t${i}`} aria-controls={`${id}-p${i}`}
              aria-selected={i === k} tabIndex={i === k ? 0 : -1}
              ref={(el) => { tombol.current[i] = el; }} onClick={() => setPilih(i)}
            >
              <span className="ks-tab-no">Cara {i + 1}</span> <span className="ks-tab-judul">{c.judul}</span>
            </button>
          ))}
        </div>
      )}
      <div role={cara.length > 1 ? 'tabpanel' : undefined} id={`${id}-p${k}`} aria-labelledby={cara.length > 1 ? `${id}-t${k}` : undefined} className="ks-panel">
        {cara.length === 1 && <p className="ks-tab-judul">{cara[0].judul}</p>}
        <ol className="ks-langkah">
          {cara[k].langkah.map((l, i) => <TeksMat key={i} as="li" teks={l} />)}
        </ol>
      </div>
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
.ks-pahami{margin:12px 0;padding:10px 16px;border:2px dashed var(--tinta);border-radius:var(--r);background:var(--kertas)}
.ks-pahami ul{margin:0 0 6px;padding-left:1.4em}
.ks-pahami p{margin:6px 0}
.ks-tab{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}
.ks-tab button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 14px;border:2px solid var(--tinta);border-bottom-width:0;border-radius:10px 10px 0 0;background:var(--kotak);color:var(--tinta);font:inherit;cursor:pointer;text-align:left}
.ks-tab button[aria-selected=true]{background:var(--stabilo);color:#1f3c88}
.ks-tab button:focus-visible{outline:3px solid var(--pulpen);outline-offset:2px}
.ks-tab-no{font:700 17px var(--tulisan)}
.ks-tab-judul{font-size:14px;font-weight:700}
.ks-panel{border:2px solid var(--tinta);border-radius:0 10px 10px 10px;padding:8px 16px 4px;margin-bottom:16px;background:var(--sel)}
.ks-panel .ks-langkah{margin-bottom:8px}
.ks-cara > .ks-panel:first-child, .ks-cara h4 + .ks-panel{border-radius:10px}
`;
