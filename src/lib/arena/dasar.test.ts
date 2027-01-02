import { describe, expect, it } from 'vitest';
import type { Soal } from '../soal/jenis.ts';
import {
  MODE_DASAR,
  bacaBulat,
  bacaSisa,
  caraTabel,
  soalAsosiatif,
  soalBagi,
  soalCeritaBungkus,
  soalCeritaHarga,
  soalCeritaNaik,
  soalDistributif,
  soalIdentitas,
  soalKali,
  soalKebalikan,
  soalKomutatif,
  soalPorogapit,
  soalTabel,
} from './dasar.ts';

/** Jawaban tampilan → teks yang diketik siswa ("72 kue lumpur" → "72", "Rp15.000" tetap). */
const ketik = (s: Soal) => s.jawab.replace(/ [a-z][a-z ]*$/, '');

const mode = (id: string) => MODE_DASAR.find((m) => m.id === id)!;

describe('setiap mode arena dasar', () => {
  it('punya minimal 5 mode dan setiap mode punya trik', () => {
    expect(MODE_DASAR.length).toBeGreaterThanOrEqual(5);
    for (const m of MODE_DASAR) {
      expect(m.trik?.length, m.id).toBeGreaterThanOrEqual(2);
      expect(m.trik!.length, m.id).toBeLessThanOrEqual(4);
    }
  });
  for (const m of MODE_DASAR) {
    it(`${m.id}: 300 soal acak, jawabannya sendiri diterima`, () => {
      for (let i = 0; i < 300; i++) {
        const s = m.acak(Math.random);
        expect(s.cocok(ketik(s)), `${s.tanya} → ${s.jawab}`).toBe(true);
        expect(s.petunjuk?.(ketik(s)) ?? null, s.tanya).toBeNull();
        expect(s.cara.length).toBeGreaterThanOrEqual(2);
      }
    });
    if (m.isian)
      it(`${m.id}: isian contoh menghasilkan soal`, () => {
        expect(typeof m.isian!.buat(m.isian!.awal)).toBe('object');
      });
  }
});

describe('nilai jawaban', () => {
  it.each([
    [7, 8, 56],
    [9, 6, 54],
    [0, 7, 0],
    [12, 11, 132],
  ])('tabel %i × %i = %i', (a, b, h) => expect(soalTabel(a, b).cocok(String(h))).toBe(true));

  it.each([
    [47, 6, '282'],
    [23, 14, '322'],
    [58, 11, '638'],
    [36, 25, '900'],
    [619, 8, '4.952'],
    [30, 40, '1.200'],
  ])('bersusun %i × %i = %s', (a, b, h) => expect(soalKali(a, b).jawab).toBe(h));

  it.each([
    [24, 6, '4'],
    [26, 6, '4 sisa 2'],
    [86, 8, '10 sisa 6'],
  ])('bagi %i ÷ %i = %s', (n, k, j) => expect(soalBagi(n, k).jawab).toBe(j));

  it.each([
    [738, 6, '123'],
    [618, 6, '103'],
    [748, 7, '106 sisa 6'],
    [6211, 7, '887 sisa 2'],
  ])('porogapit %i ÷ %i = %s', (n, k, j) => expect(soalPorogapit(n, k).jawab).toBe(j));

  it('sifat', () => {
    expect(soalKomutatif(23, 4).jawab).toBe('23');
    expect(soalDistributif(6, 20, 3, true).jawab).toBe('3');
    expect(soalDistributif(7, 100, 2, false).tanya).toContain('7 × 98 = 7 × 100 − 7 × ☐');
    expect(soalAsosiatif(2, 5, 7).jawab).toBe('7');
    expect(soalKebalikan(7, 6).jawab).toBe('6');
    expect(soalIdentitas(45, true).jawab).toBe('0');
    expect(soalIdentitas(45, false).jawab).toBe('1');
  });

  it('cerita', () => {
    expect(soalCeritaHarga('roti', 6, 2500).cocok('15.000')).toBe(true);
    expect(soalCeritaHarga('roti', 6, 2500).cocok('Rp15.000')).toBe(true);
    expect(soalCeritaHarga('roti', 6, 2500).cocok('15000')).toBe(true);
    expect(soalCeritaNaik('mobil', 23, 5).jawab).toBe('5 mobil');
    expect(soalCeritaBungkus('permen', 22, 3).jawab).toBe('7 sisa 1');
  });

  it('semua langkah memakai hasil yang benar', () => {
    for (const c of caraTabel(7, 8)) expect(c.langkah.at(-1)).toBe('Jadi 7 × 8 = 56.');
  });
});

describe('penulisan setara diterima', () => {
  it('bilangan bulat', () => {
    expect(bacaBulat('1.425')).toBe(1425);
    expect(bacaBulat(' 1425 ')).toBe(1425);
    expect(bacaBulat('1 425')).toBe(1425);
    expect(bacaBulat('72 donat')).toBe(72);
    expect(bacaBulat('Rp 7.500')).toBe(7500);
  });
  it('hasil bagi bersisa', () => {
    expect(bacaSisa('4 sisa 2')).toEqual({ q: 4, r: 2 });
    expect(bacaSisa('4sisa2')).toEqual({ q: 4, r: 2 });
    expect(bacaSisa('4 s 2')).toEqual({ q: 4, r: 2 });
    expect(bacaSisa('4 r 2')).toEqual({ q: 4, r: 2 });
    expect(bacaSisa('4')).toEqual({ q: 4, r: 0 });
    expect(bacaSisa('4,5')).toBeNull();
    const s = soalBagi(26, 6);
    expect(s.cocok('4 Sisa 2')).toBe(true);
    expect(s.cocok('4')).toBe(false);
    expect(soalBagi(24, 6).cocok('4 sisa 0')).toBe(true);
  });
});

describe('diagnosis kesalahan', () => {
  it('tabel: dijumlah, bukan dikali', () => expect(soalTabel(7, 8).petunjuk!('15')).toMatch(/7 \+ 8/));
  it('tabel: meleset satu kelompok', () => expect(soalTabel(7, 8).petunjuk!('49')).toMatch(/satu kelompok/));
  it('bersusun: simpanan lupa', () => expect(soalKali(47, 6).petunjuk!('242')).toMatch(/Simpanannya/));
  it('bersusun: hasil kolom ditempel', () => expect(soalKali(47, 6).petunjuk!('2442')).toMatch(/ditulis utuh/));
  it('bersusun: baris kedua tidak digeser', () => expect(soalKali(23, 14).petunjuk!('115')).toMatch(/digeser/));
  it('bersusun: puluhan × puluhan saja', () => expect(soalKali(23, 14).petunjuk!('212')).toMatch(/puluhan × puluhan/));
  it('bagi: sisa lupa', () => expect(soalBagi(26, 6).petunjuk!('4')).toMatch(/tersisa/));
  it('bagi: sisa terlalu besar', () => expect(soalBagi(26, 6).petunjuk!('3 sisa 8')).toMatch(/lebih kecil dari pembagi/));
  it('bagi: jawaban desimal', () => expect(soalBagi(26, 4).petunjuk!('6,5')).toMatch(/desimal/));
  it('porogapit: angka 0 terlewat', () => expect(soalPorogapit(618, 6).petunjuk!('13')).toMatch(/0/));
  it('cerita: lupa kendaraan untuk sisa', () => expect(soalCeritaNaik('mobil', 23, 5).petunjuk!('4')).toMatch(/belum kebagian/));
  it('sifat: kali 1 bukan kali 0', () => expect(soalIdentitas(45, true).petunjuk!('1')).toMatch(/bukan 0/));
});

describe('isian menolak soal yang tidak valid', () => {
  const buat = (id: string, v: Record<string, string>) => mode(id).isian!.buat(v);
  it.each([
    ['tabel', { a: '', b: '3' }],
    ['tabel', { a: '-2', b: '3' }],
    ['tabel', { a: '13', b: '3' }],
    ['bersusun', { a: '7', b: '3' }],
    ['bersusun', { a: '12345', b: '3' }],
    ['bersusun', { a: '45', b: '123' }],
    ['bersusun', { a: '45', b: '' }],
    ['bagi', { n: '12', k: '0' }],
    ['bagi', { n: '3', k: '5' }],
    ['bagi', { n: '500', k: '4' }],
    ['bagi', { n: '', k: '4' }],
    ['porogapit', { n: '738', k: '0' }],
    ['porogapit', { n: '738', k: '100' }],
    ['porogapit', { n: '100000', k: '7' }],
    ['porogapit', { n: '5', k: '7' }],
  ])('%s %o → pesan ramah', (id, v) => {
    const r = buat(id, v);
    expect(typeof r).toBe('string');
    expect((r as string).length).toBeGreaterThan(10);
  });
  it('isian valid menghasilkan soal yang benar', () => {
    expect((buat('bersusun', { a: '47', b: '36' }) as Soal).jawab).toBe('1.692');
    expect((buat('porogapit', { n: '9999', k: '99' }) as Soal).jawab).toBe('101');
    expect((buat('bagi', { n: '0', k: '4' }) as Soal | string)).toBeTypeOf('string');
  });
});
