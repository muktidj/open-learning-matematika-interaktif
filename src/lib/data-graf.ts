import { getCollection } from 'astro:content';
import { bangunGraf, type Graf } from './graf.ts';
import { BAB } from './skema.ts';

/** Semua unit, terurut per bab lalu urutan. Hanya dipakai saat build (halaman .astro). */
export async function semuaUnit() {
  const daftar = await getCollection('unit');
  return daftar.sort(
    (x, y) => BAB.indexOf(x.data.bab) - BAB.indexOf(y.data.bab) || x.data.urutan - y.data.urutan || x.data.judul.localeCompare(y.data.judul),
  );
}

export async function ambilGraf(): Promise<Graf> {
  return bangunGraf((await semuaUnit()).map((u) => u.data));
}
