/** Pengaturan situs yang mungkin perlu diubah pemilik proyek. */

/** Repositori GitHub (pemilik/nama). Dipakai untuk tautan saran, Issue, dan Discussions. */
export const REPO = 'muktidj/open-learning-matematika-interaktif';

/**
 * Formulir saran TANPA akun (mis. Google Form atau Tally) untuk siswa, orang tua, dan guru.
 * Kosongkan bila belum ada; kartu "tanpa akun" di /saran/ akan disembunyikan.
 * Contoh: 'https://forms.gle/xxxxxxxx'
 */
export const URL_FORMULIR = '';

/** Bab yang punya Arena latihan → id arena (lihat src/lib/arena/index.ts). */
export const ARENA_BAB: Record<string, string> = { pecahan: 'pecahan' };
