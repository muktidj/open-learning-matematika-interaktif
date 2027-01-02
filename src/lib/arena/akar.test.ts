import { describe, expect, it } from 'vitest';
import {
  MODE_AKAR,
  bacaBulat,
  rb,
  soalAkar,
  soalAkarTiga,
  soalAntara,
  soalDekat,
  soalKuadrat,
  soalLuasKeKeliling,
  soalLuasKeSisi,
  soalPangkatTiga,
  soalSederhana,
  soalSisiKeLuas,
} from './akar.ts';

const KX = { tokoh: 'Bu Sari', benda: 'kebun sayur', sat: 'm' as const, tepi: 'pagar bambu' };
const mode = (id: string) => MODE_AKAR.find((m) => m.id === id)!;

describe('setiap mode arena akar', () => {
  it('punya minimal 5 mode dengan id unik, penjelasan, dan 2–4 trik', () => {
    expect(MODE_AKAR.length).toBeGreaterThanOrEqual(5);
    expect(new Set(MODE_AKAR.map((m) => m.id)).size).toBe(MODE_AKAR.length);
    for (const m of MODE_AKAR) {
      expect(m.penjelasan.length).toBeGreaterThan(0);
      expect(m.trik!.length).toBeGreaterThanOrEqual(2);
      expect(m.trik!.length).toBeLessThanOrEqual(4);
    }
  });

  for (const m of MODE_AKAR) {
    it(`${m.id}: 300 soal acak, jawaban sendiri diterima dan ada di pilihan`, () => {
      for (let i = 0; i < 300; i++) {
        const s = m.acak(Math.random);
        expect(s.cocok(s.jawab), `${s.tanya} → ${s.jawab}`).toBe(true);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size, s.pilihan.join(' | ')).toBe(s.pilihan.length);
        }
        expect(s.cara.length).toBeGreaterThanOrEqual(2);
      }
    });
    it(`${m.id}: isian contoh menghasilkan soal`, () => {
      expect(typeof m.isian!.buat(m.isian!.awal)).toBe('object');
    });
  }

  it('kuadrat acak: jawaban = n²', () => {
    for (let i = 0; i < 200; i++) {
      const s = mode('kuadrat').acak(Math.random);
      const n = Number(s.tanya.match(/(\d+)²/)![1]);
      expect(bacaBulat(s.jawab)).toBe(n * n);
    }
  });
  it('akar acak: jawaban² = bilangan di dalam akar', () => {
    for (let i = 0; i < 200; i++) {
      const s = mode('akar').acak(Math.random);
      const n = bacaBulat(s.tanya.match(/√([\d.]+)/)![1])!;
      expect(Number(s.jawab) ** 2).toBe(n);
    }
  });
  it('kubik acak: jawaban benar', () => {
    for (let i = 0; i < 200; i++) {
      const s = mode('kubik').acak(Math.random);
      const akar = s.tanya.match(/∛([\d.]+)/);
      if (akar) expect(Number(s.jawab) ** 3).toBe(bacaBulat(akar[1]));
      else {
        const k = Number(s.tanya.match(/(\d+)³/)![1]);
        expect(bacaBulat(s.jawab)).toBe(k ** 3);
      }
    }
  });
  it('luas-sisi acak: soal cerita punya pahami dan setiap cara ditutup "Jadi, …"', () => {
    for (let i = 0; i < 200; i++) {
      const s = mode('luas-sisi').acak(Math.random);
      expect(s.pahami).toBeDefined();
      for (const c of s.cara) expect(c.langkah.at(-1)).toMatch(/^Jadi,/);
    }
  });
});

describe('jawaban untuk kasus tetap', () => {
  it.each([
    [35, '1225'],
    [43, '1849'],
    [48, '2304'],
    [100, '10.000'],
    [123, '15.129'],
    [7, '49'],
  ])('%i² = %s', (n, j) => expect(soalKuadrat(n).jawab).toBe(j));

  it.each([
    [1849, '43'],
    [3364, '58'],
    [10201, '101'],
    [144, '12'],
  ])('√%i = %s', (n, j) => expect(soalAkar(n).jawab).toBe(j));

  it('taksiran', () => {
    expect(soalAntara(55).jawab).toBe('7 dan 8');
    expect(soalAntara(850).jawab).toBe('29 dan 30');
    expect(soalDekat(55).jawab).toBe('7');
    expect(soalDekat(56).jawab).toBe('7'); // √56 ≈ 7,48
    expect(soalDekat(57).jawab).toBe('8'); // √57 ≈ 7,55
    expect(soalDekat(99).jawab).toBe('10');
  });

  it('pangkat tiga dan akar pangkat tiga', () => {
    expect(soalPangkatTiga(13).jawab).toBe('2197');
    expect(soalPangkatTiga(4).jawab).toBe('64');
    expect(soalAkarTiga(12167).jawab).toBe('23');
    expect(soalAkarTiga(64000).jawab).toBe('40');
    expect(soalAkarTiga(729).jawab).toBe('9');
  });

  it.each([
    [72, '6√2'],
    [200, '10√2'],
    [48, '4√3'],
    [60, '2√15'],
    [36, '6'],
  ])('√%i = %s', (n, j) => expect(soalSederhana(n).jawab).toBe(j));

  it('cerita luas ↔ sisi', () => {
    expect(soalLuasKeSisi(25, KX).jawab).toBe('25 m');
    expect(soalSisiKeLuas(14, KX).jawab).toBe('196 m²');
    expect(soalLuasKeKeliling(12, KX).jawab).toBe('48 m');
  });
});

describe('cocok menerima penulisan setara', () => {
  it('bilangan bulat dengan titik ribuan, spasi, dan satuan', () => {
    const s = soalKuadrat(123);
    for (const m of ['15129', '15.129', ' 15 129 ', '15129,0']) expect(s.cocok(m), m).toBe(true);
    expect(s.cocok('15,129')).toBe(false);
    expect(soalSisiKeLuas(14, KX).cocok('196 m²')).toBe(true);
    expect(soalSisiKeLuas(14, KX).cocok('196m2')).toBe(true);
    expect(soalLuasKeSisi(25, KX).cocok('25 m')).toBe(true);
  });
  it('bentuk akar', () => {
    const s = soalSederhana(72);
    for (const m of ['6√2', '6 √2', '6v2', '6 akar 2']) expect(s.cocok(m), m).toBe(true);
    expect(s.cocok('2√18')).toBe(false);
    expect(s.cocok('36√2')).toBe(false);
  });
  it('rb dan bacaBulat', () => {
    expect(rb(16900)).toBe('16.900');
    expect(rb(1225)).toBe('1225');
    expect(bacaBulat('1.225')).toBe(1225);
    expect(bacaBulat('1,5')).toBeNull();
    expect(bacaBulat('abc')).toBeNull();
  });
});

describe('diagnosis kesalahan', () => {
  it('kuadrat: n × 2', () => expect(soalKuadrat(13).petunjuk!('26')).toMatch(/bukan 13 × 2/));
  it('kuadrat: lupa 2ab', () => expect(soalKuadrat(43).petunjuk!('1609')).toMatch(/2 × 40 × 3/));
  it('kuadrat: trik akhiran 5 salah', () => expect(soalKuadrat(35).petunjuk!('925')).toMatch(/SESUDAHNYA/));
  it('akar: dibagi 2', () => expect(soalAkar(144).petunjuk!('72')).toMatch(/bukan dibagi 2/));
  it('akar: calon satuan yang lain', () => expect(soalAkar(1849).petunjuk!('47')).toMatch(/calon yang satunya/));
  it('taksiran: pilih n/2', () => expect(soalAntara(55).petunjuk!('27 dan 28')).toMatch(/bukan dibagi 2/));
  it('pangkat tiga: n × 3', () => expect(soalPangkatTiga(4).petunjuk!('12')).toMatch(/bukan 4 × 3/));
  it('akar pangkat tiga: tertukar dengan akar kuadrat', () => expect(soalAkarTiga(64).petunjuk!('8')).toMatch(/akar kuadrat/));
  it('bentuk akar: belum paling sederhana', () => expect(soalSederhana(72).petunjuk!('2√18')).toMatch(/masih bisa disederhanakan/));
  it('bentuk akar: faktor kuadrat tidak diakar', () => expect(soalSederhana(72).petunjuk!('36√2')).toMatch(/√36 = 6/));
  it('cerita: luas dibagi 4', () => expect(soalLuasKeSisi(8, KX).petunjuk!('16')).toMatch(/KELILING/));
  it('cerita: keliling tertukar satu sisi', () => expect(soalLuasKeKeliling(12, KX).petunjuk!('12')).toMatch(/SATU sisi/));
});

describe('isian menolak input tidak valid dengan pesan ramah', () => {
  const tolak: [string, Record<string, string>][] = [
    ['kuadrat', { n: '' }],
    ['kuadrat', { n: '0' }],
    ['kuadrat', { n: '-5' }],
    ['kuadrat', { n: '5000' }],
    ['akar', { n: '' }],
    ['akar', { n: '50' }],
    ['akar', { n: '1' }],
    ['akar', { n: '999999' }],
    ['taksir', { n: '49' }],
    ['taksir', { n: '2' }],
    ['taksir', { n: '' }],
    ['kubik', { o: 'akar pangkat tiga dari', n: '100' }],
    ['kubik', { o: 'akar pangkat tiga dari', n: '' }],
    ['kubik', { o: 'pangkat tiga dari', n: '0' }],
    ['kubik', { o: 'pangkat tiga dari', n: '500' }],
    ['sederhana', { n: '30' }],
    ['sederhana', { n: '0' }],
    ['sederhana', { n: '123456' }],
    ['luas-sisi', { L: '50' }],
    ['luas-sisi', { L: '' }],
  ];
  it.each(tolak)('%s %j', (id, v) => {
    const r = mode(id).isian!.buat(v);
    expect(typeof r).toBe('string');
    expect((r as string).length).toBeGreaterThan(5);
  });

  it('isian valid menghasilkan soal yang benar', () => {
    const k = mode('kubik').isian!.buat({ o: 'pangkat tiga dari', n: '5' });
    expect(typeof k === 'object' && k.jawab).toBe('125');
    const l = mode('luas-sisi').isian!.buat({ L: '625' });
    expect(typeof l === 'object' && l.jawab).toBe('25 m');
    const t = mode('taksir').isian!.buat({ n: '55' });
    expect(typeof t === 'object' && t.pilihan).toContain('7 dan 8');
  });
});
