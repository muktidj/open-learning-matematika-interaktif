import { useEffect, useRef, useState } from 'react';

export type JenisKotak = 'pecahan' | 'campuran' | 'angka';

interface Props {
  jenis: JenisKotak;
  /** Dipanggil setiap isi berubah, dengan teks "a/b", "w a/b", "w", atau "" bila belum lengkap. */
  ubah: (teks: string) => void;
  /** Penyebut yang sudah ditentukan (kotak penyebut terkunci). */
  penyebutTetap?: number;
  terkunci?: boolean;
  /** Dipanggil saat menekan Enter. */
  kirim?: () => void;
  /** Ubah nilai ini untuk mengosongkan kotak (mis. nomor soal). */
  kunciReset?: unknown;
  fokusAwal?: boolean;
}

/** Gabungkan isi kotak menjadi teks jawaban. Diekspor untuk dites. */
export function susunJawaban(jenis: JenisKotak, w: string, a: string, b: string): string {
  w = w.trim();
  a = a.trim();
  b = b.trim();
  if (jenis === 'angka') return a;
  if (jenis === 'pecahan') return a && b ? `${a}/${b}` : '';
  // campuran
  if (a && b) return w && w !== '0' ? `${w} ${a}/${b}` : `${a}/${b}`;
  if (!a && !b) return w;
  return '';
}

/** Kotak jawaban: angka, pecahan (pembilang di atas penyebut), atau campuran (utuh + pecahan). */
export default function KotakJawab({ jenis, ubah, penyebutTetap, terkunci, kirim, kunciReset, fokusAwal }: Props) {
  const [w, setW] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState(penyebutTetap ? String(penyebutTetap) : '');
  const pertama = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setW('');
    setA('');
    setB(penyebutTetap ? String(penyebutTetap) : '');
    ubah('');
    if (fokusAwal) setTimeout(() => pertama.current?.focus(), 0);
  }, [kunciReset, penyebutTetap]);

  const set = (nw: string, na: string, nb: string) => {
    setW(nw);
    setA(na);
    setB(nb);
    ubah(susunJawaban(jenis, nw, na, nb));
  };
  const enter = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      kirim?.();
    }
  };
  const kotak = (nilai: string, setNilai: (v: string) => void, label: string, ref?: React.Ref<HTMLInputElement>, kunci = false) => (
    <input
      ref={ref}
      className="kj-kotak"
      inputMode="numeric"
      pattern="[0-9]*"
      value={nilai}
      onChange={(e) => setNilai(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
      onKeyDown={enter}
      readOnly={terkunci || kunci}
      aria-label={label}
      autoComplete="off"
    />
  );

  return (
    <span className="kj">
      <style>{CSS}</style>
      {jenis === 'angka' ? (
        kotak(a, (v) => set(w, v, b), 'Jawabanmu', pertama)
      ) : (
        <>
          {jenis === 'campuran' && (
            <span className="kj-utuh">
              {kotak(w, (v) => set(v, a, b), 'Angka utuh (boleh kosong)', pertama)}
              <small>utuh</small>
            </span>
          )}
          <span className="kj-pec">
            {kotak(a, (v) => set(w, v, b), 'Pembilang', jenis === 'pecahan' ? pertama : undefined)}
            <span className="kj-garis" aria-hidden />
            {kotak(b, (v) => set(w, a, v), penyebutTetap ? `Penyebut, sudah ditentukan ${penyebutTetap}` : 'Penyebut', undefined, !!penyebutTetap)}
          </span>
        </>
      )}
    </span>
  );
}

const CSS = `
.kj{display:inline-flex;align-items:center;gap:10px}
.kj-pec{display:inline-flex;flex-direction:column;align-items:center;gap:6px}
.kj-garis{width:100%;border-top:3px solid var(--tinta)}
.kj-utuh{display:inline-flex;flex-direction:column;align-items:center;gap:2px}
.kj-utuh small{font-size:13px;color:var(--pudar)}
.kj-kotak{width:72px;height:48px;text-align:center;font:700 26px var(--tulisan);color:var(--tinta);background:var(--kertas);border:2px solid var(--tinta);border-radius:8px}
.kj-kotak[readonly]{border-style:dashed;color:var(--pudar)}
`;
