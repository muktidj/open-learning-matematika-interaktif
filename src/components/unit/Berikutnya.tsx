import { useEffect, useState } from 'react';
import { statusBelajar, type Simpul } from '~/lib/graf.ts';
import { daftarSelesai, dengarProgres } from '~/lib/progres.ts';

interface Props {
  /** Unit yang langsung bergantung pada unit ini. */
  tetangga: Simpul[];
}

/** Menampilkan unit sesudah ini, dengan status siap/terkunci yang dihitung dari progres. */
export default function Berikutnya({ tetangga }: Props) {
  const [selesai, setSelesai] = useState<Set<string>>(new Set());
  useEffect(() => {
    const s = () => setSelesai(daftarSelesai());
    s();
    return dengarProgres(s);
  }, []);
  if (!tetangga.length) return null;
  const label = { siap: 'Siap dipelajari', selesai: 'Sudah paham', terkunci: 'Masih ada prasyarat lain', segera: 'Segera hadir' };
  return (
    <ul className="bk">
      {tetangga.map((t) => {
        const st = statusBelajar(t, selesai);
        return (
          <li key={t.id} data-status={st} style={{ ['--warna' as string]: `var(--bab-${t.bab})` }}>
            {st === 'segera' ? <strong>{t.judul}</strong> : <a href={`/unit/${t.id}/`}><strong>{t.judul}</strong></a>}
            <small>{label[st]}</small>
          </li>
        );
      })}
      <style>{`
.bk{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
.bk li{border:2px solid var(--tinta);border-left:10px solid var(--warna);border-radius:10px;padding:10px 14px;background:var(--sel);display:flex;flex-direction:column}
.bk li[data-status=siap]{box-shadow:3px 3px 0 var(--bayang)}
.bk li[data-status=terkunci],.bk li[data-status=segera]{opacity:.7;border-style:dashed}
.bk small{color:var(--pudar)}
.bk li[data-status=siap] small{color:var(--benar);font-weight:700}
`}</style>
    </ul>
  );
}
