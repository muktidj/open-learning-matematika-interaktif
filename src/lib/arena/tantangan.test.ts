import { describe, expect, it } from 'vitest';
import type { Soal } from '../soal/jenis.ts';
import {
  MODE_TANTANGAN,
  PILIHAN_PQ,
  buatDeret,
  nilaiKetik,
  soalCampuran,
  soalDeret,
  soalDiskonGanda,
  soalHargaBeli,
  soalKerja,
  soalPangkat,
  soalPersenTukar,
  soalRataKecepatan,
  soalRataRata,
  soalUbahBersih,
  soalWaktuTempuh,
  soalXKuadrat,
  soalXLebih,
  taksirAkar,
  taksirBagi,
  ubahBersih,
} from './tantangan.ts';

/** Pembangkit acak yang bisa diulang (mulberry32). */
function benih(n: number) {
  let t = n >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const tetap = () => 0.5;

/** Aturan banyak cara (sama dengan src/lib/soal/cara.test.ts, disalin agar tes itu tidak ikut terjalankan). */
function periksaCara(s: Soal, cerita: boolean) {
  expect(s.cara.length, s.tanya).toBeGreaterThanOrEqual(2);
  expect(s.cara.length, s.tanya).toBeLessThanOrEqual(3);
  expect(new Set(s.cara.map((c) => c.judul.trim())).size, s.tanya).toBe(s.cara.length);
  expect(new Set(s.cara.map((c) => c.langkah.join('\n'))).size, s.tanya).toBe(s.cara.length);
  for (const c of s.cara) c.langkah.forEach((l) => expect(l.trim().length, `${s.tanya} / ${c.judul}`).toBeGreaterThan(0));
  if (cerita) {
    expect(s.pahami, s.tanya).toBeDefined();
    for (const c of s.cara) expect(c.langkah.at(-1), `${s.tanya} / ${c.judul}`).toMatch(/^Jadi,/);
  }
}
const mode = (id: string) => MODE_TANTANGAN.find((m) => m.id === id)!;
const NAMA_TES = /\b(TIU|CPNS|SKD|UTBK|SNBT|psikotes|TPA)\b/i;

describe('arena tantangan: semua mode', () => {
  it('punya minimal 6 mode dengan id unik, penjelasan, dan 3–5 trik', () => {
    expect(MODE_TANTANGAN.length).toBeGreaterThanOrEqual(6);
    expect(new Set(MODE_TANTANGAN.map((m) => m.id)).size).toBe(MODE_TANTANGAN.length);
    for (const m of MODE_TANTANGAN) {
      expect(m.penjelasan.length).toBeGreaterThan(0);
      expect(m.trik?.length ?? 0).toBeGreaterThanOrEqual(3);
      expect(m.trik!.length).toBeLessThanOrEqual(5);
    }
  });

  for (const m of MODE_TANTANGAN) {
    it(`${m.id}: jawaban lolos cocok sendiri, pilihan valid, ada cara "Trik"`, () => {
      const acak = benih(m.id.length * 31337);
      for (let i = 0; i < 300; i++) {
        const s = m.acak(acak);
        const ketik = s.jawab;
        expect(s.cocok(ketik), `${s.tanya} → ${s.jawab}`).toBe(true);
        expect(s.petunjuk?.(ketik) ?? null, s.tanya).toBeNull();
        expect(s.cara.some((c) => c.judul.startsWith('Trik')), `${s.tanya}: butuh cara "Trik…"`).toBe(true);
        periksaCara(s, m.id.includes('cerita'));
        const teks = [s.tanya, s.penjelasan, ...s.cara.flatMap((c) => [c.judul, ...c.langkah])].join(' ');
        expect(teks).not.toMatch(NAMA_TES);
        expect(teks).not.toMatch(/NaN|undefined|Infinity/);
        if (s.pilihan) {
          expect(s.pilihan.length).toBeGreaterThanOrEqual(4);
          expect(s.pilihan.length).toBeLessThanOrEqual(5);
          expect(s.pilihan).toContain(s.jawab);
          expect(new Set(s.pilihan).size).toBe(s.pilihan.length);
          expect(s.pilihan.filter((p) => s.cocok(p)), s.tanya).toEqual([s.jawab]);
        }
      }
    });
  }

  it('tidak menyebut nama tes di teks mode dan ajakan', () => {
    for (const m of MODE_TANTANGAN) expect([m.nama, ...m.penjelasan, ...(m.trik ?? [])].join(' ')).not.toMatch(NAMA_TES);
  });
});

describe('arena tantangan: nilai tetap', () => {
  it('hitung campuran: 0,25 × 48 + 3/8 × 64 − 12,5% dari 80 = 26', () => {
    const s = soalCampuran(tetap, [
      { a: 1, b: 4, n: 48, bentuk: 'desimal', tanda: 1 },
      { a: 3, b: 8, n: 64, bentuk: 'pecahan', tanda: 1 },
      { a: 1, b: 8, n: 80, bentuk: 'persen', tanda: -1 },
    ]);
    expect(s.tanya).toBe('Hitung: 0,25 × 48 + 3/8 × 64 − 12,5% dari 80 = ?');
    expect(s.jawab).toBe('26');
    expect(s.petunjuk!('46')).toMatch(/tanda kurang/);
  });

  it('bandingkan P dan Q', () => {
    expect(soalPersenTukar(24, 50, 24).jawab).toBe(PILIHAN_PQ['=']);
    expect(soalPersenTukar(20, 30, 30).jawab).toBe(PILIHAN_PQ['<']); // 6 vs 9
    expect(soalPangkat(2, 10, 10, 3).jawab).toBe(PILIHAN_PQ['>']); // 1024 > 1000
    expect(soalPangkat(2, 6, 8, 2).jawab).toBe(PILIHAN_PQ['=']);
    expect(soalXKuadrat(4, 3).jawab).toBe(PILIHAN_PQ['?']);
    expect(soalXKuadrat(4, 4).jawab).toBe(PILIHAN_PQ['?']);
    expect(soalXKuadrat(4, 5).jawab).toBe(PILIHAN_PQ['<']);
    expect(soalXKuadrat(4, -5).jawab).toBe(PILIHAN_PQ['>']);
    expect(soalXLebih(3, 3).jawab).toBe(PILIHAN_PQ['?']); // x = 3 → sama
    expect(soalXLebih(3, 4).jawab).toBe(PILIHAN_PQ['>']);
    expect(soalXKuadrat(4, 3).petunjuk!(PILIHAN_PQ['>'])).toMatch(/−4/);
  });

  it('deret angka', () => {
    expect(soalDeret(buatDeret('tetap', { a: 3, d: 5 }), 5).jawab).toBe('28');
    expect(soalDeret(buatDeret('kali', { a: 2, r: 3 }), 5).jawab).toBe('486');
    expect(soalDeret(buatDeret('kali', { a: 96, r: -2 }), 5).jawab).toBe('3');
    const bt = buatDeret('bertingkat', { a: 3, d: 2, c: 2 });
    expect(bt.u).toEqual([3, 5, 9, 15, 23, 33]);
    expect(soalDeret(bt, 5).petunjuk!('31')).toMatch(/tidak tetap/);
    const sl = buatDeret('selang', { a: 1, d1: 2, b: 10, d2: 5 });
    expect(sl.u).toEqual([1, 10, 3, 15, 5, 20, 7]);
    expect(soalDeret(sl, 3).jawab).toBe('15');
    expect(soalDeret(buatDeret('kuadrat', { s: 2, c: 1 }), 5).jawab).toBe('50');
    expect(soalDeret(buatDeret('prima', { mulai: 3 }), 2).jawab).toBe('13');
    expect(soalDeret(buatDeret('prima', { mulai: 3 }), 2).petunjuk!('12')).toMatch(/bukan prima/);
  });

  it('persen bertingkat', () => {
    expect(ubahBersih(1, 20, -1, 20)).toBeCloseTo(-4);
    expect(ubahBersih(1, 10, 1, 10)).toBeCloseTo(21);
    expect(soalUbahBersih(tetap, 1, 20, -1, 20).jawab).toBe('turun 4%');
    expect(soalUbahBersih(tetap, 1, 20, -1, 20).petunjuk!('tidak berubah')).toMatch(/langsung dijumlah/);
    expect(soalDiskonGanda(tetap, 20, 10, null).jawab).toBe('28%');
    expect(soalDiskonGanda(tetap, 20, 10, 200000).jawab).toBe('Rp144.000');
    expect(soalDiskonGanda(tetap, 20, 10, 200000).cocok('144.000')).toBe(true);
  });

  it('taksiran', () => {
    expect(taksirBagi(200, -2, 0.5, -0.01).R).toBe(400); // 198 ÷ 0,49
    expect(taksirAkar(80).R).toBe(9);
  });

  it('soal cerita', () => {
    expect(soalKerja(tetap, 6, 3).jawab).toBe('2 hari');
    expect(soalKerja(tetap, 12, 6).jawab).toBe('4 hari');
    expect(soalKerja(tetap, 4, 6).jawab).toBe('2 2/5 hari');
    expect(soalRataRata(tetap, 4, 75, 78).jawab).toBe('90');
    expect(soalRataKecepatan(tetap, 40, 60).jawab).toBe('48 km/jam');
    expect(soalRataKecepatan(tetap, 40, 60).petunjuk!('50 km/jam')).toMatch(/rata-rata/);
    expect(soalWaktuTempuh(tetap, 60, 150).jawab).toBe('2 jam 30 menit');
    expect(soalHargaBeli(tetap, 100000, 20).jawab).toBe('Rp100.000');
  });

  it('nilaiKetik menerima penulisan setara', () => {
    expect(nilaiKetik('1.200')).toBe(1200);
    expect(nilaiKetik('0,5')).toBe(0.5);
    expect(nilaiKetik('0.5')).toBe(0.5);
    expect(nilaiKetik(' 2 2/5 ')).toBeCloseTo(2.4);
    expect(nilaiKetik('Rp 96.000')).toBe(96000);
  });
});

describe('arena tantangan: isi soal sendiri', () => {
  const buat = (id: string, v: Record<string, string>) => mode(id).isian!.buat(v);

  it('persen bertingkat: contoh awal jadi soal, input tidak valid ditolak dengan pesan', () => {
    const s = buat('persen', mode('persen').isian!.awal) as Soal;
    expect(s.jawab).toBe('turun 4%');
    expect(typeof buat('persen', { t1: 'naik', a: '', t2: 'turun', b: '20' })).toBe('string');
    expect(typeof buat('persen', { t1: 'naik', a: '0', t2: 'turun', b: '20' })).toBe('string');
    expect(typeof buat('persen', { t1: 'naik', a: '20', t2: 'turun', b: '150' })).toBe('string');
    expect(typeof buat('persen', { t1: 'naik', a: '99999', t2: 'turun', b: '10' })).toBe('string');
    expect(typeof buat('persen', { t1: 'naik', a: '-5', t2: 'turun', b: '10' })).toBe('string');
    const t = buat('persen', { t1: 'naik', a: '15', t2: 'naik', b: '15' }) as Soal;
    expect(t.jawab).toBe('naik 32,25%');
  });

  it('pekerjaan bersama: contoh awal jadi soal, input tidak valid ditolak dengan pesan', () => {
    expect((buat('cerita', { a: '6', b: '3' }) as Soal).jawab).toBe('2 hari');
    expect((buat('cerita', { a: '7', b: '3' }) as Soal).jawab).toBe('2 1/10 hari');
    expect(typeof buat('cerita', { a: '', b: '3' })).toBe('string');
    expect(typeof buat('cerita', { a: '0', b: '3' })).toBe('string');
    expect(typeof buat('cerita', { a: '1000', b: '3' })).toBe('string');
    const s = buat('cerita', { a: '10', b: '15' }) as Soal;
    periksaCara(s, true);
    expect(s.cocok(s.jawab)).toBe(true);
  });
});
