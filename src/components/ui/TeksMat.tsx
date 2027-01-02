import { Fragment, type ReactNode } from 'react';

/** Pola pecahan campuran "2 1/4" atau pecahan "3/4" di dalam teks biasa. */
const POLA = /(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)/g;

function Tumpuk({ a, b }: { a: string; b: string }) {
  return (
    <span className="pec">
      <span aria-hidden="true">
        <span className="pec-a">{a}</span>
        <span className="pec-b">{b}</span>
      </span>
      <span className="sr-only">{`${a}/${b}`}</span>
    </span>
  );
}

/**
 * Menampilkan teks dengan pecahan bertumpuk seperti di buku: "1/2 + 1/3" → ½ + ⅓ (bertumpuk).
 * Teks biasa; tidak menafsirkan HTML.
 */
export default function TeksMat({ teks, as: Tag = 'span' }: { teks: string; as?: 'span' | 'p' | 'li' }) {
  const bagian: ReactNode[] = [];
  let akhir = 0;
  let k = 0;
  for (const m of teks.matchAll(POLA)) {
    if (m.index > akhir) bagian.push(<Fragment key={k++}>{teks.slice(akhir, m.index)}</Fragment>);
    if (m[1]) {
      bagian.push(
        <span key={k++} className="pec-campuran">
          <span className="pec-utuh">{m[1]}</span>
          <Tumpuk a={m[2]} b={m[3]} />
        </span>,
      );
    } else bagian.push(<Tumpuk key={k++} a={m[4]} b={m[5]} />);
    akhir = m.index + m[0].length;
  }
  if (akhir < teks.length) bagian.push(<Fragment key={k++}>{teks.slice(akhir)}</Fragment>);
  return <Tag>{bagian}</Tag>;
}
