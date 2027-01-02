import { z } from 'zod';

export const FASE = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export const BAB = ['dasar', 'cara-hitung', 'faktor', 'pecahan', 'desimal-persen', 'akar', 'lanjut'] as const;
export const TOPIK = ['bilangan', 'aljabar', 'geometri', 'pengukuran', 'data', 'peluang'] as const;
export const STATUS = ['draf', 'ditinjau', 'terbit', 'segera'] as const;

const idUnit = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'id harus kebab-case');

/** Frontmatter satu unit materi. Lihat docs/SPEC.md §5. */
export const skemaUnit = z.object({
  id: idUnit,
  judul: z.string().min(1),
  ringkas: z.string().min(1),
  fase: z.enum(FASE),
  topik: z.enum(TOPIK),
  bab: z.enum(BAB),
  menit: z.number().int().positive().default(10),
  prasyarat: z.array(idUnit).default([]),
  mendukung: z.array(idUnit).default([]),
  penerapan: z.array(idUnit).default([]),
  status: z.enum(STATUS).default('draf'),
  /**
   * Kegunaan menguasai materi ini, dalam hidup sehari-hari maupun di matematika berikutnya.
   * Kalimat pendek yang diawali kata kerja, mis. "Menghitung diskon saat belanja".
   * Wajib 2–4 butir untuk unit yang bukan "segera" (diperiksa cek-graf).
   */
  kegunaan: z.array(z.string().min(1)).default([]),
  /** Urutan tampil di dalam bab (kecil = lebih awal). */
  urutan: z.number().default(100),
});

export type Unit = z.infer<typeof skemaUnit>;
export type Fase = (typeof FASE)[number];
export type Bab = (typeof BAB)[number];
