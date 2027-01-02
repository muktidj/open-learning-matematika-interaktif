import { describe, expect, it } from 'vitest';
import { adalahPrima, bacaBilangan, daftarFaktor, faktorisasiPrima, formatDesimal, fpb, kpk, samaNilai, sederhanakan, sederhanakanAkar } from './matematika.ts';

describe('fpb dan kpk', () => {
  it.each([[12, 18, 6, 36], [4, 6, 2, 12], [7, 5, 1, 35], [8, 12, 4, 24], [10, 15, 5, 30]])('fpb(%i,%i)=%i, kpk=%i', (a, b, g, k) => {
    expect(fpb(a, b)).toBe(g);
    expect(kpk(a, b)).toBe(k);
  });
  it('fpb × kpk = a × b', () => {
    for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) expect(fpb(a, b) * kpk(a, b)).toBe(a * b);
  });
});

describe('prima dan faktor', () => {
  it('1 bukan prima, 2 prima', () => {
    expect(adalahPrima(1)).toBe(false);
    expect(adalahPrima(2)).toBe(true);
    expect([...Array(30).keys()].filter(adalahPrima)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  });
  it('faktorisasi prima', () => {
    expect(faktorisasiPrima(360)).toEqual([2, 2, 2, 3, 3, 5]);
    expect(faktorisasiPrima(97)).toEqual([97]);
  });
  it('daftar faktor', () => expect(daftarFaktor(36)).toEqual([1, 2, 3, 4, 6, 9, 12, 18, 36]));
});

describe('pecahan', () => {
  it('sederhanakan', () => {
    expect(sederhanakan({ a: 12, b: 18 })).toEqual({ a: 2, b: 3 });
    expect(sederhanakan({ a: 3, b: -6 })).toEqual({ a: -1, b: 2 });
  });
  it('samaNilai', () => expect(samaNilai({ a: 1, b: 2 }, { a: 3, b: 6 })).toBe(true));
});

describe('bacaBilangan', () => {
  it.each([['3/4', 0.75], ['0,75', 0.75], ['0.75', 0.75], ['75%', 0.75], ['1 1/2', 1.5], [' 12 ', 12], ['abc', null], ['1/0', null]])('%s → %s', (t, x) => {
    expect(bacaBilangan(t)).toBe(x);
  });
  it('formatDesimal pakai koma', () => expect(formatDesimal(0.125)).toBe('0,125'));
});

it('sederhanakanAkar', () => {
  expect(sederhanakanAkar(12)).toEqual({ luar: 2, dalam: 3 });
  expect(sederhanakanAkar(72)).toEqual({ luar: 6, dalam: 2 });
  expect(sederhanakanAkar(49)).toEqual({ luar: 7, dalam: 1 });
});
