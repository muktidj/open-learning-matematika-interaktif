import { describe, expect, it } from 'vitest';
import { fpb } from './matematika.ts';
import {
  angkaPangkat,
  bacaAkar,
  faktorBersama,
  faktorKuadrat,
  kelompokPangkat,
  kuadratSempurna,
  pasanganFaktor,
  potongEuclid,
  saringan,
  tulisPangkat,
} from './faktor-akar.ts';

describe('pangkat', () => {
  it('angka pangkat', () => {
    expect(angkaPangkat(3)).toBe('³');
    expect(angkaPangkat(12)).toBe('¹²');
  });
  it('tulis pangkat', () => {
    expect(tulisPangkat([3, 2, 2, 3, 2])).toBe('2³ × 3²');
    expect(tulisPangkat([7])).toBe('7');
    expect(tulisPangkat([2, 5])).toBe('2 × 5');
  });
  it('kelompok pangkat', () => {
    expect(kelompokPangkat(72)).toEqual([[2, 3], [3, 2]]);
    expect(kelompokPangkat(13)).toEqual([[13, 1]]);
  });
});

describe('faktor', () => {
  it('pasangan faktor', () => {
    expect(pasanganFaktor(12)).toEqual([[1, 12], [2, 6], [3, 4]]);
    expect(pasanganFaktor(16)).toEqual([[1, 16], [2, 8], [4, 4]]);
    expect(pasanganFaktor(7)).toEqual([[1, 7]]);
  });
  it('faktor bersama', () => {
    expect(faktorBersama(24, 36)).toEqual([1, 2, 3, 4, 6, 12]);
  });
});

describe('potong Euclid', () => {
  it('persegi terakhir = FPB dan luas total = a × b', () => {
    for (let a = 1; a <= 30; a++)
      for (let b = 1; b <= 30; b++) {
        const p = potongEuclid(a, b);
        expect(p[p.length - 1].sisi).toBe(fpb(a, b));
        expect(p.reduce((s, q) => s + q.sisi * q.sisi, 0)).toBe(a * b);
        for (const q of p) {
          expect(q.x + q.sisi).toBeLessThanOrEqual(a);
          expect(q.y + q.sisi).toBeLessThanOrEqual(b);
        }
      }
  });
  it('contoh 18 × 12', () => {
    expect(potongEuclid(18, 12).map((p) => p.sisi)).toEqual([12, 6, 6]);
  });
});

describe('saringan', () => {
  it('sebelum mulai: 1 khusus, sisanya belum', () => {
    const s = saringan(100, 0);
    expect(s.keadaan[1]).toBe('satu');
    expect(s.keadaan[2]).toBe('belum');
    expect(s.pemakai).toEqual([2, 3, 5, 7]);
  });
  it('setelah semua langkah: tepat 25 prima di 1–100', () => {
    const s = saringan(100, 5);
    const prima = s.keadaan.flatMap((k, i) => (k === 'prima' ? [i] : []));
    expect(prima.length).toBe(25);
    expect(prima.slice(0, 10)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    expect(s.keadaan[1]).toBe('satu');
    expect(s.keadaan[91]).toBe('coret');
    expect(s.dicoretOleh[91]).toBe(7);
  });
  it('langkah 1 mencoret kelipatan 2 selain 2', () => {
    const s = saringan(100, 1);
    expect(s.keadaan[2]).toBe('prima');
    expect(s.keadaan[4]).toBe('coret');
    expect(s.keadaan[9]).toBe('belum');
  });
});

describe('akar', () => {
  it('kuadrat sempurna', () => {
    expect([...Array(50).keys()].filter(kuadratSempurna)).toEqual([0, 1, 4, 9, 16, 25, 36, 49]);
  });
  it('faktor kuadrat', () => {
    expect(faktorKuadrat(72)).toEqual([4, 9, 36]);
    expect(faktorKuadrat(30)).toEqual([]);
  });
  it('baca bentuk akar', () => {
    expect(bacaAkar('6√2')).toEqual({ luar: 6, dalam: 2 });
    expect(bacaAkar(' 6 √ 2 ')).toEqual({ luar: 6, dalam: 2 });
    expect(bacaAkar('6v2')).toEqual({ luar: 6, dalam: 2 });
    expect(bacaAkar('6 akar 2')).toEqual({ luar: 6, dalam: 2 });
    expect(bacaAkar('6*√(2)')).toEqual({ luar: 6, dalam: 2 });
    expect(bacaAkar('√5')).toEqual({ luar: 1, dalam: 5 });
    expect(bacaAkar('7')).toEqual({ luar: 7, dalam: 1 });
    expect(bacaAkar('6,2')).toBeNull();
  });
});
