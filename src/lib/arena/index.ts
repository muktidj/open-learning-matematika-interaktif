import type { BabArena } from './jenis.ts';
import { ARENA_PECAHAN } from './pecahan.ts';

/** Semua arena latihan. Tambah bab baru di sini, lalu buat halaman src/pages/latihan/<id>.astro. */
export const ARENA: Record<string, BabArena> = {
  pecahan: ARENA_PECAHAN,
};
