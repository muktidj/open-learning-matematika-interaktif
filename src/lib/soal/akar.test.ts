import { describe, expect, it } from 'vitest';
import { bacaBilangan } from '../matematika.ts';
import { bacaAkar } from '../faktor-akar.ts';
import { soal, tulisAkar } from './akar.ts';
import type { Soal } from './jenis.ts';

const ULANG = 200;
const angka = (t: string) => (t.match(/\d+(,\d+)?/g) ?? []).map((x) => bacaBilangan(x)!);
const ketik = (s: Soal) => (s.pilihan ? s.jawab : s.jawab.replace(/ m²$/, ''));

describe('pembangkit soal bab akar', () => {
  const kunci = ['kuadrat', 'kuadrat-luas', 'kuadrat-cek', 'akar-kuadrat', 'akar-jumlah', 'akar-desimal', 'taksir-antara', 'taksir-dekat', 'taksir-pilih', 'taksir-desimal', 'bentuk-akar', 'bentuk-akar-luar'];

  it.each(kunci)('%s: jawaban benar diterima, pilihan valid, tanpa petunjuk salah', (k) => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal[k](Math.random);
      expect(s.cocok(ketik(s)), `${s.tanya} → ${s.jawab}`).toBe(true);
      expect(s.petunjuk?.(ketik(s)) ?? null).toBeNull();
      if (s.pilihan) {
        expect(s.pilihan).toContain(s.jawab);
        expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
        expect(s.pilihan.length).toBeGreaterThanOrEqual(3);
        expect(s.pilihan.filter((p) => s.cocok(p))).toEqual([s.jawab]);
      }
    }
  });

  it('kuadrat dan akar saling membalik', () => {
    for (let i = 0; i < ULANG; i++) {
      const q = soal.kuadrat(Math.random);
      const [n] = angka(q.tanya);
      expect(Number(q.jawab)).toBe(n * n);
      expect(q.cocok(String(2 * n))).toBe(false);
      const a = soal['akar-kuadrat'](Math.random);
      const [m] = angka(a.tanya);
      expect(Number(a.jawab) ** 2).toBe(m);
      const d = soal['akar-desimal'](Math.random);
      const [x] = angka(d.tanya);
      const r = bacaBilangan(d.jawab)!;
      expect(Math.abs(r * r - x)).toBeLessThan(1e-9);
      expect(r).toBeGreaterThan(x);
    }
  });

  it('akar-jumlah: √(a²+b²) bukan a + b', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['akar-jumlah'](Math.random);
      const [p, q] = angka(s.tanya);
      expect(Number(s.jawab) ** 2).toBe(p + q);
      expect(s.cocok(String(Math.sqrt(p) + Math.sqrt(q)))).toBe(false);
      expect(s.petunjuk?.(String(Math.sqrt(p) + Math.sqrt(q)))).toBeTruthy();
    }
  });

  it('menaksir: dekat dengan √n', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['taksir-dekat'](Math.random);
      const [n] = angka(s.tanya);
      const k = Number(s.jawab);
      expect(Math.abs(k - Math.sqrt(n))).toBeLessThan(0.5);
      const p = soal['taksir-pilih'](Math.random);
      const [m] = angka(p.tanya);
      for (const o of p.pilihan!) expect(Math.abs(bacaBilangan(p.jawab)! - Math.sqrt(m))).toBeLessThanOrEqual(Math.abs(bacaBilangan(o)! - Math.sqrt(m)));
      const t = soal['taksir-desimal'](Math.random);
      const [z] = angka(t.tanya);
      expect(t.cocok(String(Math.floor(Math.sqrt(z)) - 1))).toBe(false);
    }
  });

  it('bentuk akar: k²·m = n dan m bebas kuadrat', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['bentuk-akar'](Math.random);
      const [n] = angka(s.tanya);
      const { luar, dalam } = bacaAkar(s.jawab)!;
      expect(luar * luar * dalam).toBe(n);
      for (let j = 2; j * j <= dalam; j++) expect(dalam % (j * j)).not.toBe(0);
      expect(s.cocok(`${luar}v${dalam}`)).toBe(true);
      expect(s.cocok(`${luar * luar}√${dalam}`)).toBe(false);
    }
    expect(soal['bentuk-akar'](() => 0.85).tanya).toBe('Sederhanakan √98.');
    expect(tulisAkar(1, 5)).toBe('√5');
    expect(tulisAkar(3, 1)).toBe('3');
  });
});
