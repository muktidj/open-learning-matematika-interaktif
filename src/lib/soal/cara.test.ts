/**
 * Aturan "banyak cara" (SPEC F6) untuk SEMUA pembangkit soal dan mode Arena:
 * - 2–3 cara, judul unik dan tidak kosong, setiap cara punya langkah;
 * - cara-cara tidak boleh sama persis;
 * - soal cerita (kunci mengandung "cerita") punya `pahami`, dan langkah terakhir
 *   setiap cara diawali "Jadi,".
 * Jalankan satu bab saja: npx vitest run src/lib/soal/cara.test.ts -t "faktor"
 */
import { describe, expect, it } from 'vitest';
import type { Pembangkit, Soal } from './jenis.ts';
import { soal as dasar } from './dasar.ts';
import { soal as caraHitung } from './cara-hitung.ts';
import { soal as caraHitungLanjut } from './cara-hitung-lanjut.ts';
import { soal as faktor } from './faktor.ts';
import { soal as pecahan } from './pecahan.ts';
import { soal as desimalPersen } from './desimal-persen.ts';
import { soal as akar } from './akar.ts';
import { ARENA } from '../arena/index.ts';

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

export function periksaCara(s: Soal, cerita: boolean) {
  const konteks = `soal: ${s.tanya}`;
  expect(Array.isArray(s.cara), konteks).toBe(true);
  expect(s.cara.length, `${konteks} → butuh 2–3 cara`).toBeGreaterThanOrEqual(2);
  expect(s.cara.length, `${konteks} → maksimal 3 cara`).toBeLessThanOrEqual(3);
  const judul = s.cara.map((c) => c.judul.trim());
  judul.forEach((j) => expect(j.length, `${konteks} → judul cara kosong`).toBeGreaterThan(0));
  expect(new Set(judul).size, `${konteks} → judul cara kembar: ${judul.join(' | ')}`).toBe(judul.length);
  const isi = s.cara.map((c) => c.langkah.join('\n'));
  expect(new Set(isi).size, `${konteks} → ada cara yang isinya sama persis`).toBe(isi.length);
  for (const c of s.cara) {
    expect(c.langkah.length, `${konteks} → "${c.judul}" tanpa langkah`).toBeGreaterThan(0);
    c.langkah.forEach((l) => expect(l.trim().length, `${konteks} → langkah kosong di "${c.judul}"`).toBeGreaterThan(0));
  }
  expect((s as { langkah?: unknown }).langkah, `${konteks} → pakai cara[], bukan langkah[]`).toBeUndefined();
  if (cerita) {
    expect(s.pahami, `${konteks} → soal cerita butuh pahami`).toBeDefined();
    expect(s.pahami!.diketahui.length, konteks).toBeGreaterThan(0);
    expect(s.pahami!.ditanya.trim().length, konteks).toBeGreaterThan(0);
    for (const c of s.cara) expect(c.langkah.at(-1), `${konteks} → "${c.judul}" harus ditutup "Jadi, …"`).toMatch(/^Jadi,/);
  }
}

const BAB: Record<string, Record<string, Pembangkit>> = { dasar, caraHitung, caraHitungLanjut, faktor, pecahan, desimalPersen, akar };

for (const [bab, daftar] of Object.entries(BAB)) {
  describe(`cara ${bab}`, () => {
    for (const [kunci, buat] of Object.entries(daftar)) {
      it(`${bab}:${kunci}`, () => {
        const acak = benih(kunci.length * 7919);
        for (let i = 0; i < 60; i++) periksaCara(buat(acak), kunci.includes('cerita'));
      });
    }
  });
}

for (const bab of Object.values(ARENA)) {
  describe(`cara arena ${bab.id}`, () => {
    for (const m of bab.mode) {
      it(`arena ${bab.id}:${m.id}`, () => {
        const acak = benih(m.id.length * 104729);
        for (let i = 0; i < 100; i++) periksaCara(m.acak(acak), false);
        if (m.isian) {
          const s = m.isian.buat(m.isian.awal);
          expect(typeof s, 'contoh isian harus menghasilkan soal').toBe('object');
          periksaCara(s as Soal, false);
        }
      });
    }
  });
}
