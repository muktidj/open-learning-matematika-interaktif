import { describe, expect, it } from 'vitest';
import {
  MODE_FAKTOR,
  bacaBulat,
  bacaDaftar,
  bacaFaktorisasi,
  fpbBanyak,
  kpkBanyak,
  soalCiri,
  soalFaktor,
  soalFaktorisasi,
  soalFpb,
  soalHubungan,
  soalKpk,
  soalPrima,
} from './faktor.ts';

/** Jawaban tampilan → teks yang diketik siswa ("2³ × 3 (atau 2 × 2 × 2 × 3)" → "2³ × 3"; "60 menit" tetap). */
const keMasukan = (jawab: string) => jawab.replace(/ \(atau .*\)$/, '');

describe('setiap mode arena faktor', () => {
  for (const mode of MODE_FAKTOR) {
    it(`${mode.id}: 300 soal acak, jawabannya lolos cocok sendiri`, () => {
      for (let i = 0; i < 300; i++) {
        const s = mode.acak(Math.random);
        expect(s.cocok(keMasukan(s.jawab)), `${s.tanya} → ${s.jawab}`).toBe(true);
        if (s.pilihan) expect(s.pilihan).toContain(s.jawab);
        expect(s.cara.length).toBeGreaterThanOrEqual(2);
      }
    });
    if (mode.isian) {
      it(`${mode.id}: isian contoh menghasilkan soal`, () => {
        expect(typeof mode.isian!.buat(mode.isian!.awal)).toBe('object');
      });
    }
  }
});

describe('nilai jawaban untuk kasus tetap', () => {
  it('KPK dan FPB', () => {
    expect(kpkBanyak([4, 6])).toBe(12);
    expect(kpkBanyak([4, 6, 9])).toBe(36);
    expect(fpbBanyak([24, 36])).toBe(12);
    expect(fpbBanyak([12, 18, 30])).toBe(6);
    expect(soalKpk([12, 18]).jawab).toBe('36');
    expect(soalKpk([8, 9]).jawab).toBe('72');
    expect(soalKpk([5, 15]).jawab).toBe('15');
    expect(soalKpk([4, 6, 10]).jawab).toBe('60');
    expect(soalFpb([24, 36]).jawab).toBe('12');
    expect(soalFpb([42, 21, 14]).jawab).toBe('7');
    expect(soalFpb([8, 15]).jawab).toBe('1');
  });
  it('hubungan KPK × FPB', () => {
    expect(soalHubungan(12, 18, 'kpk').jawab).toBe('36');
    expect(soalHubungan(48, 18, 'fpb').jawab).toBe('6');
  });
  it('faktor', () => {
    expect(soalFaktor(18, 'semua').jawab).toBe('1, 2, 3, 6, 9, 18');
    expect(soalFaktor(36, 'banyak').jawab).toBe('9');
    expect(soalFaktor(72, 'banyak').jawab).toBe('12');
    expect(soalFaktor(97, 'banyak').jawab).toBe('2');
  });
  it('prima', () => {
    expect(soalPrima(1).jawab).toBe('Tidak');
    expect(soalPrima(2).jawab).toBe('Ya');
    expect(soalPrima(91).jawab).toBe('Tidak');
    expect(soalPrima(97).jawab).toBe('Ya');
    expect(soalPrima(9973).jawab).toBe('Ya');
  });
  it('faktorisasi prima', () => {
    expect(soalFaktorisasi(360).jawab).toBe('2³ × 3² × 5 (atau 2 × 2 × 2 × 3 × 3 × 5)');
    expect(soalFaktorisasi(66).jawab).toBe('2 × 3 × 11');
    expect(soalFaktorisasi(13).jawab).toBe('13');
  });
  it('ciri habis dibagi', () => {
    expect(soalCiri(7236, 4).jawab).toBe('Ya');
    expect(soalCiri(7236, 9).jawab).toBe('Ya');
    expect(soalCiri(2937, 11).jawab).toBe('Ya');
    expect(soalCiri(1234, 4).jawab).toBe('Tidak');
    expect(soalCiri(123, 9).jawab).toBe('Tidak');
    expect(soalCiri(17060, 8).jawab).toBe('Tidak');
    expect(soalCiri(5136, 8).jawab).toBe('Ya');
    expect(soalCiri(4570, 6).jawab).toBe('Tidak');
  });
});

describe('penulisan jawaban yang setara diterima', () => {
  it('bilangan bulat', () => {
    expect(bacaBulat('1.200')).toBe(1200);
    expect(bacaBulat(' 36 ')).toBe(36);
    expect(bacaBulat('36,0')).toBe(36);
    expect(bacaBulat('60 menit')).toBe(60);
    expect(bacaBulat('tiga')).toBeNull();
    expect(soalKpk([12, 18]).cocok('36')).toBe(true);
  });
  it('daftar faktor: urutan, spasi, dan "dan" bebas', () => {
    expect(bacaDaftar('1, 2, 3 dan 6')).toEqual([1, 2, 3, 6]);
    const s = soalFaktor(18, 'semua');
    expect(s.cocok('18, 9, 6, 3, 2, 1')).toBe(true);
    expect(s.cocok('1 2 3 6 9 18')).toBe(true);
    expect(s.cocok('1, 2, 3, 6, 9')).toBe(false);
    expect(s.cocok('1, 2, 3, 4, 6, 9, 18')).toBe(false);
  });
  it('faktorisasi: berbagai penulisan', () => {
    expect(bacaFaktorisasi('2^3 x 3')).toEqual([2, 2, 2, 3]);
    const s = soalFaktorisasi(24);
    for (const t of ['2^3 x 3', '2³ × 3', '2 x 2 x 2 x 3', '3 × 2 × 2 × 2', '2.2.2.3', '2*2*2*3', '2 ^ 3 * 3']) expect(s.cocok(t), t).toBe(true);
    for (const t of ['4 x 6', '2^2 x 3', '1 x 2^3 x 3', 'dua puluh empat']) expect(s.cocok(t), t).toBe(false);
  });
});

describe('diagnosis kesalahan', () => {
  it('KPK: menjawab a × b', () => expect(soalKpk([12, 18]).petunjuk!('216')).toMatch(/bukan yang terkecil/));
  it('KPK: menjawab FPB', () => expect(soalKpk([12, 18]).petunjuk!('6')).toMatch(/itu FPB/));
  it('FPB: menjawab KPK', () => expect(soalFpb([12, 18]).petunjuk!('36')).toMatch(/itu KPK/));
  it('FPB: faktor bersama yang lebih kecil', () => expect(soalFpb([12, 18]).petunjuk!('3')).toMatch(/masih ada yang lebih besar/));
  it('banyak faktor: lupa 1 dan n', () => expect(soalFaktor(12, 'banyak').petunjuk!('4')).toMatch(/Jangan lupa 1/));
  it('banyak faktor: kuadrat dihitung dua kali', () => expect(soalFaktor(36, 'banyak').petunjuk!('10')).toMatch(/Jangan dihitung dua kali/));
  it('daftar faktor: pasangan terlewat', () => expect(soalFaktor(18, 'semua').petunjuk!('1, 2, 3, 18')).toMatch(/Pasangan 2 adalah 9/));
  it('daftar faktor: menulis kelipatan', () => expect(soalFaktor(18, 'semua').petunjuk!('1, 2, 3, 6, 9, 18, 36')).toMatch(/kelipatan/));
  it('prima: 1 dikira prima', () => expect(soalPrima(1).petunjuk!('Ya')).toMatch(/tepat DUA faktor/));
  it('prima: ganjil dikira prima', () => expect(soalPrima(91).petunjuk!('Ya')).toMatch(/91 = 7 × 13/));
  it('faktorisasi: belum semua prima', () => expect(soalFaktorisasi(24).petunjuk!('4 x 6')).toMatch(/belum prima/));
  it('ciri 4: hanya melihat angka terakhir', () => expect(soalCiri(1234, 4).petunjuk!('Ya')).toMatch(/DUA angka terakhir/));
  it('ciri 9: lolos ciri 3 saja', () => expect(soalCiri(123, 9).petunjuk!('Ya')).toMatch(/habis dibagi 3/));
});

describe('isian menolak masukan tidak valid dengan pesan ramah', () => {
  const mode = (id: string) => MODE_FAKTOR.find((m) => m.id === id)!.isian!;
  it.each([
    ['kpk', { a: '', b: '6', c: '' }],
    ['kpk', { a: '0', b: '6', c: '' }],
    ['kpk', { a: '1', b: '6', c: '' }],
    ['kpk', { a: '1001', b: '6', c: '' }],
    ['kpk', { a: '6', b: '6', c: '' }],
    ['kpk', { a: '997', b: '991', c: '983' }],
    ['fpb', { a: '12', b: '', c: '' }],
    ['fpb', { a: '12', b: '5000', c: '' }],
    ['kpk-fpb', { a: '0', b: '12' }],
    ['faktor', { n: '' }],
    ['faktor', { n: '0' }],
    ['faktor', { n: '5000' }],
    ['prima', { n: '0' }],
    ['prima', { n: '20000' }],
    ['faktorisasi', { n: '1' }],
    ['faktorisasi', { n: '99999' }],
    ['ciri', { n: '', d: '4' }],
    ['ciri', { n: '0', d: '4' }],
    ['ciri', { n: '120', d: '7' }],
  ])('%s %o', (id, v) => {
    const r = mode(id).buat(v);
    expect(typeof r).toBe('string');
    expect((r as string).length).toBeGreaterThan(5);
  });
  it('isian valid menghasilkan soal dengan jawaban benar', () => {
    const s = mode('kpk').buat({ a: '4', b: '6', c: '9' });
    expect(typeof s === 'object' && s.jawab).toBe('36');
    const f = mode('fpb').buat({ a: '24', b: '36', c: '' });
    expect(typeof f === 'object' && f.jawab).toBe('12');
  });
});
