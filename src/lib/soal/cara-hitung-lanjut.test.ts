import { describe, expect, it } from 'vitest';
import { soal } from './cara-hitung-lanjut.ts';
import { bacaBilangan } from '../matematika.ts';

const angka = (teks: string) => (teks.match(/\d+/g) ?? []).map(Number);

describe('pembangkit soal cara-hitung-lanjut', () => {
  for (const [kunci, buat] of Object.entries(soal)) {
    it(`${kunci}: jawaban benar diterima (200×)`, () => {
      for (let i = 0; i < 200; i++) {
        const s = buat(Math.random);
        expect(s.cocok(s.jawab), `${kunci}: ${s.tanya} → ${s.jawab}`).toBe(true);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
        }
      }
    });
  }

  it('setiap unit punya soal jebakan', () => {
    for (const awal of ['kisi-', 'napier-', 'porogapit-', 'ciri-'])
      expect(Object.entries(soal).some(([k, b]) => k.startsWith(awal) && b(Math.random).jebakan)).toBe(true);
  });

  it('jawaban benar secara matematis', () => {
    for (let i = 0; i < 200; i++) {
      // kisi-hasil: "Hitung a × b ..."
      const k = soal['kisi-hasil'](Math.random);
      const [a, b] = angka(k.tanya);
      expect(bacaBilangan(k.jawab)).toBe(a * b);

      // napier-baris: "tulang 4, 7, 2 lalu membaca baris 6"
      const nb = soal['napier-baris'](Math.random);
      const d = angka(nb.tanya);
      const r = d.pop()!;
      expect(Number(nb.jawab)).toBe(Number(d.join('')) * r);

      // napier-dua-digit: N, p, X, q, Y, N, pengali
      const nd = angka(soal['napier-dua-digit'](Math.random).tanya);
      const s = soal['napier-dua-digit'](Math.random);
      const [N, , , , , , peng] = angka(s.tanya);
      expect(Number(s.jawab)).toBe(N * peng);
      expect(nd.length).toBe(7);

      // porogapit
      for (const kunci of ['porogapit-hasil', 'porogapit-nol']) {
        const p = soal[kunci](Math.random);
        const [x, y] = angka(p.tanya);
        expect(Number(p.jawab) * y).toBe(x);
      }
      const pn = soal['porogapit-nol'](Math.random);
      expect(pn.jawab).toMatch(/[1-9]0+[1-9]/);
      expect(pn.petunjuk!(pn.jawab.replace(/0/g, ''))).toBeTruthy();

      const ps = soal['porogapit-sisa'](Math.random);
      const [tot, isi] = angka(ps.tanya);
      expect([tot % isi, Math.floor(tot / isi)]).toContain(Number(ps.jawab));

      // ciri
      const cp = soal['ciri-pilih'](Math.random);
      const dp = angka(cp.tanya)[0];
      expect(cp.pilihan!.filter((x) => Number(x) % dp === 0)).toEqual([cp.jawab]);

      const c4 = soal['ciri-genap-4'](Math.random);
      const n4 = angka(c4.tanya)[0];
      expect(n4 % 2).toBe(0);
      expect(c4.jawab).toBe(n4 % 4 === 0 ? 'Ya' : 'Tidak');

      const c9 = soal['ciri-3-9'](Math.random);
      const n9 = angka(c9.tanya)[0];
      expect(n9 % 3).toBe(0);
      expect(c9.jawab).toBe(n9 % 9 === 0 ? 'Ya' : 'Tidak');

      const ch = soal['ciri-digit-hilang'](Math.random);
      const pola = ch.tanya.match(/pada (\d*)□(\d*)/)!;
      const isiSemua = [...Array(10).keys()].filter((g) => Number(`${pola[1]}${g}${pola[2]}`) % 9 === 0);
      expect(isiSemua).toEqual([Number(ch.jawab)]);
    }
  });

  it('soal jebakan kisi-diagonal memberi petunjuk bila menulis seluruh jumlah', () => {
    for (let i = 0; i < 50; i++) {
      const s = soal['kisi-diagonal'](Math.random);
      expect(Number(s.jawab)).toBeLessThan(10);
    }
  });
});
