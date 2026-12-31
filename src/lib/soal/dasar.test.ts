import { describe, expect, it } from 'vitest';
import { soal } from './dasar.ts';

/** Ambil semua bilangan bulat di teks, mis. "3 + 3 + 3 = 3 × 3" → [3,3,3,3,3]. */
const angka = (t: string) => (t.match(/\d+/g) ?? []).map(Number);

describe('pembangkit soal bab dasar', () => {
  for (const [kunci, buat] of Object.entries(soal)) {
    it(`${kunci}: jawaban yang benar selalu diterima (200×)`, () => {
      for (let i = 0; i < 200; i++) {
        const s = buat(Math.random);
        expect(s.tanya.length).toBeGreaterThan(5);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
          expect(s.pilihan.filter((p) => s.cocok(p))).toEqual([s.jawab]);
        } else {
          const n = angka(s.jawab)[0];
          expect(s.cocok(String(n))).toBe(true);
          expect(s.cocok(String(n + 1))).toBe(false);
        }
      }
    });
  }

  it('jawaban dihitung benar', () => {
    for (let i = 0; i < 200; i++) {
      const u = soal['perkalian-dasar-ulang'](Math.random);
      const [k, b] = angka(u.tanya.split('=')[1]);
      expect(u.cocok(String(k * b))).toBe(true);

      const c = soal['perkalian-dasar-cerita'](Math.random);
      const [k2, n2] = angka(c.tanya);
      expect(c.cocok(String(k2 * n2))).toBe(true);

      const p = soal['pembagian-dasar-cerita'](Math.random);
      const [n3, k3] = angka(p.tanya);
      expect(p.cocok(String(n3 / k3))).toBe(true);

      const s = soal['pembagian-dasar-sisa'](Math.random);
      const [n4, k4] = angka(s.tanya);
      expect(s.cocok(String(n4 % k4))).toBe(true);
    }
  });

  it('soal jebakan punya petunjuk miskonsepsi', () => {
    for (let i = 0; i < 100; i++) {
      const s = soal['perkalian-dasar-nol-satu'](Math.random);
      expect(s.jebakan).toBe(true);
      const [x, y] = angka(s.tanya);
      const n = Math.max(x, y);
      expect(s.cocok(String(x * y))).toBe(true);
      expect(s.petunjuk!(String(n))).toSatisfy((p: string | null) => (x * y === 0 ? p !== null : true));

      const nol = soal['pembagian-dasar-nol'](Math.random);
      if (nol.tanya.endsWith('÷ 0 = ?')) expect(nol.petunjuk!('0')).not.toBeNull();
      const t = soal['pembagian-dasar-tukar'](Math.random);
      expect(t.petunjuk!('Ya, sama')).not.toBeNull();
    }
  });
});
