import { describe, expect, it } from 'vitest';
import { soal } from './desimal-persen.ts';
import { bacaRupiah } from '../desimal-persen.ts';

const N = 200;
const angkaDi = (teks: string) => [...teks.matchAll(/Rp(\d{1,3}(?:\.\d{3})*)|(\d+(?:,\d+)?)/g)].map((m) => (m[1] ? bacaRupiah(m[1])! : Number(m[2].replace(',', '.'))));

describe('pembangkit soal desimal-persen', () => {
  for (const [kunci, buat] of Object.entries(soal)) {
    it(`${kunci}: jawaban benar diterima (${N}×)`, () => {
      for (let i = 0; i < N; i++) {
        const s = buat(Math.random);
        expect(s.tanya.length).toBeGreaterThan(5);
        expect(s.cocok(s.jawab), `${s.tanya} → ${s.jawab}`).toBe(true);
        if (s.pilihan) {
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
          for (const p of s.pilihan) if (p !== s.jawab) expect(s.cocok(p), `${s.tanya} pilihan ${p}`).toBe(false);
        } else if (s.jawab.startsWith('Rp')) {
          // Jawaban uang: angka polos tanpa titik ribuan juga diterima.
          const polos = s.jawab.replace(/^Rp/, '').replace(/\./g, '');
          expect(s.cocok(polos)).toBe(true);
          expect(s.cocok(s.jawab.replace(/^Rp/, ''))).toBe(true);
        } else if (s.jawab.endsWith('%')) {
          expect(s.cocok(s.jawab.slice(0, -1))).toBe(true);
        } else if (/^\d+,\d+$/.test(s.jawab)) {
          expect(s.cocok(s.jawab.replace(',', '.'))).toBe(true);
        }
        expect(s.cocok('abc')).toBe(false);
      }
    });
  }

  it('setiap unit punya minimal satu jenis soal jebakan', () => {
    const jebakan = (k: string) => Array.from({ length: 50 }, () => soal[k](Math.random).jebakan).some(Boolean);
    expect(jebakan('desimal-bandingkan')).toBe(true);
    expect(jebakan('desimal-dari-perseratus')).toBe(true);
    expect(jebakan('pecdes-jebakan')).toBe(true);
    expect(jebakan('opdes-kali')).toBe(true);
    expect(jebakan('persen-sisa-kuota')).toBe(true);
    expect(jebakan('tigabaju-penyusup')).toBe(true);
    expect(jebakan('persen-balik')).toBe(true);
    expect(jebakan('diskon-bertingkat')).toBe(true);
    expect(jebakan('diskon-naik-turun')).toBe(true);
  });
});

describe('cara penyelesaian', () => {
  for (const [kunci, buat] of Object.entries(soal)) {
    it(`${kunci}: setiap cara menyebut jawaban dan angkanya rapi`, () => {
      for (let i = 0; i < N; i++) {
        const s = buat(Math.random);
        for (const c of s.cara) {
          const teks = c.langkah.join(' ');
          expect(teks, `${s.tanya} → ${c.judul}`).toContain(s.jawab);
          expect(teks, `${s.tanya} → ${c.judul}`).not.toMatch(/NaN|undefined|Infinity|\d\.(\d{1,2}|\d{4,})(?!\d)/);
        }
      }
    });
  }
});

describe('kebenaran jawaban dihitung ulang', () => {
  it('desimal-bandingkan: jawaban memang lebih besar', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['desimal-bandingkan'](Math.random);
      const [x, y] = angkaDi(s.tanya);
      expect(Number(s.jawab.replace(',', '.'))).toBe(Math.max(x, y));
      const lain = s.pilihan!.find((p) => p !== s.jawab && p !== 'sama besar')!;
      expect(s.petunjuk!(lain)).toMatch(/lebih besar/);
    }
  });
  it('opdes-kali: 0,5 × 0,5 bukan 2,5', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['opdes-kali'](Math.random);
      const [x, y] = angkaDi(s.tanya);
      expect(s.cocok(String(Math.round(x * y * 100) / 100))).toBe(true);
      expect(s.cocok(String(Math.round(x * y * 1000) / 100))).toBe(false);
      expect(s.petunjuk!(String(Math.round(x * y * 1000) / 100))).not.toBeNull();
    }
  });
  it('diskon-bertingkat: bukan dijumlah', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['diskon-bertingkat'](Math.random);
      const [harga, d1, d2] = angkaDi(s.tanya);
      const benar = harga * (1 - d1 / 100) * (1 - d2 / 100);
      const salah = harga * (1 - (d1 + d2) / 100);
      expect(s.cocok(String(Math.round(benar)))).toBe(true);
      expect(s.cocok(String(Math.round(salah)))).toBe(false);
      expect(s.petunjuk!(String(Math.round(salah)))).not.toBeNull();
    }
  });
  it('diskon-naik-turun: tidak kembali semula', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['diskon-naik-turun'](Math.random);
      const [awal, p] = angkaDi(s.tanya);
      expect(s.cocok(String(Math.round(awal * (1 + p / 100) * (1 - p / 100))))).toBe(true);
      expect(s.cocok(String(awal))).toBe(false);
      expect(s.petunjuk!(String(awal))).not.toBeNull();
    }
  });
  it('bunga-tabungan: modal × (1 + r·t)', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['bunga-tabungan'](Math.random);
      const [modal, r, t] = angkaDi(s.tanya);
      expect(s.cocok(String(Math.round(modal * (1 + (r * t) / 100))))).toBe(true);
    }
  });
  it('pecdes-jebakan: 1/8 bukan 0,8', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['pecdes-jebakan'](Math.random);
      const m = s.tanya.match(/(\d+)\/(\d+) = (0,\d+)/)!;
      expect(s.cocok(String(Number(m[1]) / Number(m[2])))).toBe(true);
      expect(s.cocok(m[3])).toBe(false);
      expect(s.petunjuk!(m[3])).not.toBeNull();
    }
  });
  it('persen-dari dan persen-balik', () => {
    for (let i = 0; i < N; i++) {
      const s = soal['persen-dari'](Math.random);
      const [p, n] = angkaDi(s.tanya);
      expect(s.cocok(String((p * n) / 100))).toBe(true);
      const b = soal['persen-balik'](Math.random);
      const [q, bagian] = angkaDi(b.tanya);
      expect(b.cocok(String((bagian * 100) / q))).toBe(true);
    }
  });
});
