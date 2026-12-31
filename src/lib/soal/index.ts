import type { Pembangkit } from './jenis.ts';
import { soal as dasar } from './dasar.ts';
import { soal as caraHitung } from './cara-hitung.ts';
import { soal as caraHitungLanjut } from './cara-hitung-lanjut.ts';
import { soal as faktor } from './faktor.ts';
import { soal as pecahan } from './pecahan.ts';
import { soal as desimalPersen } from './desimal-persen.ts';
import { soal as akar } from './akar.ts';

/** Semua pembangkit soal. Kunci harus unik di seluruh bab. */
export const PEMBANGKIT: Record<string, Pembangkit> = {
  ...dasar,
  ...caraHitung,
  ...caraHitungLanjut,
  ...faktor,
  ...pecahan,
  ...desimalPersen,
  ...akar,
};
