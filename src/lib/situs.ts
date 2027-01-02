import { ARENA } from './arena/index.ts';

/** Pengaturan situs yang mungkin perlu diubah pemilik proyek. */

/** Repositori GitHub (pemilik/nama). Dipakai untuk tautan saran, Issue, dan Discussions. */
export const REPO = 'muktidj/open-learning-matematika-interaktif';

/**
 * Supabase untuk wadah saran (lihat .env.example dan docs/SUPABASE.md).
 * Bila kosong, formulir di /saran/ diganti ajakan lewat GitHub.
 */
export const SUPABASE = {
  url: import.meta.env.PUBLIC_SUPABASE_URL ?? '',
  kunci: import.meta.env.PUBLIC_SUPABASE_KEY ?? '',
};

/** Bab yang punya Arena latihan (berisi mode) → id arena (lihat src/lib/arena/index.ts). */
export const ARENA_BAB: Record<string, string> = Object.fromEntries(
  Object.values(ARENA)
    .filter((a) => a.id !== 'tantangan' && a.mode.length > 0)
    .map((a) => [a.id, a.id]),
);
