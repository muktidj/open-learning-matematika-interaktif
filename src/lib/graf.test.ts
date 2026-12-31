import { describe, expect, it } from 'vitest';
import { bangunGraf, lapisanKeDepan, periksaGraf, statusBelajar } from './graf.ts';
import { skemaUnit, type Unit } from './skema.ts';

const u = (id: string, fase: Unit['fase'], prasyarat: string[] = [], penerapan: string[] = []): Unit =>
  skemaUnit.parse({ id, judul: id, ringkas: id, fase, topik: 'bilangan', bab: 'faktor', prasyarat, penerapan });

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
