import { describe, expect, it } from 'vitest';
import {
  bacaCampuran,
  bacaPecahanBiasa,
  bandingkan,
  dariCampuran,
  desimalBerhenti,
  faktorBersama,
  hitung,
  hitungMentah,
  jenisPecahan,
  keCampuran,
  samakan,
  sederhanakanDenganFpb,
  teksCampuran,
  teksDesimal,
  teksDesimalTepat,
  teksPersenTepat,
  teksPecahan,
  teksPersen,
} from './pecahan.ts';

describe('lib pecahan', () => {
  it('teks dan campuran', () => {
    expect(teksPecahan(3, 4)).toBe('3/4');
    expect(teksPecahan(5, 1)).toBe('5');
    expect(keCampuran(7, 3)).toEqual({ bulat: 2, sisa: 1, b: 3 });
    expect(dariCampuran(2, 1, 3)).toEqual({ a: 7, b: 3 });
    expect(teksCampuran(7, 3)).toBe('2 1/3');
    expect(teksCampuran(6, 3)).toBe('2');
    expect(teksCampuran(2, 3)).toBe('2/3');
  });

  it('jenis pecahan', () => {
    expect(jenisPecahan(1, 2)).toMatch(/biasa/);
    expect(jenisPecahan(5, 2)).toMatch(/tidak murni/);
    expect(jenisPecahan(3, 3)).toMatch(/1 utuh/);
    expect(jenisPecahan(6, 3)).toMatch(/bulat/);
    expect(jenisPecahan(0, 3)).toMatch(/nol/);
  });

  it('desimal dan persen', () => {
    expect(desimalBerhenti(1, 8)).toBe(true);
    expect(desimalBerhenti(1, 3)).toBe(false);
    expect(desimalBerhenti(3, 6)).toBe(true);
    expect(teksDesimal(1, 2)).toBe('0,5');
    expect(teksDesimal(1, 3)).toBe('≈ 0,3333');
    expect(teksDesimal(1, 16)).toBe('0,0625');
    expect(teksPersen(1, 4)).toBe('25%');
    expect(teksPersen(1, 8)).toBe('12,5%');
    expect(teksPersen(1, 3)).toBe('≈ 33,3%');
  });

  it('bandingkan dan samakan', () => {
    expect(bandingkan(1, 3, 1, 4)).toBe(1);
    expect(bandingkan(1, 2, 2, 4)).toBe(0);
    expect(bandingkan(2, 5, 1, 2)).toBe(-1);
    expect(samakan(4, 6)).toEqual({ penyebut: 12, kali1: 3, kali2: 2 });
    expect(samakan(4, 6, 'silang')).toEqual({ penyebut: 24, kali1: 6, kali2: 4 });
  });

  it('operasi', () => {
    expect(hitungMentah('+', 1, 2, 1, 3)).toEqual({ a: 5, b: 6 });
    expect(hitungMentah('+', 1, 4, 1, 6)).toEqual({ a: 5, b: 12 });
    expect(hitungMentah('−', 3, 4, 1, 6)).toEqual({ a: 7, b: 12 });
    expect(hitung('+', 1, 4, 1, 4)).toEqual({ a: 1, b: 2 });
    expect(hitung('×', 1, 2, 1, 2)).toEqual({ a: 1, b: 4 });
    expect(hitung('×', 2, 3, 3, 4)).toEqual({ a: 1, b: 2 });
    expect(hitung('÷', 3, 1, 1, 2)).toEqual({ a: 6, b: 1 });
    expect(hitung('÷', 3, 2, 1, 4)).toEqual({ a: 6, b: 1 });
    expect(() => hitung('÷', 1, 2, 0, 3)).toThrow();
    // Sifat: hasil sesuai nilai desimal untuk banyak pasangan acak.
    for (let i = 0; i < 300; i++) {
      const [a, b, c, d] = [1 + Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 12)];
      expect(hitung('+', a, b, c, d).a / hitung('+', a, b, c, d).b).toBeCloseTo(a / b + c / d, 9);
      expect(hitung('−', a, b, c, d).a / hitung('−', a, b, c, d).b).toBeCloseTo(a / b - c / d, 9);
      expect(hitung('×', a, b, c, d).a / hitung('×', a, b, c, d).b).toBeCloseTo((a / b) * (c / d), 9);
      expect(hitung('÷', a, b, c, d).a / hitung('÷', a, b, c, d).b).toBeCloseTo(a / b / (c / d), 9);
    }
  });

  it('sederhanakan dengan FPB dan faktor bersama', () => {
    expect(sederhanakanDenganFpb(12, 18)).toEqual({ a: 2, b: 3, fpb: 6 });
    expect(sederhanakanDenganFpb(0, 5)).toEqual({ a: 0, b: 1, fpb: 5 });
    expect(faktorBersama(12, 18)).toEqual([2, 3, 6]);
    expect(faktorBersama(3, 4)).toEqual([]);
  });

  it('membaca masukan', () => {
    expect(bacaPecahanBiasa(' 7 / 3 ')).toEqual({ a: 7, b: 3 });
    expect(bacaPecahanBiasa('2 1/3')).toBeNull();
    expect(bacaPecahanBiasa('1/0')).toBeNull();
    expect(bacaCampuran('2 1/3')).toEqual({ bulat: 2, a: 1, b: 3 });
    expect(bacaCampuran('2 4/3')).toBeNull();
    expect(bacaCampuran('7/3')).toBeNull();
  });

  it('format tabel hafalan: desimal berulang dan persen tepat', () => {
    expect(teksDesimalTepat(1, 2)).toBe('0,5');
    expect(teksDesimalTepat(1, 8)).toBe('0,125');
    expect(teksDesimalTepat(7, 8)).toBe('0,875');
    expect(teksDesimalTepat(1, 100)).toBe('0,01');
    expect(teksDesimalTepat(1, 3)).toBe('0,3333…');
    expect(teksDesimalTepat(2, 3)).toBe('0,6666…');
    expect(teksDesimalTepat(1, 6)).toBe('0,1666…');
    expect(teksDesimalTepat(5, 6)).toBe('0,8333…');
    expect(teksDesimalTepat(4, 2)).toBe('2');
    expect(teksDesimalTepat(5, 2)).toBe('2,5');
    expect(teksPersenTepat(1, 2)).toBe('50%');
    expect(teksPersenTepat(1, 8)).toBe('12,5%');
    expect(teksPersenTepat(3, 8)).toBe('37,5%');
    expect(teksPersenTepat(1, 100)).toBe('1%');
    expect(teksPersenTepat(1, 3)).toBe('33⅓%');
    expect(teksPersenTepat(2, 3)).toBe('66⅔%');
    expect(teksPersenTepat(1, 6)).toBe('16⅔%');
    expect(teksPersenTepat(5, 6)).toBe('83⅓%');
    expect(teksPersenTepat(1, 7)).toBe('14 2/7%');
  });
});
