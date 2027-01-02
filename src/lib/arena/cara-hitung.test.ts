import { describe, expect, it } from 'vitest';
import type { Soal } from '../soal/jenis.ts';
import {
  MODE_CARA_HITUNG,
  bacaBulat,
  soalAkhiran,
  soalDekat100,
  soalKisi,
  soalMesir,
  soalNapier,
  soalPilihMesir,
  soalPilihNikhilam,
  soalTrik,
} from './cara-hitung.ts';

const mode = (id: string) => MODE_CARA_HITUNG.find((m) => m.id === id)!;

describe('setiap mode arena cara hitung', () => {
  it('punya minimal 5 mode, masing-masing dengan 2–4 trik', () => {
    expect(MODE_CARA_HITUNG.length).toBeGreaterThanOrEqual(5);
    for (const m of MODE_CARA_HITUNG) {
      expect(m.trik!.length, m.id).toBeGreaterThanOrEqual(2);
      expect(m.trik!.length, m.id).toBeLessThanOrEqual(4);
    }
  });
  for (const m of MODE_CARA_HITUNG) {
    it(`${m.id}: 300 soal acak, jawaban sendiri diterima, pilihan memuat jawaban`, () => {
      for (let i = 0; i < 300; i++) {
        const s = m.acak(Math.random);
        expect(s.cocok(s.jawab), `${s.tanya} → ${s.jawab}`).toBe(true);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
          expect(s.pilihan.length).toBeGreaterThanOrEqual(3);
          for (const p of s.pilihan) if (p !== s.jawab) expect(s.cocok(p)).toBe(false);
        } else {
          // jawaban tanpa titik ribuan juga diterima
          expect(s.cocok(s.jawab.replace(/\./g, ''))).toBe(true);
          expect(s.petunjuk?.(s.jawab) ?? null).toBeNull();
        }
      }
    });
    if (m.isian) {
      it(`${m.id}: isian contoh menghasilkan soal`, () => {
        expect(typeof m.isian!.buat(m.isian!.awal)).toBe('object');
      });
    }
  }
});

/** Nilai jawaban soal sebagai bilangan. */
const nilai = (s: Soal) => bacaBulat(s.jawab);

describe('jawaban untuk kasus tetap', () => {
  it.each([
    ['Mesir 13 × 24', soalMesir(13, 24), 312],
    ['Mesir 16 × 25', soalMesir(16, 25), 400],
    ['kisi 47 × 23', soalKisi(47, 23), 1081],
    ['kisi 589 × 72', soalKisi(589, 72), 42408],
    ['Napier 472 × 6', soalNapier(472, 6), 2832],
    ['Napier 8267 × 3', soalNapier(8267, 3), 24801],
    ['dekat 100: 97 × 96', soalDekat100(97, 96), 9312],
    ['dekat 100: 88 × 87 (simpanan)', soalDekat100(88, 87), 7656],
    ['dekat 100: 103 × 104', soalDekat100(103, 104), 10712],
    ['dekat 100: 98 × 97 (kanan 06)', soalDekat100(98, 97), 9506],
    ['35 × 35', soalAkhiran(3, 5), 1225],
    ['115 × 115', soalAkhiran(11, 5), 13225],
    ['43 × 47', soalAkhiran(4, 3), 2021],
    ['41 × 49', soalAkhiran(4, 1), 2009],
    ['78 × 11', soalTrik(78, 11), 858],
    ['47 × 9', soalTrik(47, 9), 423],
    ['68 × 5', soalTrik(68, 5), 340],
    ['47 × 25', soalTrik(47, 25), 1175],
  ])('%s', (_, s, hasil) => {
    expect(nilai(s)).toBe(hasil);
    expect(s.cocok(String(hasil))).toBe(true);
  });

  it('pilih langkah Mesir: 13 → 1, 4, 8', () => expect(soalPilihMesir(13, 24, Math.random).jawab).toBe('1, 4, 8'));
  it('pilih langkah Nikhilam: 97 × 98 → 95|06', () => expect(soalPilihNikhilam(97, 98, Math.random).jawab).toBe('95|06'));
});

describe('cocok dan diagnosis', () => {
  it('menerima titik/koma ribuan dan spasi', () => {
    const s = soalKisi(47, 23);
    for (const m of ['1081', '1.081', '1,081', ' 1 081 ']) expect(s.cocok(m), m).toBe(true);
    for (const m of ['1.08', '108', '10810', '']) expect(s.cocok(m), m).toBe(false);
  });
  it('Napier: angka ditempel', () => expect(soalNapier(472, 6).petunjuk!('244212')).toMatch(/ditempel/));
  it('dekat 100: kanan lupa dua angka', () => expect(soalDekat100(98, 97).petunjuk!('956')).toMatch(/dua angka/));
  it('dekat 100: simpanan lupa', () => expect(soalDekat100(88, 87).petunjuk!('7556')).toMatch(/Simpanan/));
  it('akhiran 5: angka depan dikali dirinya', () => expect(soalAkhiran(3, 5).petunjuk!('925')).toMatch(/dirinya sendiri/));
  it('×11: lupa simpan', () => expect(soalTrik(78, 11).petunjuk!('7158')).toMatch(/dua angka/));
  it('Mesir: semua baris dijumlah', () => expect(soalMesir(13, 24).petunjuk!(String(24 + 48 + 96 + 192))).toMatch(/Semua baris/));
  it('kisi: baris puluhan lupa digeser', () => expect(soalKisi(47, 23).petunjuk!(String(47 * 3 + 47 * 2))).toMatch(/digeser/));
});

describe('isian menolak masukan tidak valid', () => {
  const cases: [string, Record<string, string>][] = [
    ['mesir', { a: '', b: '24' }],
    ['mesir', { a: '0', b: '24' }],
    ['mesir', { a: '-3', b: '24' }],
    ['mesir', { a: '1000', b: '24' }],
    ['kisi', { a: '47', b: '5000' }],
    ['napier', { n: '472', r: '0' }],
    ['napier', { n: '472', r: '12' }],
    ['dekat-100', { a: '97', b: '103' }],
    ['dekat-100', { a: '50', b: '96' }],
    ['dekat-100', { a: '100', b: '96' }],
    ['akhiran-5', { a: '43', b: '48' }],
    ['akhiran-5', { a: '35', b: '45' }],
    ['akhiran-5', { a: '5', b: '5' }],
    ['trik-cepat', { n: '', p: '× 9' }],
    ['trik-cepat', { n: '0', p: '× 9' }],
    ['trik-cepat', { n: '12', p: '× 7' }],
  ];
  it.each(cases)('%s %o → pesan ramah', (id, v) => {
    const r = mode(id).isian!.buat(v);
    expect(typeof r).toBe('string');
    expect((r as string).length).toBeGreaterThan(10);
  });
  it('isian valid menghasilkan soal yang benar', () => {
    const s = mode('dekat-100').isian!.buat({ a: '103', b: '107' }) as Soal;
    expect(s.cocok('11021')).toBe(true);
    const t = mode('trik-cepat').isian!.buat({ n: '36', p: '× 25' }) as Soal;
    expect(t.cocok('900')).toBe(true);
  });
});
