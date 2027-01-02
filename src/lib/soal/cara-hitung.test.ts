import { describe, expect, it } from 'vitest';
import { soal } from './cara-hitung.ts';

const angka = (t: string) => (t.match(/\d+/g) ?? []).map(Number);

describe('pembangkit soal bab cara-hitung', () => {
  for (const [kunci, buat] of Object.entries(soal)) {
    it(`${kunci}: jawaban yang benar selalu diterima (200×)`, () => {
      for (let i = 0; i < 200; i++) {
        const s = buat(Math.random);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
          expect(s.pilihan.filter((p) => s.cocok(p))).toEqual([s.jawab]);
        } else {
          expect(s.cocok(s.jawab)).toBe(true);
          expect(s.cocok(String(Number(s.jawab) + 1))).toBe(false);
        }
      }
    });
  }

  it('hasil perkalian dihitung benar dari soalnya', () => {
    const kali = ['perkalian-luas', 'trik-dekat-sepuluh-100', 'trik-dekat-sepuluh-10', 'trik-dekat-sepuluh-tempel', 'trik-cepat-5', 'trik-cepat-9', 'trik-cepat-11', 'trik-cepat-11-simpan'];
    for (const k of kali) {
      for (let i = 0; i < 200; i++) {
        const s = soal[k](Math.random);
        const [a, b] = angka(s.tanya.replace(/basis 10|dekat 100|kali 10/g, ''));
        expect(s.cocok(String(a * b)), `${k}: ${s.tanya}`).toBe(true);
      }
    }
    for (let i = 0; i < 200; i++) {
      const m = soal['perkalian-mesir'](Math.random);
      const [a, b] = angka(m.tanya);
      expect(m.cocok(String(a * b))).toBe(true);

      const kt = soal['perkalian-luas-kotak'](Math.random);
      const [, , x, y] = angka(kt.tanya);
      expect(kt.cocok(String(x * y))).toBe(true);

      const p = soal['pembagian-mesir'](Math.random);
      const [n, d] = angka(p.tanya);
      expect(p.cocok(String(n / d))).toBe(true);
      expect(p.petunjuk!(String(n))).not.toBeNull();

      const ps = soal['pembagian-mesir-sisa'](Math.random);
      const [n2, d2] = angka(ps.tanya);
      expect(ps.cocok(String(n2 % d2))).toBe(true);

      const pc = soal['perkalian-mesir-pecah'](Math.random);
      const [a3] = angka(pc.tanya);
      const jumlah = angka(pc.jawab).reduce((s, v) => s + v, 0);
      expect(jumlah).toBe(a3);
      const bagian = angka(pc.jawab);
      expect(new Set(bagian).size).toBe(bagian.length);
      expect(bagian.every((v) => (v & (v - 1)) === 0)).toBe(true);
    }
  });

  it('jebakan: petunjuk muncul untuk jawaban miskonsepsi', () => {
    for (let i = 0; i < 100; i++) {
      const t = soal['trik-dekat-sepuluh-tempel'](Math.random);
      const [a, b] = angka(t.tanya);
      const kiri = a - (100 - b);
      const kanan = (100 - a) * (100 - b);
      expect(t.petunjuk!(`${kiri}${kanan}`)).not.toBeNull();

      const s = soal['trik-cepat-11-simpan'](Math.random);
      const [n] = angka(s.tanya);
      const d1 = Math.floor(n / 10), d2 = n % 10;
      expect(s.petunjuk!(`${d1}${d1 + d2}${d2}`)).not.toBeNull();
    }
  });
});
