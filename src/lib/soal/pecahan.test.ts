import { describe, expect, it } from 'vitest';
import { bacaBilangan } from '../matematika.ts';
import { KUNCI_PER_UNIT, soal } from './pecahan.ts';
import { PEMBANGKIT } from './index.ts';

const ULANG = 200;
/** Jawaban tampilan boleh berisi " (= 1 3/4)"; ambil bagian utamanya. */
const utama = (j: string) => j.split(' (')[0];

describe('pembangkit soal pecahan', () => {
  it('setiap unit punya ≥ 2 jenis soal dan ≥ 1 jenis yang bisa jadi jebakan', () => {
    for (const [unit, kunci] of Object.entries(KUNCI_PER_UNIT)) {
      expect(kunci.length, unit).toBeGreaterThanOrEqual(2);
      const adaJebakan = kunci.some((k) => Array.from({ length: 50 }, () => soal[k](Math.random)).some((s) => s.jebakan));
      expect(adaJebakan, unit).toBe(true);
    }
  });

  it('semua kunci terdaftar dan terpasang di index', () => {
    const terdaftar = Object.values(KUNCI_PER_UNIT).flat().sort();
    expect(Object.keys(soal).sort()).toEqual(terdaftar);
    for (const k of terdaftar) expect(PEMBANGKIT[k]).toBe(soal[k]);
  });

  for (const kunci of Object.keys(soal)) {
    it(`${kunci}: jawaban benar diterima (${ULANG}×)`, () => {
      for (let i = 0; i < ULANG; i++) {
        const s = soal[kunci](Math.random);
        expect(s.tanya.length).toBeGreaterThan(5);
        expect(s.cocok(utama(s.jawab)), `${s.tanya} → ${s.jawab}`).toBe(true);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
          // tepat satu pilihan yang benar
          expect(s.pilihan.filter((p) => s.cocok(p)).length, s.tanya).toBe(1);
        }
        if (s.jebakan) expect(s.petunjuk, kunci).toBeTypeOf('function');
      }
    });
  }

  it('operasi hitung dicek ulang dengan bilangan desimal', () => {
    const op: Record<string, (x: number, y: number) => number> = {
      '+': (x, y) => x + y,
      '−': (x, y) => x - y,
      '×': (x, y) => x * y,
      '÷': (x, y) => x / y,
    };
    for (const k of ['tambah-pecahan', 'tambah-jebakan', 'kurang-pecahan', 'kali-pecahan', 'bagi-pecahan']) {
      for (let i = 0; i < ULANG; i++) {
        const s = soal[k](Math.random);
        const m = s.tanya.match(/(\d+)\/(\d+) ([+−×÷]) (\d+)\/(\d+)/)!;
        const nilai = op[m[3]](Number(m[1]) / Number(m[2]), Number(m[4]) / Number(m[5]));
        expect(bacaBilangan(utama(s.jawab))).toBeCloseTo(nilai, 9);
        expect(nilai).toBeGreaterThan(0);
      }
    }
  });

  it('miskonsepsi dikenali dan ditolak', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['tambah-jebakan'](Math.random);
      const [, a, b, c, d] = s.tanya.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+)/)!.map(Number);
      const salah = `${a + c}/${b + d}`;
      expect(s.cocok(salah)).toBe(false);
      expect(s.petunjuk!(salah)).toBeTruthy();

      const t = soal['bagi-membesar'](Math.random);
      const [, n, k] = t.tanya.match(/(\d+) ÷ 1\/(\d+)/)!.map(Number);
      expect(t.cocok(String(n * k))).toBe(true);
      expect(t.cocok(`${n}/${k}`)).toBe(false);
      expect(t.petunjuk!(`${n}/${k}`)).toBeTruthy();

      const u = soal['banding-penyebut'](Math.random);
      const salahB = u.pilihan!.find((p) => p !== u.jawab && p !== 'sama besar')!;
      expect(u.petunjuk!(salahB)).toBeTruthy();
    }
  });

  it('menyederhanakan hanya menerima bentuk paling sederhana', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['sederhana-fpb'](Math.random);
      const [, p, q] = s.tanya.match(/(\d+)\/(\d+)/)!.map(Number);
      expect(s.cocok(`${p}/${q}`)).toBe(false);
      expect(s.petunjuk!(`${p}/${q}`)).toBeTruthy();
    }
  });

  it('pecahan campuran memeriksa bentuk', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['campuran-ke-biasa'](Math.random);
      const [, w, a, b] = s.tanya.match(/(\d+) (\d+)\/(\d+)/)!.map(Number);
      expect(s.cocok(`${w} ${a}/${b}`)).toBe(false); // harus bentuk a/b
      expect(s.cocok(`${2 * (w * b + a)}/${2 * b}`)).toBe(true); // senilai boleh
      expect(s.petunjuk!(`${w + a}/${b}`)).toBeTruthy();

      const t = soal['campuran-dari-biasa'](Math.random);
      expect(t.cocok(t.jawab.replace(/^(\d+) /, ''))).toBe(false);
    }
  });
});
