import { useEffect, useMemo, useRef, useState } from 'react';
import { DAFTAR_BAB, INFO_BAB, NAMA_FASE } from '~/lib/bab.ts';
import { statusBelajar, type Graf, type StatusBelajar } from '~/lib/graf.ts';
import { ambilProgres, dengarProgres, eksporProgres, imporProgres, resetProgres } from '~/lib/progres.ts';

const KOLOM_W = 230;
const NODE_W = 184;
const NODE_H = 58;
const BARIS_H = 76;
const IKON: Record<StatusBelajar, string> = { selesai: '✓', siap: '★', terkunci: '🔒', segera: '⏳' };
const LABEL: Record<StatusBelajar, string> = { selesai: 'sudah paham', siap: 'siap dipelajari', terkunci: 'prasyarat belum lengkap', segera: 'segera hadir' };

export default function PetaSaya({ graf }: { graf: Graf }) {
  const simpul = useMemo(() => new Map(graf.simpul.map((s) => [s.id, s])), [graf]);
  const urutanBab = (id: string) => DAFTAR_BAB.findIndex((b) => b.id === simpul.get(id)!.bab);
  const [selesai, setSelesai] = useState<Set<string> | null>(null);
  const [fokus, setFokus] = useState<string | null>(null);
  const berkas = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const segarkan = () => setSelesai(new Set(Object.keys(ambilProgres().selesai)));
    segarkan();
    const p = ambilProgres();
    const sel = new Set(Object.keys(p.selesai));
    const pertamaSiap = graf.simpul.find((s) => statusBelajar(s, sel) === 'siap');
    const dariUrl = new URLSearchParams(location.search).get('unit');
    setFokus((dariUrl && simpul.has(dariUrl) ? dariUrl : null) ?? (p.terakhir && simpul.has(p.terakhir) ? p.terakhir : null) ?? pertamaSiap?.id ?? graf.simpul[0]?.id ?? null);
    return dengarProgres(segarkan);
  }, [graf, simpul]);

  const tata = useMemo(() => {
    if (!fokus) return null;
    const maju = new Map<string, string[]>();
    const mundur = new Map<string, string[]>();
    for (const e of graf.sisi) {
      maju.set(e.dari, [...(maju.get(e.dari) ?? []), e.ke]);
      mundur.set(e.ke, [...(mundur.get(e.ke) ?? []), e.dari]);
    }
    const posisi = new Map<string, number>([[fokus, 0]]);
    const telusur = (arah: Map<string, string[]>, tanda: number) => {
      let kini = [fokus];
      for (let d = 1; d <= 2; d++) {
        const berikut: string[] = [];
        for (const v of kini) for (const w of arah.get(v) ?? []) if (!posisi.has(w)) { posisi.set(w, tanda * d); berikut.push(w); }
        kini = berikut;
      }
    };
    telusur(mundur, -1);
    telusur(maju, 1);
    const kolom = new Map<number, string[]>();
    for (const [id, k] of posisi) kolom.set(k, [...(kolom.get(k) ?? []), id]);
    for (const daftar of kolom.values()) daftar.sort((a, b) => urutanBab(a) - urutanBab(b) || simpul.get(a)!.urutan - simpul.get(b)!.urutan);
    const tinggiMaks = Math.max(...[...kolom.values()].map((d) => d.length));
    const H = Math.max(3, tinggiMaks) * BARIS_H + 40;
    const xy = new Map<string, { x: number; y: number }>();
    for (const [k, daftar] of kolom) {
      const y0 = (H - daftar.length * BARIS_H) / 2 + (BARIS_H - NODE_H) / 2;
      daftar.forEach((id, i) => xy.set(id, { x: (k + 2) * KOLOM_W + (KOLOM_W - NODE_W) / 2, y: y0 + i * BARIS_H }));
    }
    const sisi = graf.sisi.filter((e) => xy.has(e.dari) && xy.has(e.ke) && posisi.get(e.ke)! > posisi.get(e.dari)!);
    return { xy, sisi, H, kolom };
  }, [fokus, graf, simpul]);

  if (!selesai || !fokus || !tata) return <div className="kartu">Membuka peta…</div>;

  const nyata = graf.simpul.filter((s) => s.status !== 'segera');
  const jumlahSelesai = nyata.filter((s) => selesai.has(s.id)).length;
  const siap = nyata.filter((s) => statusBelajar(s, selesai) === 'siap');
  const f = simpul.get(fokus)!;
  const stF = statusBelajar(f, selesai);

  return (
    <div className="ps">
      <style>{CSS}</style>
      <div className="ps-skor kartu selotip">
        <div>
          <p className="ps-angka"><strong>{jumlahSelesai}</strong> dari {nyata.length} konsep dikuasai</p>
          <div className="ps-bar" role="progressbar" aria-valuemin={0} aria-valuemax={nyata.length} aria-valuenow={jumlahSelesai} aria-label="Konsep dikuasai">
            <span style={{ width: `${(jumlahSelesai / Math.max(1, nyata.length)) * 100}%` }} />
          </div>
        </div>
        <div>
          <p className="ps-sub">★ Siap dipelajari ({siap.length})</p>
          <div className="ps-siap">
            {siap.slice(0, 12).map((s) => (
              <button key={s.id} className="chip" style={{ ['--warna' as string]: `var(--bab-${s.bab})`, cursor: 'pointer' }} aria-pressed={s.id === fokus} onClick={() => setFokus(s.id)}>
                {s.judul}
              </button>
            ))}
            {siap.length > 12 && <span className="pudar">+{siap.length - 12} lagi</span>}
          </div>
        </div>
      </div>

      <div className="ps-kepala-kolom" aria-hidden>
        <span>2 langkah sebelum</span><span>1 langkah sebelum</span><span>Fokusmu</span><span>Membuka</span><span>Lalu membuka</span>
      </div>
      <div className="ps-gulir">
        <svg viewBox={`0 0 ${KOLOM_W * 5} ${tata.H}`} className="ps-svg" role="group" aria-label={`Peta sekitar ${f.judul}`}>
          <defs>
            <marker id="panah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
            </marker>
          </defs>
          {tata.sisi.map((e) => {
            const a = tata.xy.get(e.dari)!;
            const b = tata.xy.get(e.ke)!;
            const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x - 4, y2 = b.y + NODE_H / 2;
            const lewat = selesai.has(e.dari) && selesai.has(e.ke);
            return (
              <path
                key={`${e.dari}>${e.ke}`}
                d={`M${x1} ${y1} C${x1 + 50} ${y1} ${x2 - 50} ${y2} ${x2} ${y2}`}
                className={`ps-sisi ${e.jenis} ${lewat ? 'lewat' : ''} ${e.dari === fokus || e.ke === fokus ? 'dekat' : ''}`}
                markerEnd="url(#panah)"
              />
            );
          })}
          {[...tata.xy].map(([id, p]) => {
            const s = simpul.get(id)!;
            const st = statusBelajar(s, selesai);
            return (
              <g
                key={id}
                className={`ps-node ${id === fokus ? 'fokus' : ''}`}
                data-status={st}
                style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
                tabIndex={0}
                role="button"
                aria-label={`${s.judul}, ${LABEL[st]}`}
                onClick={() => setFokus(id)}
                onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), setFokus(id))}
              >
                <rect width={NODE_W} height={NODE_H} rx="10" style={{ fill: `var(--bab-${s.bab})` }} />
                <foreignObject x="8" y="4" width={NODE_W - 40} height={NODE_H - 8}>
                  <div className="ps-teks">{s.judul}</div>
                </foreignObject>
                <circle cx={NODE_W - 18} cy={NODE_H / 2} r="13" className="ps-ikon-bg" />
                <text x={NODE_W - 18} y={NODE_H / 2 + 5} textAnchor="middle" className="ps-ikon">{IKON[st]}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="ps-fokus kartu" style={{ ['--warna' as string]: `var(--bab-${f.bab})` }} aria-live="polite">
        <span className="chip">{INFO_BAB[f.bab].nama}</span> <small className="pudar">{NAMA_FASE[f.fase]} · {LABEL[stF]}</small>
        <h2>{f.judul}</h2>
        <p>{f.ringkas}</p>
        {stF === 'terkunci' && (
          <p className="pudar">Belum lengkap: {f.prasyarat.filter((p) => !selesai.has(p)).map((p) => simpul.get(p)?.judul).join(', ')}. Kamu tetap boleh membukanya.</p>
        )}
        {stF !== 'segera' && <a className="btn utama" href={`/unit/${f.id}/`}>{stF === 'selesai' ? 'Buka lagi' : 'Mulai belajar'} →</a>}
      </div>

      <details className="ps-data">
        <summary>Simpan atau pindahkan progres</summary>
        <p className="pudar">Progres disimpan di browser ini saja. Unduh untuk dipindahkan ke perangkat lain.</p>
        <div className="ps-tombol">
          <button className="btn kecil" onClick={() => {
            const url = URL.createObjectURL(new Blob([eksporProgres()], { type: 'application/json' }));
            Object.assign(document.createElement('a'), { href: url, download: 'progres-peta-matematika.json' }).click();
            URL.revokeObjectURL(url);
          }}>Unduh progres</button>
          <button className="btn kecil" onClick={() => berkas.current?.click()}>Muat progres</button>
          <input ref={berkas} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try { imporProgres(await f.text()); } catch (err) { alert((err as Error).message); }
          }} />
          <button className="btn kecil" onClick={() => confirm('Hapus semua progres di browser ini?') && resetProgres()}>Mulai dari nol</button>
        </div>
      </details>
    </div>
  );
}

const CSS = `
.ps-skor{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:24px;align-items:center;margin:16px 0 28px}
@media(max-width:760px){.ps-skor{grid-template-columns:1fr}}
.ps-angka{font-family:var(--tulisan);font-size:22px;margin:0 0 8px}.ps-angka strong{font-size:44px;color:var(--pulpen)}
.ps-bar{height:16px;border:2px solid var(--tinta);border-radius:99px;overflow:hidden;background:var(--kertas)}
.ps-bar span{display:block;height:100%;background:repeating-linear-gradient(-45deg,var(--benar) 0 8px,color-mix(in srgb,var(--benar) 70%,white) 8px 16px);transition:width .6s}
.ps-sub{margin:0 0 8px;font-weight:700}
.ps-siap{display:flex;flex-wrap:wrap;gap:6px}
.ps-kepala-kolom{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;font-size:14px;color:var(--pudar);min-width:760px}
.ps-kepala-kolom span:nth-child(3){color:var(--pulpen);font-weight:700}
.ps-gulir{overflow-x:auto}
.ps-svg{display:block;width:100%;min-width:760px;height:auto;color:var(--pudar)}
.ps-sisi{fill:none;stroke:currentColor;stroke-width:2;opacity:.6;transition:d .5s}
.ps-sisi.mendukung{stroke-dasharray:7 5}
.ps-sisi.penerapan{stroke-dasharray:1 6;stroke-linecap:round;stroke-width:3}
.ps-sisi.dekat{opacity:1;stroke:var(--tinta)}
.ps-sisi.lewat{stroke:var(--benar);stroke-width:4;opacity:1}
.ps-node{cursor:pointer;transition:transform .5s cubic-bezier(.3,.8,.3,1)}
.ps-node rect{stroke:var(--tinta);stroke-width:2}
.ps-node[data-status=terkunci] rect,.ps-node[data-status=segera] rect{opacity:.55;stroke-dasharray:6 4}
.ps-node[data-status=selesai] rect{stroke:var(--benar);stroke-width:4}
.ps-node[data-status=siap] rect{stroke:var(--pulpen);stroke-width:3}
.ps-node.fokus rect{stroke:var(--pulpen);stroke-width:5;filter:drop-shadow(4px 4px 0 var(--bayang))}
.ps-node:hover rect,.ps-node:focus-visible rect{filter:drop-shadow(3px 3px 0 var(--bayang))}
.ps-node:focus{outline:none}
.ps-teks{height:100%;display:flex;align-items:center;font:700 14px/1.2 var(--huruf);color:#1f3c88}
:root[data-tema=gelap] .ps-teks{color:#0d1322}
@media(prefers-color-scheme:dark){:root:not([data-tema=terang]) .ps-teks{color:#0d1322}}
.ps-ikon-bg{fill:var(--kertas);stroke:var(--tinta);stroke-width:1.5}
.ps-ikon{font-size:14px;fill:var(--tinta);font-weight:700}
.ps-node[data-status=selesai] .ps-ikon{fill:var(--benar)}
.ps-node[data-status=siap] .ps-ikon{fill:var(--pulpen)}
.ps-fokus{margin-top:20px;border-left:12px solid var(--warna)}
.ps-fokus h2{margin:8px 0 4px}
.ps-data{margin-top:32px}
.ps-data summary{cursor:pointer;font-weight:700}
.ps-tombol{display:flex;flex-wrap:wrap;gap:10px}
`;
