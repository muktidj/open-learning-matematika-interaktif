import { describe, expect, it } from 'vitest';
import {
  MODE_DESIMAL_PERSEN,
  bacaAngka,
  keDes,
  soalAsal,
  soalAsalHarga,
  soalBagi,
  soalBanding,
  soalDiskon,
  soalKali,
  soalNaikLaluTurun,
  soalNaikTurunNilai,
  soalPersenDari,
  soalPersenUbah,
  soalTambahKurang,
  soalUbah,
  tulis,
} from './desimal-persen.ts';
import type { Soal } from '../soal/jenis.ts';

/** Jawaban tampilan → masukan siswa. Pilihan ganda: tanda di tengah "a < b". */
const masukan = (s: Soal) => (s.pilihan ? s.jawab.split(' ')[1] : s.jawab);

describe('setiap mode arena', () => {
  for (const mode of MODE_DESIMAL_PERSEN) {
    it(`${mode.id}: 300 soal acak, jawabannya sendiri diterima`, () => {
      for (let i = 0; i < 300; i++) {
        const s = mode.acak(Math.random);
        expect(s.cocok(masukan(s)), `${s.tanya} → ${s.jawab}`).toBe(true);
        expect(s.cara.length).toBeGreaterThanOrEqual(2);
        expect(s.cara.length).toBeLessThanOrEqual(3);
        expect(s.penjelasan.length).toBeGreaterThan(0);
        if (s.petunjuk) expect(s.petunjuk(masukan(s))).toBeNull();
      }
    });
    it(`${mode.id}: punya trik dan isian contoh yang valid`, () => {
      expect(mode.trik!.length).toBeGreaterThanOrEqual(2);
      expect(mode.trik!.length).toBeLessThanOrEqual(4);
      const s = mode.isian!.buat(mode.isian!.awal);
      expect(typeof s).toBe('object');
      expect((s as Soal).cocok(masukan(s as Soal))).toBe(true);
    });
  }
});

describe('membaca jawaban', () => {
  it('koma, titik, titik ribuan, spasi, persen', () => {
    expect(bacaAngka('0,75')).toContain(0.75);
    expect(bacaAngka('0.75')).toContain(0.75);
    expect(bacaAngka(' ,5 ')).toContain(0.5);
    expect(bacaAngka('1.250')).toEqual(expect.arrayContaining([1.25, 1250]));
    expect(bacaAngka('12,5 %', true)).toContain(12.5);
    expect(bacaAngka('3/4')).toEqual([]);
  });
  it('tulis dan keDes tepat', () => {
    expect(tulis({ n: 50, k: 2 }, true)).toBe('0,50');
    expect(tulis({ n: 50, k: 2 })).toBe('0,5');
    expect(tulis({ n: 7, k: 3 })).toBe('0,007');
    expect(keDes(3, 8)).toEqual({ n: 375, k: 3 });
    expect(keDes(1, 3)).toBeNull();
  });
});

describe('nilai jawaban untuk kasus tetap', () => {
  it('ubah bentuk', () => {
    expect(soalUbah('p-d', 3, 8).jawab).toBe('0,375');
    expect(soalUbah('p-%', 7, 20).jawab).toBe('35%');
    expect(soalUbah('d-%', 1, 8).jawab).toBe('12,5%');
    expect(soalUbah('%-d', 2, 25).jawab).toBe('0,08');
    expect(soalUbah('d-p', 12, 25).jawab).toBe('12/25');
    expect(soalUbah('%-p', 3, 8).jawab).toBe('3/8');
    const s = soalUbah('p-d', 3, 4);
    expect(s.cocok('0,75') && s.cocok('0.75') && s.cocok('0,750')).toBe(true);
    expect(s.cocok('3/4')).toBe(false);
    expect(s.petunjuk!('0,34')).toMatch(/pembilang koma penyebut/);
    expect(s.petunjuk!('75')).toMatch(/persen/);
    const p = soalUbah('%-p', 3, 4);
    expect(p.cocok('3/4')).toBe(true);
    expect(p.cocok('75/100')).toBe(false);
    expect(p.petunjuk!('75/100')).toMatch(/disederhanakan/);
  });
  it('bandingkan desimal', () => {
    const s = soalBanding({ n: 5, k: 1 }, { n: 45, k: 2 });
    expect(s.cocok('>')).toBe(true);
    expect(s.jebakan).toBe(true);
    expect(s.petunjuk!('<')).toMatch(/bukan berarti lebih besar/);
    expect(soalBanding({ n: 3, k: 1 }, { n: 30, k: 2 }).cocok('=')).toBe(true);
    expect(soalBanding({ n: 5, k: 2 }, { n: 4, k: 1 }).cocok('<')).toBe(true);
    expect(soalBanding({ n: 209, k: 2 }, { n: 19, k: 1 }).cocok('>')).toBe(true);
  });
  it('tambah dan kurang', () => {
    const s = soalTambahKurang({ n: 25, k: 1 }, '+', { n: 135, k: 2 });
    expect(s.jawab).toBe('3,85');
    expect(s.petunjuk!('1,6')).toMatch(/diluruskan dari kanan/);
    expect(soalTambahKurang({ n: 42, k: 1 }, '−', { n: 135, k: 2 }).jawab).toBe('2,85');
    expect(soalTambahKurang({ n: 1, k: 1 }, '+', { n: 2, k: 1 }).jawab).toBe('0,3');
  });
  it('kali dan bagi', () => {
    expect(soalKali({ n: 3, k: 1 }, { n: 2, k: 1 }).jawab).toBe('0,06');
    expect(soalKali({ n: 325, k: 2 }, { n: 4, k: 0 }).jawab).toBe('13');
    expect(soalKali({ n: 3, k: 1 }, { n: 2, k: 1 }).petunjuk!('0,6')).toMatch(/letak komanya/);
    expect(soalBagi({ n: 12, k: 1 }, { n: 4, k: 2 }).jawab).toBe('30');
    expect(soalBagi({ n: 2814, k: 2 }, { n: 3, k: 0 }).jawab).toBe('9,38');
    expect(soalBagi({ n: 12, k: 1 }, { n: 4, k: 2 }).petunjuk!('3')).toMatch(/letak komanya/);
  });
  it('persen dari bilangan', () => {
    expect(soalPersenDari(15, 240).jawab).toBe('36');
    expect(soalPersenDari(12.5, 64).jawab).toBe('8');
    expect(soalPersenDari(5, 350).jawab).toBe('17,5');
    expect(soalPersenDari(16, 25).jawab).toBe('4');
    expect(soalPersenDari(15, 240).petunjuk!('3600')).toMatch(/bukan 15/);
    expect(soalPersenDari(15, 240).petunjuk!('204')).toMatch(/sisanya/);
  });
  it('diskon', () => {
    const s = soalDiskon(200000, 30, 'bayar');
    expect(s.jawab).toBe('Rp140.000');
    expect(s.cocok('140000') && s.cocok('140.000') && s.cocok('Rp140.000')).toBe(true);
    expect(s.petunjuk!('60000')).toMatch(/potongannya/);
    expect(soalDiskon(200000, 30, 'hemat').jawab).toBe('Rp60.000');
  });
  it('naik dan turun', () => {
    expect(soalNaikTurunNilai(120, 10, true).jawab).toBe('Rp132');
    expect(soalNaikTurunNilai(25000, 10, false).jawab).toBe('Rp22.500');
    const p = soalPersenUbah(80, 100);
    expect(p.jawab).toBe('25%');
    expect(p.cocok('25') && p.cocok('25%')).toBe(true);
    expect(p.petunjuk!('20')).toMatch(/AWAL/);
    const t = soalPersenUbah(13000, 5200);
    expect(t.jawab).toBe('60%');
    expect(t.cocok('-60')).toBe(true);
    const j = soalNaikLaluTurun(40000, 25);
    expect(j.jawab).toBe('Rp37.500');
    expect(j.petunjuk!('40000')).toMatch(/SUDAH naik/);
  });
  it('bilangan asal', () => {
    expect(soalAsal(20, 30).jawab).toBe('150');
    expect(soalAsal(12.5, 26).jawab).toBe('208');
    expect(soalAsal(20, 30).petunjuk!('6')).toMatch(/LEBIH BESAR/);
    const d = soalAsalHarga(195000, 25, false);
    expect(d.jawab).toBe('Rp260.000');
    expect(d.petunjuk!('243750')).toMatch(/SEMULA/);
    expect(soalAsalHarga(121000, 10, true).jawab).toBe('Rp110.000');
  });
});

describe('isian menolak masukan tidak valid', () => {
  const M = Object.fromEntries(MODE_DESIMAL_PERSEN.map((m) => [m.id, m]));
  const tolak = (id: string, v: Record<string, string>) => {
    const h = M[id].isian!.buat(v);
    expect(typeof h, `${id} ${JSON.stringify(v)}`).toBe('string');
    return h as string;
  };
  it('kosong', () => {
    tolak('ubah', { a: '', b: '8', ke: 'desimal' });
    tolak('banding', { u1: '', d1: '', u2: '0', d2: '4' });
    tolak('tambah-kurang', { u1: '1', d1: '2', o: '+', u2: '', d2: '' });
    tolak('persen-dari', { p: '', n: '40' });
    tolak('diskon', { h: '100', p: '' });
    tolak('naik-turun', { a: '', b: '10' });
    tolak('asal', { p: '20', b: '' });
  });
  it('dibagi 0 dan nol yang tidak masuk akal', () => {
    expect(tolak('ubah', { a: '3', b: '0', ke: 'desimal' })).toMatch(/tidak boleh 0/);
    expect(tolak('kali-bagi', { u1: '1', d1: '2', o: '÷', u2: '0', d2: '0' })).toMatch(/dibagi 0/);
    expect(tolak('naik-turun', { a: '0', b: '10' })).toMatch(/tidak boleh 0/);
    tolak('asal', { p: '0', b: '10' });
    tolak('persen-dari', { p: '10', n: '0' });
  });
  it('hasil negatif, terlalu besar, atau tidak berhenti', () => {
    expect(tolak('tambah-kurang', { u1: '1', d1: '2', o: '−', u2: '3', d2: '5' })).toMatch(/negatif/);
    expect(tolak('diskon', { h: '100', p: '150' })).toMatch(/lebih dari 100%/);
    tolak('diskon', { h: '100', p: '100' });
    tolak('persen-dari', { p: '5000', n: '10' });
    expect(tolak('ubah', { a: '1', b: '3', ke: 'desimal' })).toMatch(/berulang/);
    tolak('ubah', { a: '1', b: '1024', ke: 'persen' });
    tolak('ubah', { a: '4', b: '2', ke: 'desimal' });
    tolak('kali-bagi', { u1: '1', d1: '', o: '÷', u2: '0', d2: '3' });
    tolak('naik-turun', { a: '3', b: '4' });
    tolak('naik-turun', { a: '5', b: '5' });
    tolak('asal', { p: '3', b: '1' });
    tolak('banding', { u1: '1', d1: '', u2: '2', d2: '' });
  });
});
