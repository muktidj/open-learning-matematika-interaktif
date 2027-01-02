import { describe, expect, it } from 'vitest';
import { adalahPrima, daftarFaktor, faktorisasiPrima } from '../matematika.ts';
import { soal } from './faktor.ts';
import type { Soal } from './jenis.ts';

const ULANG = 200;
const angka = (t: string) => (t.match(/\d+/g) ?? []).map(Number);
/** Jawaban seperti yang diketik siswa: buang satuan di belakang angka. */
const ketik = (s: Soal) => (s.pilihan ? s.jawab : s.jawab.replace(/ (menit|hampers)$/, ''));

describe('pembangkit soal bab faktor', () => {
  const kunci = ['kpk', 'kpk-cerita', 'kelipatan-ke', 'kelipatan-cek', 'kelipatan-terbalik', 'faktor-banyak', 'faktor-pasangan', 'faktor-pilih',
    'prima-ya-tidak', 'prima-jebakan', 'prima-hitung', 'faktorisasi-pilih', 'faktorisasi-pangkat', 'faktorisasi-hasil', 'fpb', 'fpb-cerita', 'fpb-atau-kpk'];

  it('semua kunci ada', () => {
    for (const k of kunci) expect(soal[k], k).toBeTypeOf('function');
  });

  it.each(kunci)('%s: jawaban benar diterima, pilihan valid, tanpa petunjuk salah', (k) => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal[k](Math.random);
      expect(s.cocok(ketik(s)), `${s.tanya} → ${s.jawab}`).toBe(true);
      expect(s.petunjuk?.(ketik(s)) ?? null).toBeNull();
      if (s.pilihan) {
        expect(s.pilihan).toContain(s.jawab);
        expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
        expect(s.pilihan.length).toBeGreaterThanOrEqual(2);
        expect(s.pilihan.filter((p) => s.cocok(p))).toEqual([s.jawab]);
      }
    }
  });

  it('kpk: kelipatan bersama terkecil', () => {
    for (const k of ['kpk', 'kpk-cerita']) for (let i = 0; i < ULANG; i++) {
      const s = soal[k](Math.random);
      const [a, b] = angka(s.tanya);
      const x = angka(s.jawab)[0];
      expect(x % a).toBe(0);
      expect(x % b).toBe(0);
      for (let y = 1; y < x; y++) expect(y % a === 0 && y % b === 0).toBe(false);
      expect(s.cocok(String(a * b))).toBe(x === a * b);
    }
  });

  it('fpb: faktor bersama terbesar', () => {
    for (const k of ['fpb', 'fpb-cerita']) for (let i = 0; i < ULANG; i++) {
      const s = soal[k](Math.random);
      const [a, b] = angka(s.tanya);
      const g = angka(s.jawab)[0];
      expect(a % g).toBe(0);
      expect(b % g).toBe(0);
      for (let y = g + 1; y <= Math.min(a, b); y++) expect(a % y === 0 && b % y === 0).toBe(false);
    }
  });

  it('prima: sesuai cek manual', () => {
    for (const k of ['prima-ya-tidak', 'prima-jebakan']) for (let i = 0; i < ULANG; i++) {
      const s = soal[k](Math.random);
      const [n] = angka(s.tanya);
      const banyakFaktor = Array.from({ length: n }, (_, j) => j + 1).filter((d) => n % d === 0).length;
      expect(s.jawab).toBe(banyakFaktor === 2 ? 'Ya' : 'Tidak');
    }
    const s = soal['prima-hitung'](() => 0); // batas 10
    expect(s.jawab).toBe('4');
    expect(s.petunjuk?.('5')).toMatch(/1 bukan/);
  });

  it('faktor-banyak sesuai daftar faktor', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['faktor-banyak'](Math.random);
      const [n] = angka(s.tanya);
      expect(Number(s.jawab)).toBe(daftarFaktor(n).length);
    }
  });

  it('faktorisasi: hasil kali faktor prima = n', () => {
    const sup: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
    const nilai = (t: string) =>
      t.split(' × ').reduce((h, bag) => {
        const m = bag.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/)!;
        const e = m[2] ? Number([...m[2]].map((c) => sup[c]).join('')) : 1;
        return h * Number(m[1]) ** e;
      }, 1);
    for (let i = 0; i < ULANG; i++) {
      const s = soal['faktorisasi-pilih'](Math.random);
      const [n] = angka(s.tanya);
      expect(nilai(s.jawab)).toBe(n);
      expect(s.jawab.split(' × ').every((b) => adalahPrima(Number(b.match(/^\d+/)![0])))).toBe(true);
      const h = soal['faktorisasi-hasil'](Math.random);
      expect(nilai(h.tanya.match(/primanya (.*)\?/)![1])).toBe(Number(h.jawab));
      const p = soal['faktorisasi-pangkat'](Math.random);
      const [m, prima] = angka(p.tanya);
      expect(faktorisasiPrima(m).filter((x) => x === prima).length).toBe(Number(p.jawab));
    }
  });

  it('setiap cara sampai pada jawaban yang sama', () => {
    for (const k of kunci) for (let i = 0; i < ULANG; i++) {
      const s = soal[k](Math.random);
      for (const c of s.cara) {
        const teks = c.langkah.join('\n');
        if (s.pilihan) {
          if (!['Ya', 'Tidak'].includes(s.jawab)) expect(teks, `${k} "${c.judul}": ${s.tanya}`).toContain(s.jawab);
        } else {
          const x = angka(s.jawab)[0];
          expect(angka(c.langkah.at(-1)!), `${k} "${c.judul}": ${s.tanya}`).toContain(x);
        }
      }
    }
  });
});
