/**
 * Memeriksa semua unit di src/content/unit: frontmatter valid, id = nama file,
 * semua rujukan ada, tidak ada siklus, fase tidak lebih rendah dari prasyarat.
 * Jalankan: npm run cek-graf
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import matter from 'gray-matter';
import { skemaUnit, type Unit } from '../src/lib/skema.ts';
import { periksaGraf, bangunGraf } from '../src/lib/graf.ts';

const AKAR = 'src/content/unit';

function cariMdx(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? cariMdx(p) : p.endsWith('.mdx') ? [p] : [];
  });
}

const salah: string[] = [];
const units: Unit[] = [];
for (const berkas of cariMdx(AKAR)) {
  const { data } = matter(readFileSync(berkas, 'utf8'));
  const r = skemaUnit.safeParse(data);
  if (!r.success) {
    salah.push(`${berkas}: ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    continue;
  }
  if (basename(berkas, '.mdx') !== r.data.id) salah.push(`${berkas}: id "${r.data.id}" tidak sama dengan nama file`);
  units.push(r.data);
}
salah.push(...periksaGraf(units));

const g = bangunGraf(units);
if (salah.length) {
  console.error(`✗ cek-graf menemukan ${salah.length} masalah:\n` + salah.map((s) => `  - ${s}`).join('\n'));
  process.exit(1);
}
console.log(`✓ cek-graf lulus: ${g.simpul.length} unit, ${g.sisi.length} hubungan.`);
