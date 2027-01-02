import { describe, expect, it } from 'vitest';
import { bacaNapier, buatKisi, buatPorogapit, digitDari, periksaCiri } from './kisi-napier.ts';

describe('perkalian kisi', () => {
  it('hasil kisi = a × b untuk semua pasangan sampel hingga 999', () => {
    for (let a = 1; a < 1000; a += 7) for (let b = 1; b < 1000; b += 11) expect(buatKisi(a, b).hasil).toBe(a * b);
    expect(buatKisi(999, 999).hasil).toBe(998001);
  });
  it('angka yang ditulis tiap diagonal adalah digit hasil', () => {
    const k = buatKisi(472, 36);
    const digit = k.diagonal.map((d) => d.ditulis).reverse().join('').replace(/^0+/, '');
    expect(digit).toBe(String(472 * 36));
    expect(k.sel).toHaveLength(6);
  });
});

describe('tulang Napier', () => {
  it('baca baris r = bilangan × r', () => {
    for (let n = 1; n < 10000; n += 13)
      for (let r = 1; r <= 9; r++) expect(bacaNapier(digitDari(n), r).hasil).toBe(n * r);
  });
  it('bacaan tempel berbeda untuk 472 × 6', () => {
    const b = bacaNapier([4, 7, 2], 6);
    expect(b.hasil).toBe(2832);
    expect(b.bacaanTempel).toBe(244212);
  });
});

describe('porogapit', () => {
  it('hasil dan sisa benar, digit hasil membentuk hasil bagi', () => {
    for (let a = 0; a < 5000; a += 3)
      for (const b of [1, 2, 3, 6, 7, 9, 12, 25, 48]) {
        const p = buatPorogapit(a, b);
        expect(p.hasil).toBe(Math.floor(a / b));
        expect(p.sisa).toBe(a % b);
        expect(Number(p.digitHasil.map((d) => d.digit).join(''))).toBe(p.hasil);
        const kurang = p.langkah.filter((l) => l.jenis === 'kurang');
        expect(kurang[kurang.length - 1]).toMatchObject({ nilai: a % b });
      }
  });
  it('612 ÷ 6 = 102 dengan 0 di tengah', () => {
    const p = buatPorogapit(612, 6);
    expect(p.digitHasil.map((d) => d.digit)).toEqual([1, 0, 2]);
  });
  it('a < b menghasilkan 0 sisa a', () => {
    const p = buatPorogapit(5, 7);
    expect(p.hasil).toBe(0);
    expect(p.sisa).toBe(5);
  });
});

describe('ciri habis dibagi', () => {
  it('cocok dengan operasi sisa bagi', () => {
    for (let n = 0; n < 30000; n++) {
      for (const c of periksaCiri(String(n))) expect([n, c.pembagi, c.habis]).toEqual([n, c.pembagi, n % c.pembagi === 0]);
    }
  });
  it('alasan memakai jumlah digit', () => {
    const c3 = periksaCiri('126').find((c) => c.pembagi === 3)!;
    expect(c3.alasan).toContain('1+2+6 = 9');
    expect(periksaCiri('12a')).toEqual([]);
  });
});
