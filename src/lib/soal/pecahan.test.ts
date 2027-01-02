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

  it('kunci baru menerima jawaban dalam format kotak', () => {
    for (let i = 0; i < ULANG; i++) {
      // pecahan dari bilangan: "w"
      for (const k of ['dari-bilangan', 'dari-bilangan-cerita', 'dari-bilangan-jebakan']) {
        const s = soal[k](Math.random);
        expect(s.masukan).toBe('angka');
        expect(s.jawab).toMatch(/^\d+$/);
        expect(s.cocok(s.jawab)).toBe(true);
      }
      // penyebut tetap: kotak mengirim "x/L"
      for (const k of ['senilai-pembilang', 'samakan-pembilang']) {
        const s = soal[k](Math.random);
        expect(s.masukan).toBe('pecahan');
        const L = s.penyebutTetap!;
        const [x, q] = s.jawab.split('/').map(Number);
        expect(q).toBe(L);
        expect(s.cocok(`${x}/${L}`)).toBe(true);
        expect(s.cocok(String(x))).toBe(true);
        expect(s.cocok(`${x + 1}/${L}`)).toBe(false);
      }
    }
  });

  it('pecahan dari bilangan: nilai benar dan diagnosis miskonsepsi', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['dari-bilangan'](Math.random);
      const [, a, b, N] = s.tanya.match(/(\d+)\/(\d+) dari (\d+)/)!.map(Number);
      expect(N % b).toBe(0);
      expect(Number(s.jawab)).toBe((a * N) / b);
      expect(s.cocok(String(N * a))).toBe(false);
      expect(s.petunjuk!(String(N * a))).toMatch(/penyebut/);
      if (a > 1) expect(s.petunjuk!(String(N / b))).toMatch(/SATU bagian/);
      const tukar = (N * b) / a;
      if (tukar !== N * a && tukar !== (a * N) / b) expect(s.petunjuk!(String(tukar))).toBeTruthy();

      const j = soal['dari-bilangan-jebakan'](Math.random);
      expect(j.jebakan).toBe(true);
      const [, ja, jb, jN] = j.tanya.match(/(\d+)\/(\d+) dari (\d+)/)!.map(Number);
      expect(ja).toBeGreaterThan(1);
      expect(Number(j.jawab)).toBe((ja * jN) / jb);
      expect(j.cocok(String(jN / ja))).toBe(false);
      expect(j.petunjuk!(String(jN / ja))).toMatch(/pembilang/);

      const c = soal['dari-bilangan-cerita'](Math.random);
      const n = Number(c.jawab);
      expect(c.cocok(n.toLocaleString('id-ID'))).toBe(true);
      expect(c.cocok('Rp' + n.toLocaleString('id-ID'))).toBe(true);
    }
  });

  it('hitung campuran: nilai benar, hanya bentuk paling sederhana, diagnosis', () => {
    const op: Record<string, (x: number, y: number) => number> = {
      '+': (x, y) => x + y,
      '−': (x, y) => x - y,
      '×': (x, y) => x * y,
      '÷': (x, y) => x / y,
    };
    for (let i = 0; i < ULANG; i++) {
      const s = soal['campuran-hitung'](Math.random);
      expect(s.masukan).toBe('campuran');
      const m = s.tanya.match(/(\d+) (\d+)\/(\d+) ([+−×÷]) (\d+) (\d+)\/(\d+)/)!;
      const [w1, a1, b1, w2, a2, b2] = [m[1], m[2], m[3], m[5], m[6], m[7]].map(Number);
      const nilai = op[m[4]](w1 + a1 / b1, w2 + a2 / b2);
      expect(nilai).toBeGreaterThan(0);
      expect(bacaBilangan(utama(s.jawab))).toBeCloseTo(nilai, 9);
      // bentuk biasa paling sederhana juga diterima
      const biasa = s.jawab.match(/\(= (\d+\/\d+)\)/)?.[1];
      if (biasa) expect(s.cocok(biasa)).toBe(true);
      // belum sederhana: ditolak tapi dapat petunjuk khusus
      const u = utama(s.jawab);
      const [pp, qq] = biasa ? biasa.split('/').map(Number) : u.includes('/') ? u.split('/').map(Number) : [Number(u), 1];
      const belum = `${pp * 2}/${qq * 2}`;
      expect(s.cocok(belum)).toBe(false);
      expect(s.petunjuk!(belum)).toMatch(/disederhanakan/);
      expect(s.jebakan).toBe(m[4] === '×' || m[4] === '÷');
      if (m[4] === '×') {
        const pisah = w1 * w2 + (a1 * a2) / (b1 * b2);
        const teks = `${w1 * w2 * b1 * b2 + a1 * a2}/${b1 * b2}`;
        if (Math.abs(pisah - nilai) > 1e-9) expect(s.petunjuk!(teks)).toMatch(/terpisah/);
      }
    }
  });

  it('campuran → biasa: diagnosis angka ditempel dan lupa tambah pembilang', () => {
    for (let i = 0; i < ULANG; i++) {
      const s = soal['campuran-ke-biasa'](Math.random);
      const [, w, a, b] = s.tanya.match(/(\d+) (\d+)\/(\d+)/)!.map(Number);
      const tempel = Number(`${w}${a}`);
      if (tempel !== w * b + a) expect(s.petunjuk!(`${tempel}/${b}`)).toBeTruthy();
      expect(s.petunjuk!(`${w * b}/${b}`)).toBeTruthy();
    }
  });

  it('pembangkit hitung punya cara dan masukan kotak', () => {
    const hitungan = [
      'tambah-pecahan', 'tambah-jebakan', 'kurang-pecahan', 'tambah-cerita', 'kali-pecahan', 'kali-cerita',
      'bagi-pecahan', 'bagi-membesar', 'bagi-cerita', 'samakan-kpk', 'samakan-pembilang', 'senilai-pembilang',
      'sederhana-fpb', 'sederhana-cerita', 'campuran-ke-biasa', 'campuran-dari-biasa', 'campuran-hitung',
      'dari-bilangan', 'dari-bilangan-cerita', 'dari-bilangan-jebakan',
    ];
    for (const k of hitungan) {
      for (let i = 0; i < 50; i++) {
        const s = soal[k](Math.random);
        expect(s.cara.length, k).toBeGreaterThanOrEqual(2);
        for (const c of s.cara) for (const l of c.langkah) expect(l.length, k).toBeGreaterThan(5);
        expect(s.masukan, k).toBeDefined();
      }
    }
    // Soal pilihan ganda tetap tanpa kotak khusus.
    for (const k of Object.keys(soal)) {
      const s = soal[k](Math.random);
      if (s.pilihan) expect(s.masukan, k).toBeUndefined();
    }
  });
});
