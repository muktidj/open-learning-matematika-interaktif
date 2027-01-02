import { bacaBilangan } from '../matematika.ts';

/** Satu cara menyelesaikan soal. Teks biasa; "a/b" dan "w a/b" tampil bertumpuk. */
export interface Cara {
  /** Judul pendek, mis. "Samakan penyebut (KPK)" atau "Kali silang". */
  judul: string;
  langkah: string[];
}

/** Untuk soal cerita: ringkasan sebelum menghitung. */
export interface Pahami {
  diketahui: string[];
  ditanya: string;
}

/** Satu soal latihan. Dibuat oleh sebuah Pembangkit setiap kali latihan dimulai. */
export interface Soal {
  /** Pertanyaan. Teks biasa; boleh memakai "a/b" untuk pecahan. */
  tanya: string;
  /** Jawaban benar seperti yang ditampilkan ke siswa. */
  jawab: string;
  /** true bila masukan siswa benar. */
  cocok: (masukan: string) => boolean;
  /** Umpan balik khusus untuk jawaban salah tertentu (miskonsepsi). null = pakai umpan balik umum. */
  petunjuk?: (masukan: string) => string | null;
  /** Penjelasan singkat setelah menjawab (benar maupun salah). */
  penjelasan: string;
  /** Bila diisi, soal tampil sebagai pilihan ganda. */
  pilihan?: string[];
  /** Tandai sebagai soal jebakan miskonsepsi. */
  jebakan?: boolean;
  /** Contoh format jawaban, mis. "contoh: 3/4". */
  format?: string;
  /**
   * Bentuk kotak jawaban (bawaan 'teks'). Jawaban dari kotak tetap dikirim ke `cocok()` sebagai teks:
   * - 'pecahan'  → "a/b"   (kotak pembilang + penyebut)
   * - 'campuran' → "w a/b", "a/b" bila utuh kosong, atau "w" bila pecahan kosong
   * - 'angka'    → "12"    (satu kotak angka)
   */
  masukan?: 'teks' | 'pecahan' | 'campuran' | 'angka';
  /** Untuk masukan 'pecahan': penyebut yang sudah ditentukan (kotak penyebut terisi dan terkunci). */
  penyebutTetap?: number;
  /**
   * 2–3 cara penyelesaian yang berbeda jalannya, tampil sebagai tab setelah menjawab.
   * Cara 1 = cara yang diajarkan di unit. Lihat SPEC F6.
   */
  cara: Cara[];
  /** Wajib untuk soal cerita: Diketahui/Ditanya. Langkah terakhir tiap cara diawali "Jadi, …". */
  pahami?: Pahami;
}

/** Fungsi pembuat soal. `acak` menghasilkan bilangan di [0,1). */
export type Pembangkit = (acak: () => number) => Soal;

const EPS = 1e-9;

/** Cocok bila masukan bernilai sama dengan `target` (menerima pecahan, desimal koma/titik, persen). */
export const cocokNilai = (target: number) => (m: string) => {
  const x = bacaBilangan(m);
  return x !== null && Math.abs(x - target) < EPS;
};

/** Cocok bila masukan persis pecahan a/b dalam bentuk paling sederhana. */
export const cocokPecahanSederhana = (a: number, b: number) => (m: string) =>
  m.replace(/\s/g, '') === `${a}/${b}` || (b === 1 && m.trim() === String(a));

/** Cocok bila teks sama (abaikan huruf besar/kecil dan spasi). */
export const cocokTeks = (...benar: string[]) => (m: string) =>
  benar.some((b) => b.trim().toLowerCase() === m.trim().toLowerCase());

/** Acak urutan pilihan. */
export function kocok<T>(acak: () => number, daftar: T[]): T[] {
  const a = [...daftar];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
