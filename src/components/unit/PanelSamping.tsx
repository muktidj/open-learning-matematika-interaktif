import { useEffect, useState } from 'react';
import { rekomendasi, statusBelajar, type Graf } from '~/lib/graf.ts';
import { daftarSelesai, dengarProgres } from '~/lib/progres.ts';

interface Props {
  graf: Graf;
  id: string;
  namaBab: string;
}

const ALASAN = { lanjutan: 'Lanjutan langsung', 'satu-bab': 'Masih satu bab', dasar: 'Dasar menuju unit ini', siap: 'Siap kamu pelajari' } as const;

/**
 * Isi sidebar unit yang bergantung pada progres belajar (localStorage):
 * rekomendasi berikutnya, prasyarat, dan daftar unit di bab ini.
 */
export default function PanelSamping({ graf, id, namaBab }: Props) {
  const [selesai, setSelesai] = useState<Set<string> | null>(null);
  useEffect(() => {
    const s = () => setSelesai(daftarSelesai());
    s();
    return dengarProgres(s);
  }, []);

  const simpul = new Map(graf.simpul.map((s) => [s.id, s]));
  const kini = simpul.get(id)!;
  const sudah = selesai ?? new Set<string>();
  const rek = rekomendasi(graf, id, sudah, 4);
  const prasyarat = kini.prasyarat.map((p) => simpul.get(p)).filter((s) => !!s);
  const bab = graf.simpul.filter((s) => s.bab === kini.bab).sort((a, b) => a.urutan - b.urutan);
  const jumlahSelesai = bab.filter((s) => sudah.has(s.id)).length;
  const nyata = bab.filter((s) => s.status !== 'segera').length;
  const judul = (i: string) => simpul.get(i)?.judul ?? i;

  return (
    <div className="ps">
      <section aria-labelledby="ps-rek">
        <h2 id="ps-rek">⭐ Rekomendasi berikutnya</h2>
        {rek.length ? (
          <ol className="ps-rek">
            {rek.map((r) => (
              <li key={r.id} style={{ ['--warna' as string]: `var(--bab-${simpul.get(r.id)!.bab})` }}>
                <a href={`/unit/${r.id}/`}>{judul(r.id)}</a>
                <small>
                  {r.kurang.length ? (
                    <>Pelajari dulu: {r.kurang.map((k, i) => <span key={k}>{i > 0 && ', '}<a href={`/unit/${k}/`}>{judul(k)}</a></span>)}</>
                  ) : (
                    <span className="ps-siap">{ALASAN[r.alasan]}</span>
                  )}
                </small>
              </li>
            ))}
          </ol>
        ) : (
          <p className="pudar">Semua unit yang tersedia sudah kamu kuasai. Hebat! 🎉</p>
        )}
      </section>

      {prasyarat.length > 0 && (
        <section aria-labelledby="ps-pra">
          <h2 id="ps-pra">↩️ Sebelum ini</h2>
          <ul className="ps-daftar">
            {prasyarat.map((p) => (
              <li key={p.id} data-selesai={sudah.has(p.id) || undefined}>
                <span aria-hidden>{sudah.has(p.id) ? '✓' : '○'}</span>
                <a href={`/unit/${p.id}/`}>{p.judul}</a>
                <span className="sr-only">{sudah.has(p.id) ? '(sudah paham)' : '(belum ditandai paham)'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="ps-bab">
        <h2 id="ps-bab">📚 Bab {namaBab}</h2>
        {selesai && <p className="pudar ps-kecil">{jumlahSelesai} dari {nyata} unit sudah kamu pahami</p>}
        <ol className="ps-daftar ps-bab">
          {bab.map((s) => {
            const st = statusBelajar(s, sudah);
            const ini = s.id === id;
            return (
              <li key={s.id} data-status={st} aria-current={ini ? 'page' : undefined}>
                <span aria-hidden>{ini ? '📍' : st === 'selesai' ? '✓' : st === 'segera' ? '🔒' : '○'}</span>
                {ini || st === 'segera' ? <span>{s.judul}</span> : <a href={`/unit/${s.id}/`}>{s.judul}</a>}
              </li>
            );
          })}
        </ol>
      </section>

      <style>{`
.ps{display:flex;flex-direction:column;gap:22px;font-size:15px}
.ps h2{font:700 19px var(--tulisan);margin:0 0 8px}
.ps a{text-decoration:none}
.ps a:hover{text-decoration:underline}
.ps-rek{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.ps-rek li{border:2px solid var(--tinta);border-left:8px solid var(--warna);border-radius:8px;padding:6px 10px;background:var(--sel);display:flex;flex-direction:column;gap:2px}
.ps-rek li > a{font-weight:700}
.ps-rek small{color:var(--pudar);font-size:13px}
.ps-siap{color:var(--benar);font-weight:700}
.ps-daftar{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.ps-daftar li{display:flex;gap:8px;align-items:baseline}
.ps-daftar li > span:first-child{width:1.2em;flex:none;text-align:center;color:var(--pudar)}
.ps-daftar li[data-selesai] > span:first-child,.ps-bab li[data-status=selesai] > span:first-child{color:var(--benar);font-weight:700}
.ps-bab li[aria-current]{font-weight:700;background:color-mix(in srgb,var(--stabilo) 45%,transparent);border-radius:6px;padding:2px 4px;margin:0 -4px}
.ps-bab li[data-status=segera]{opacity:.6}
.ps-kecil{margin:-4px 0 6px;font-size:13px}
`}</style>
    </div>
  );
}
