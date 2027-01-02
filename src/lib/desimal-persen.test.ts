import { describe, expect, it } from 'vitest';
import { angkaDesimal, bacaPersen, bacaRupiah, bagiPanjang, bulatkan, desimalBerhenti, desimalKePecahan, formatAngka, formatRupiah, tulisDesimal } from './desimal-persen.ts';

describe('format', () => {
  it('rupiah', () => {
    expect(formatRupiah(80000)).toBe('Rp80.000');
    expect(formatRupiah(1250000)).toBe('Rp1.250.000');
    expect(formatRupiah(800)).toBe('Rp800');
    expect(formatRupiah(0)).toBe('Rp0');
  });
  it('angka', () => {
    expect(formatAngka(1234.5)).toBe('1.234,5');
    expect(formatAngka(0.1 + 0.2)).toBe('0,3');
    expect(formatAngka(33.333333, 1)).toBe('33,3');
  });
  it('bulatkan', () => expect(bulatkan(0.1 + 0.2)).toBe(0.3));
});

describe('membaca jawaban', () => {
  it.each([
    ['64000', 64000],
    ['64.000', 64000],
    ['Rp64.000', 64000],
    ['rp 64.000,-', 64000],
    ['1.250.000', 1250000],
    ['64 000', 64000],
    ['4500', 4500],
    ['2,5', 2.5],
  ])('bacaRupiah(%s) = %d', (t, n) => expect(bacaRupiah(t)).toBe(n));
  it('rupiah tidak terbaca', () => {
    expect(bacaRupiah('')).toBeNull();
    expect(bacaRupiah('enam puluh')).toBeNull();
  });
  it.each([
    ['25', 25],
    ['25%', 25],
    ['25 %', 25],
    ['33,3', 33.3],
    ['12.5%', 12.5],
  ])('bacaPersen(%s) = %d', (t, n) => expect(bacaPersen(t)).toBe(n));
});

describe('bagi panjang', () => {
  it('berhenti', () => {
    expect(bagiPanjang(1, 8)).toEqual({ bulat: 0, depan: '125', ulang: '' });
    expect(bagiPanjang(3, 4)).toEqual({ bulat: 0, depan: '75', ulang: '' });
    expect(bagiPanjang(6, 3)).toEqual({ bulat: 2, depan: '', ulang: '' });
  });
  it('berulang', () => {
    expect(bagiPanjang(1, 3)).toEqual({ bulat: 0, depan: '', ulang: '3' });
    expect(bagiPanjang(1, 6)).toEqual({ bulat: 0, depan: '1', ulang: '6' });
    expect(bagiPanjang(1, 7)).toEqual({ bulat: 0, depan: '', ulang: '142857' });
    expect(bagiPanjang(5, 12)).toEqual({ bulat: 0, depan: '41', ulang: '6' });
  });
  it('tulis', () => {
    expect(tulisDesimal(bagiPanjang(1, 8))).toBe('0,125');
    expect(tulisDesimal(bagiPanjang(1, 3))).toBe('0,333…');
    expect(tulisDesimal(bagiPanjang(1, 6))).toBe('0,1666…');
    expect(tulisDesimal(bagiPanjang(4, 2))).toBe('2');
  });
  it('cocok dengan pembagian biasa', () => {
    for (let b = 1; b <= 40; b++)
      for (let a = 0; a <= b; a++) {
        const h = bagiPanjang(a, b);
        const teks = `${h.bulat}.${h.depan}${h.ulang.repeat(20)}`;
        expect(Number(teks)).toBeCloseTo(a / b, 9);
      }
  });
  it('desimal berhenti', () => {
    expect(desimalBerhenti(1, 8)).toBe(true);
    expect(desimalBerhenti(3, 20)).toBe(true);
    expect(desimalBerhenti(1, 3)).toBe(false);
    expect(desimalBerhenti(3, 6)).toBe(true);
    for (let b = 1; b <= 60; b++) expect(desimalBerhenti(1, b)).toBe(bagiPanjang(1, b).ulang === '');
  });
});

describe('desimal ke pecahan', () => {
  it('teks dan angka', () => {
    expect(desimalKePecahan('0,375')).toEqual({ a: 3, b: 8 });
    expect(desimalKePecahan(0.35)).toEqual({ a: 7, b: 20 });
    expect(desimalKePecahan('2,5')).toEqual({ a: 5, b: 2 });
    expect(desimalKePecahan(0.1 + 0.2)).toEqual({ a: 3, b: 10 });
  });
  it('angka di belakang koma', () => {
    expect(angkaDesimal(0.375)).toEqual([3, 7, 5]);
    expect(angkaDesimal(0.07)).toEqual([0, 7, 0]);
    expect(angkaDesimal(0.29, 2)).toEqual([2, 9]);
  });
});
