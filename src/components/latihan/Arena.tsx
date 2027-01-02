import { useEffect, useState } from 'react';
import { ARENA } from '~/lib/arena/index.ts';
import type { BagianIsian, ModeArena } from '~/lib/arena/jenis.ts';
import type { Soal } from '~/lib/soal/jenis.ts';
import { ambilArena, catatArena, type RekorArena } from '~/lib/progres.ts';
import KartuSoal from '../ui/KartuSoal.tsx';
import TeksMat from '../ui/TeksMat.tsx';

/** Arena latihan sepuasnya untuk satu bab (lihat docs/SPEC.md F9). */
export default function Arena({ bab }: { bab: string }) {
  const arena = ARENA[bab];
  const [modeId, setModeId] = useState(arena.mode[0].id);
  const [sumber, setSumber] = useState<'acak' | 'isi'>('acak');
  const [isian, setIsian] = useState<Record<string, string>>(arena.mode[0].isian?.awal ?? {});
  const [galat, setGalat] = useState('');
  const [soal, setSoal] = useState<Soal | null>(null);
  const [nomor, setNomor] = useState(0);
  const [sesi, setSesi] = useState({ benar: 0, total: 0, runtunan: 0 });
  const [rekor, setRekor] = useState<Record<string, RekorArena>>({});
  const mode = arena.mode.find((m) => m.id === modeId) ?? arena.mode[0];
  const kunciRekor = `${bab}/${mode.id}`;

  const soalAcak = (m: ModeArena) => {
    setSoal(m.acak(Math.random));
    setNomor((n) => n + 1);
  };

  // Di browser: baca mode dari URL (?mode=tambah), rekor, lalu buat soal pertama.
  useEffect(() => {
    const dariUrl = new URLSearchParams(location.search).get('mode');
    const m = arena.mode.find((x) => x.id === dariUrl) ?? arena.mode[0];
    setModeId(m.id);
    setIsian(m.isian?.awal ?? {});
    setRekor(ambilArena());
    soalAcak(m);
  }, []);

  function pilihMode(m: ModeArena) {
    if (m.id === modeId) return;
    setModeId(m.id);
    setIsian(m.isian?.awal ?? {});
    setGalat('');
    setSesi((s) => ({ ...s, runtunan: 0 }));
    const url = new URL(location.href);
    url.searchParams.set('mode', m.id);
    history.replaceState(null, '', url);
    if (sumber === 'acak') soalAcak(m);
    else setSoal(null);
  }

  function pakaiIsian() {
    const hasil = mode.isian!.buat(isian);
    if (typeof hasil === 'string') return setGalat(hasil);
    setGalat('');
    setSoal(hasil);
    setNomor((n) => n + 1);
  }

  function dijawab(benar: boolean) {
    const runtunan = benar ? sesi.runtunan + 1 : 0;
    setSesi((s) => ({ benar: s.benar + (benar ? 1 : 0), total: s.total + 1, runtunan }));
    const r = catatArena(kunciRekor, benar, runtunan);
    setRekor((x) => ({ ...x, [kunciRekor]: r }));
  }

  const rk = rekor[kunciRekor];
  return (
    <div className="ar" style={{ ['--warna-arena' as string]: arena.warna }}>
      <style>{CSS}</style>
      <div className="ar-mode" role="group" aria-label="Jenis soal">
        {arena.mode.map((m) => (
          <button key={m.id} className="btn kecil" aria-pressed={m.id === modeId} onClick={() => pilihMode(m)}>
            {m.nama}
            {rekor[`${bab}/${m.id}`]?.rekor >= 3 && <span className="ar-api" title="Rekor runtunan benar"> 🔥{rekor[`${bab}/${m.id}`].rekor}</span>}
          </button>
        ))}
      </div>

      <div className="ar-jelas">
        {mode.penjelasan.map((p, i) => <TeksMat key={i} as="p" teks={p} />)}
      </div>

      {mode.trik && mode.trik.length > 0 && (
        <details className="ar-trik">
          <summary>💡 Tips &amp; trik ({mode.trik.length})</summary>
          <ul>{mode.trik.map((t, i) => <TeksMat key={i} as="li" teks={t} />)}</ul>
        </details>
      )}

      {mode.isian && (
        <div className="ar-sumber" role="group" aria-label="Asal soal">
          <button className="btn kecil" aria-pressed={sumber === 'acak'} onClick={() => { setSumber('acak'); setGalat(''); soalAcak(mode); }}>🎲 Soal acak</button>
          <button className="btn kecil" aria-pressed={sumber === 'isi'} onClick={() => { setSumber('isi'); setSoal(null); }}>✏️ Isi soal sendiri</button>
        </div>
      )}

      {sumber === 'isi' && mode.isian && (
        <div className="ar-isian">
          <div className="ar-isian-baris">
            {mode.isian.bagian.map((b, i) => <Bagian key={i} b={b} nilai={isian} ubah={(id, v) => { setIsian((x) => ({ ...x, [id]: v })); setGalat(''); }} />)}
            <button className="btn utama" onClick={pakaiIsian}>Pakai soal ini</button>
          </div>
          {galat && <p className="salah" aria-live="polite">{galat}</p>}
        </div>
      )}

      <div className="ar-skor" aria-live="polite">
        <span>Benar <strong>{sesi.benar}</strong> dari {sesi.total}</span>
        <span className={sesi.runtunan >= 3 ? 'ar-panas' : ''}>Runtunan 🔥 <strong>{sesi.runtunan}</strong></span>
        {rk && <span className="pudar">Rekor mode ini: {rk.rekor} · total {rk.benar}/{rk.total}</span>}
      </div>
      {sesi.runtunan > 0 && sesi.runtunan % 5 === 0 && <p className="stempel hijau muncul ar-stempel" key={sesi.runtunan}>{sesi.runtunan} beruntun!</p>}

      {soal ? (
        <KartuSoal
          soal={soal}
          kunci={nomor}
          dijawab={dijawab}
          lanjut={sumber === 'acak' ? { label: 'Soal acak baru →', aksi: () => soalAcak(mode) } : { label: 'Tulis soal lain', aksi: () => setSoal(null) }}
        />
      ) : (
        sumber === 'isi' && <p className="pudar">Tulis soalnya di atas, lalu pilih <strong>Pakai soal ini</strong>.</p>
      )}
    </div>
  );
}

function Bagian({ b, nilai, ubah }: { b: BagianIsian; nilai: Record<string, string>; ubah: (id: string, v: string) => void }) {
  const kotak = (id: string, label: string) => (
    <input className="ar-kotak" inputMode="numeric" value={nilai[id] ?? ''} aria-label={label} onChange={(e) => ubah(id, e.target.value.replace(/[^0-9]/g, '').slice(0, 5))} />
  );
  if (b.jenis === 'teks') return <span className="ar-teks">{b.teks}</span>;
  if (b.jenis === 'angka') return <label className="ar-angka">{kotak(b.id, b.label)}<small>{b.label}</small></label>;
  if (b.jenis === 'tanda')
    return (
      <select className="ar-tanda" value={nilai[b.id]} aria-label="Tanda hitung" onChange={(e) => ubah(b.id, e.target.value)}>
        {b.pilihan.map((p) => <option key={p}>{p}</option>)}
      </select>
    );
  return (
    <span className="ar-pec">
      {b.utuh && <label className="ar-angka">{kotak(b.utuh, 'Angka utuh')}<small>utuh</small></label>}
      <span className="ar-tumpuk">
        {kotak(b.atas, 'Pembilang')}
        <span className="ar-garis" aria-hidden />
        {kotak(b.bawah, 'Penyebut')}
      </span>
    </span>
  );
}

const CSS = `
.ar-mode,.ar-sumber{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}
.ar-api{font-size:13px}
.ar-jelas{margin:0 0 20px;padding:12px 0 12px 16px;border-left:5px solid var(--warna-arena)}
.ar-trik{margin:-8px 0 20px;padding:10px 14px;border:2px dashed var(--warna-arena);border-radius:var(--r)}
.ar-trik summary{cursor:pointer;font-weight:700}
.ar-trik ul{margin:8px 0 0;padding-left:20px}
.ar-trik li{margin:0 0 6px}
.ar-jelas p{margin:0 0 6px}
.ar-isian{margin:0 0 16px;padding:16px 0;border-top:2px dashed var(--tinta);border-bottom:2px dashed var(--tinta)}
.ar-isian-baris{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
.ar-kotak{width:68px;height:44px;text-align:center;font:700 22px var(--tulisan);color:var(--tinta);background:var(--kertas);border:2px solid var(--tinta);border-radius:8px}
.ar-pec{display:inline-flex;align-items:center;gap:8px}
.ar-tumpuk{display:inline-flex;flex-direction:column;align-items:center;gap:4px}
.ar-garis{width:100%;border-top:3px solid var(--tinta)}
.ar-angka{display:inline-flex;flex-direction:column;align-items:center;gap:2px}
.ar-angka small{font-size:13px;color:var(--pudar)}
.ar-teks{font:700 24px var(--tulisan)}
.ar-tanda{height:44px;font:700 22px var(--tulisan);border:2px solid var(--tinta);border-radius:8px;background:var(--kertas);color:var(--tinta);padding:0 8px}
.ar-skor{display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center;font:700 20px var(--tulisan)}
.ar-skor strong{color:var(--pulpen)}
.ar-panas{animation:ar-denyut 1s ease-in-out infinite}
@keyframes ar-denyut{50%{transform:scale(1.08)}}
.ar-stempel{margin:8px 0}
`;
