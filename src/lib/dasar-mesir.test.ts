import { describe, expect, it } from 'vitest';
import {
  bagiRata, basisTerdekat, kali11, kali5, kali9Jari, nikhilam, pecahBiner, pecahNilaiTempat,
  pembagianMesir, perkalianLuas, perkalianMesir, ribuan, tabelGanda,
} from './dasar-mesir.ts';

describe('cara Mesir', () => {
  it('tabel menggandakan', () => {
    expect(tabelGanda(12, 13)).toEqual([
      { kiri: 1, kanan: 12 }, { kiri: 2, kanan: 24 }, { kiri: 4, kanan: 48 }, { kiri: 8, kanan: 96 },
    ]);
  });
  it('pecah biner = bilangan biner', () => {
    expect(pecahBiner(13)).toEqual([8, 4, 1]);
    expect(pecahBiner(1)).toEqual([1]);
    for (let n = 1; n < 300; n++) {
      const p = pecahBiner(n);
      expect(p.reduce((s, x) => s + x, 0)).toBe(n);
      expect(new Set(p).size).toBe(p.length);
      expect(p.length).toBe(n.toString(2).split('').filter((c) => c === '1').length);
    }
  });
  it('perkalian Mesir sama dengan a × b', () => {
    expect(perkalianMesir(13, 12).hasil).toBe(156);
    for (let a = 1; a < 70; a++) for (let b = 1; b < 40; b++) expect(perkalianMesir(a, b).hasil).toBe(a * b);
  });
  it('pembagian Mesir sama dengan hasil bagi dan sisa', () => {
    const c = pembagianMesir(91, 7);
    expect(c.hasilBagi).toBe(13);
    expect(c.sisa).toBe(0);
    for (let n = 0; n < 300; n++) for (let d = 1; d < 25; d++) {
      const r = pembagianMesir(n, d);
      expect(r.hasilBagi).toBe(Math.floor(n / d));
      expect(r.sisa).toBe(n % d);
    }
  });
});

describe('cara kotak', () => {
  it('pecah nilai tempat', () => {
    expect(pecahNilaiTempat(23)).toEqual([20, 3]);
    expect(pecahNilaiTempat(105)).toEqual([100, 5]);
    expect(pecahNilaiTempat(7)).toEqual([7]);
    expect(pecahNilaiTempat(40)).toEqual([40]);
  });
  it('jumlah kotak = a × b', () => {
    expect(perkalianLuas(23, 14).kotak).toEqual([[200, 30], [80, 12]]);
    for (let a = 1; a < 200; a += 3) for (let b = 1; b < 200; b += 7) expect(perkalianLuas(a, b).hasil).toBe(a * b);
  });
});

describe('trik', () => {
  it('Nikhilam benar untuk semua bilangan dekat 10 dan 100', () => {
    expect(nikhilam(97, 96)).toMatchObject({ basis: 100, kiri: 93, kanan: 12, hasil: 9312 });
    expect(nikhilam(97, 98)).toMatchObject({ kananTeks: '06', hasil: 9506 });
    expect(nikhilam(8, 7)).toMatchObject({ basis: 10, kiri: 5, kanan: 6, hasil: 56 });
    expect(nikhilam(12, 13)).toMatchObject({ kiri: 15, kanan: 6, hasil: 156 });
    for (let a = 1; a < 20; a++) for (let b = 1; b < 20; b++) expect(nikhilam(a, b, 10).hasil).toBe(a * b);
    for (let a = 80; a < 120; a++) for (let b = 80; b < 120; b++) expect(nikhilam(a, b).hasil).toBe(a * b);
  });
  it('basis terdekat', () => {
    expect(basisTerdekat(8, 7)).toBe(10);
    expect(basisTerdekat(97, 103)).toBe(100);
  });
  it('×11', () => {
    expect(kali11(23)).toMatchObject({ hasil: 253, simpan: 0 });
    expect(kali11(78)).toMatchObject({ hasil: 858, simpan: 1, tanpaSimpan: 7158 });
    for (let n = 10; n < 100; n++) expect(kali11(n).hasil).toBe(11 * n);
  });
  it('×9 jari dan ×5', () => {
    for (let n = 1; n <= 10; n++) expect(kali9Jari(n).hasil).toBe(9 * n);
    for (let n = 0; n < 500; n++) expect(kali5(n).hasil).toBe(5 * n);
  });
});

describe('lain-lain', () => {
  it('bagi rata', () => {
    expect(bagiRata(14, 4)).toEqual({ tiap: 3, sisa: 2 });
    expect(bagiRata(5, 0)).toBeNull();
  });
  it('ribuan', () => {
    expect(ribuan(12345)).toBe('12.345');
    expect(ribuan(999)).toBe('999');
  });
});
