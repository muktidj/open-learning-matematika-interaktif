import type { BabArena } from './jenis.ts';
import { ARENA_DASAR } from './dasar.ts';
import { ARENA_CARA_HITUNG } from './cara-hitung.ts';
import { ARENA_FAKTOR } from './faktor.ts';
import { ARENA_PECAHAN } from './pecahan.ts';
import { ARENA_DESIMAL_PERSEN } from './desimal-persen.ts';
import { ARENA_AKAR } from './akar.ts';
import { ARENA_TANTANGAN } from './tantangan.ts';

/**
 * Semua arena latihan, sesuai urutan tampil. Kunci = id arena = id bab (kecuali 'tantangan').
 * Halamannya dibuat otomatis oleh src/pages/latihan/[id].astro.
 */
export const ARENA: Record<string, BabArena> = {
  dasar: ARENA_DASAR,
  'cara-hitung': ARENA_CARA_HITUNG,
  faktor: ARENA_FAKTOR,
  pecahan: ARENA_PECAHAN,
  'desimal-persen': ARENA_DESIMAL_PERSEN,
  akar: ARENA_AKAR,
  tantangan: ARENA_TANTANGAN,
};
