import type { Pembangkit, Soal } from '../soal/jenis.ts';

/** Satu bagian formulir "isi soal sendiri". */
export type BagianIsian =
  | { jenis: 'pecahan'; atas: string; bawah: string; utuh?: string; label?: string }
  | { jenis: 'angka'; id: string; label: string }
  | { jenis: 'tanda'; id: string; pilihan: string[] }
  | { jenis: 'teks'; teks: string };

/** Satu jenis soal di Arena latihan. */
export interface ModeArena {
  id: string;
  nama: string;
  /** Penjelasan singkat + contoh. Teks biasa; "a/b" tampil bertumpuk. */
  penjelasan: string[];
  /** Tips & trik menghitung cepat untuk mode ini (opsional). Teks biasa; "a/b" tampil bertumpuk. */
  trik?: string[];
  acak: Pembangkit;
  isian?: {
    bagian: BagianIsian[];
    awal: Record<string, string>;
    /** Buat soal dari isian siswa, atau kembalikan pesan kesalahan yang ramah. */
    buat: (nilai: Record<string, string>) => Soal | string;
  };
}

export interface BabArena {
  /** Sama dengan id bab (lihat src/lib/bab.ts), atau 'tantangan' untuk arena lintas bab. */
  id: string;
  judul: string;
  ajakan: string;
  /** Warna CSS arena, mis. "var(--bab-faktor)". */
  warna: string;
  mode: ModeArena[];
}

/** Bilangan bulat dari isian ("" → NaN). */
export const angka = (v: Record<string, string>, id: string) => (v[id] === undefined || v[id] === '' ? NaN : Math.round(Number(v[id])));

/** Baca jawaban kotak: "w a/b", "a/b", atau "w". */
export function bacaKotak(m: string): { w: number; a: number; b: number } | null {
  const t = m.trim();
  let r = t.match(/^(\d+) (\d+)\/(\d+)$/);
  if (r) return { w: +r[1], a: +r[2], b: +r[3] };
  r = t.match(/^(\d+)\/(\d+)$/);
  if (r) return { w: 0, a: +r[1], b: +r[2] };
  r = t.match(/^(\d+)$/);
  if (r) return { w: +r[1], a: 0, b: 1 };
  return null;
}
