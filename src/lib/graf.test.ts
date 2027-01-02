import { describe, expect, it } from 'vitest';
import { bangunGraf, lapisanKeDepan, periksaGraf, rekomendasi, statusBelajar } from './graf.ts';
import { skemaUnit, type Unit } from './skema.ts';

const u = (id: string, fase: Unit['fase'], prasyarat: string[] = [], penerapan: string[] = [], lain: Partial<Unit> = {}): Unit =>
  skemaUnit.parse({ id, judul: id, ringkas: id, fase, topik: 'bilangan', bab: 'faktor', prasyarat, penerapan, kegunaan: ['Satu', 'Dua'], ...lain });

describe('graf', () => {
  const units = [u('a', 'A'), u('b', 'B', ['a']), u('c', 'C', ['b'], ['d']), u('d', 'D')];
  it('lulus bila valid', () => expect(periksaGraf(units)).toEqual([]));
  it('mendeteksi rujukan hilang, siklus, dan fase', () => {
    const e = periksaGraf([u('a', 'A', ['c']), u('b', 'B', ['a']), u('c', 'A', ['b', 'x'])]);
    expect(e.some((m) => m.includes('"x" tidak ada'))).toBe(true);
    expect(e.some((m) => m.includes('siklus'))).toBe(true);
    expect(e.some((m) => m.includes('lebih rendah'))).toBe(true);
  });
  it('lapisan ke depan', () => expect(lapisanKeDepan(bangunGraf(units), 'a', 3)).toEqual([['b'], ['c'], ['d']]));
  it('status belajar', () => {
    const g = bangunGraf(units);
    const b = g.simpul.find((s) => s.id === 'b')!;
    expect(statusBelajar(b, new Set())).toBe('terkunci');
    expect(statusBelajar(b, new Set(['a']))).toBe('siap');
    expect(statusBelajar(b, new Set(['a', 'b']))).toBe('selesai');
  });
});

describe('kegunaan', () => {
  it('wajib 2–4 butir kecuali unit segera', () => {
    expect(periksaGraf([u('a', 'A', [], [], { kegunaan: ['Satu'] })])[0]).toContain('kegunaan');
    expect(periksaGraf([u('a', 'A', [], [], { kegunaan: ['1', '2', '3', '4', '5'] })])[0]).toContain('kegunaan');
    expect(periksaGraf([u('a', 'A', [], [], { kegunaan: [], status: 'segera' })])).toEqual([]);
  });
});

describe('rekomendasi', () => {
  //   a → b → d        a, c di bab faktor; e di bab pecahan; s "segera"
  //   c ↗      a → s
  const g = bangunGraf([
    u('a', 'A', [], [], { urutan: 1 }),
    u('c', 'A', [], [], { urutan: 2 }),
    u('b', 'B', ['a'], [], { urutan: 3 }),
    u('d', 'C', ['b', 'c'], [], { urutan: 4 }),
    u('s', 'B', ['a'], [], { status: 'segera' }),
    u('e', 'A', [], [], { bab: 'pecahan' }),
  ]);
  const ids = (r: ReturnType<typeof rekomendasi>) => r.map((x) => `${x.id}:${x.alasan}`);

  it('lanjutan langsung lebih dulu, lalu bab yang sama, lalu yang siap', () => {
    expect(ids(rekomendasi(g, 'a', new Set()))).toEqual(['b:lanjutan', 'c:satu-bab', 'e:siap']);
  });
  it('lanjutan yang masih kurang prasyarat tetap muncul dengan daftar kekurangannya', () => {
    const r = rekomendasi(g, 'b', new Set(['a']));
    expect(r[0]).toEqual({ id: 'd', alasan: 'lanjutan', kurang: ['c'] });
  });
  it('tidak menyarankan unit segera, yang sudah selesai, atau unit itu sendiri', () => {
    const r = ids(rekomendasi(g, 'a', new Set(['c', 'e'])));
    expect(r).toEqual(['b:lanjutan']);
  });
  it('unit dasar (leluhur) lebih dulu daripada unit siap lain', () => {
    // d butuh b dan c; b butuh a. Pengguna baru di d: a dan c adalah dasar, e tidak.
    expect(ids(rekomendasi(g, 'd', new Set()))).toEqual(['a:dasar', 'c:dasar', 'e:siap']);
  });
  it('menghormati jumlah', () => expect(rekomendasi(g, 'a', new Set(), 1)).toHaveLength(1));
});
