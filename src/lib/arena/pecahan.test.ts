import { describe, expect, it } from 'vitest';
import { MODE_PECAHAN, hitung, soalOp, soalCampuranKeBiasa, soalBiasaKeCampuran, soalHitungCampuran, soalDari, soalUbah, soalBanding } from './pecahan.ts';
import { bacaKotak } from './jenis.ts';

/** Ubah jawaban tampilan ("3 2/3 (atau 11/3)") ke format kotak. */
const keKotak = (jawab: string) => jawab.replace(/ \(atau .*\)$/, '');

describe('setiap mode arena', () => {
  for (const mode of MODE_PECAHAN) {
    it(`${mode.id}: 300 soal acak, jawaban benar diterima dan punya langkah`, () => {
      for (let i = 0; i < 300; i++) {
        const s = mode.acak(Math.random);
        const benar = s.pilihan ? s.jawab.split(' ')[1] : keKotak(s.jawab);
        expect(s.cocok(benar), `${s.tanya} → ${benar}`).toBe(true);
        expect(s.langkah?.length).toBeGreaterThan(0);
      }
    });
    it(`${mode.id}: isian contoh menghasilkan soal`, () => {
      const r = mode.isian!.buat(mode.isian!.awal);
      expect(typeof r).toBe('object');
    });
  }
});

describe('hitung', () => {
  it.each([
    [1, 2, '+', 1, 3, 5, 6],
    [3, 4, '-', 1, 6, 7, 12],
    [2, 3, '*', 3, 4, 1, 2],
    [1, 2, '/', 1, 4, 2, 1],
    [5, 6, '-', 5, 6, 0, 1],
  ] as const)('%i/%i %s %i/%i = %i/%i', (a, b, o, c, d, N, D) => {
    const h = hitung(a, b, o, c, d);
    expect([h.N, h.D]).toEqual([N, D]);
  });
});

describe('diagnosis kesalahan', () => {
  it('tambah: penyebut ikut dijumlah', () => expect(soalOp(1, 2, '+', 1, 3).petunjuk!('2/5')).toMatch(/Penyebutnya ikut/));
  it('tambah: pembilang lupa dikali', () => expect(soalOp(1, 2, '+', 1, 3).petunjuk!('2/6')).toMatch(/lupa ikut dikali/));
  it('belum sederhana ditolak dengan pesan', () => {
    const s = soalOp(1, 4, '+', 1, 4);
    expect(s.cocok('2/4')).toBe(false);
    expect(s.cocok('1/2')).toBe(true);
    expect(s.petunjuk!('2/4')).toMatch(/disederhanakan/);
  });
  it('bagi: lupa dibalik / yang dibalik salah', () => {
    const s = soalOp(2, 3, '/', 1, 4);
    expect(s.petunjuk!('2/12')).toMatch(/lupa dibalik/);
    expect(s.petunjuk!('3/8')).toMatch(/pecahan pertama/);
  });
  it('hasil bulat: 2/1 dan 2 diterima, 4/2 tidak', () => {
    const s = soalOp(1, 2, '/', 1, 4);
    expect(s.cocok('2/1')).toBe(true);
    expect(s.cocok('2')).toBe(true);
    expect(s.cocok('4/2')).toBe(false);
  });
  it('ubah: pembilang lupa dikali', () => expect(soalUbah(2, 3, 4).petunjuk!('2/12')).toMatch(/lupa/));
  it('campuran → biasa', () => {
    const s = soalCampuranKeBiasa(2, 1, 4);
    expect(s.cocok('9/4')).toBe(true);
    expect(s.petunjuk!('3/4')).toMatch(/langsung ditambah/);
    expect(s.petunjuk!('21/4')).toMatch(/ditempel/);
    expect(s.petunjuk!('8/4')).toMatch(/lupa ditambahkan/);
  });
  it('biasa → campuran', () => {
    const s = soalBiasaKeCampuran(11, 3);
    expect(s.cocok('3 2/3')).toBe(true);
    expect(s.cocok('3 4/6')).toBe(true);
    expect(s.cocok('2 2/3')).toBe(false);
  });
  it('hitung campuran: kali terpisah', () => {
    const s = soalHitungCampuran(2, 1, 2, '*', 1, 1, 3); // 5/2 × 4/3 = 10/3
    expect(s.cocok('3 1/3')).toBe(true);
    expect(s.cocok('10/3')).toBe(true);
    expect(s.cocok('20/6')).toBe(false);
    expect(s.petunjuk!('2 1/6')).toMatch(/terpisah/);
  });
  it('pecahan dari angka', () => {
    const s = soalDari(3, 4, 480);
    expect(s.cocok('360')).toBe(true);
    expect(s.petunjuk!('120')).toMatch(/satu bagian/);
    expect(s.petunjuk!('1440')).toMatch(/Lupa dibagi/);
    expect(s.petunjuk!('640')).toMatch(/tertukar/);
  });
  it('bandingkan', () => {
    const s = soalBanding(3, 5, 5, 8);
    expect(s.cocok('<')).toBe(true);
    expect(soalBanding(1, 3, 1, 4).petunjuk!('<')).toMatch(/potongannya lebih kecil/);
  });
});

it('bacaKotak', () => {
  expect(bacaKotak('2 1/4')).toEqual({ w: 2, a: 1, b: 4 });
  expect(bacaKotak('3/4')).toEqual({ w: 0, a: 3, b: 4 });
  expect(bacaKotak('5')).toEqual({ w: 5, a: 0, b: 1 });
  expect(bacaKotak('x')).toBeNull();
});
