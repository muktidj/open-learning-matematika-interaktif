/**
 * Satu-satunya pintu untuk menyimpan progres belajar.
 * Sekarang memakai localStorage; nanti cukup modul ini yang diganti ke Supabase.
 */

const KUNCI = 'peta-matematika:progres:v1';
export const EVENT_PROGRES = 'progres-berubah';

export interface Progres {
  selesai: Record<string, string>; // id unit → waktu ISO
  terakhir: string | null; // unit terakhir dibuka
}

const kosong = (): Progres => ({ selesai: {}, terakhir: null });

export function ambilProgres(): Progres {
  if (typeof localStorage === 'undefined') return kosong();
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI) ?? 'null');
    if (data && typeof data === 'object' && data.selesai) return { ...kosong(), ...data };
  } catch {
    /* data rusak: mulai dari kosong */
  }
  return kosong();
}

function simpan(p: Progres) {
  localStorage.setItem(KUNCI, JSON.stringify(p));
  window.dispatchEvent(new CustomEvent(EVENT_PROGRES));
}

export function daftarSelesai(): Set<string> {
  return new Set(Object.keys(ambilProgres().selesai));
}

export function tandaiSelesai(id: string, selesai = true) {
  const p = ambilProgres();
  if (selesai) p.selesai[id] = new Date().toISOString();
  else delete p.selesai[id];
  simpan(p);
}

export function catatDibuka(id: string) {
  const p = ambilProgres();
  p.terakhir = id;
  simpan(p);
}

export function eksporProgres(): string {
  return JSON.stringify(ambilProgres(), null, 2);
}

export function imporProgres(teks: string) {
  const data = JSON.parse(teks);
  if (!data || typeof data.selesai !== 'object') throw new Error('File progres tidak dikenali');
  simpan({ ...kosong(), ...data });
}

export function resetProgres() {
  localStorage.removeItem('peta-matematika:arena:v1');
  simpan(kosong());
}

/** Hook kecil: panggil `fn` setiap progres berubah (termasuk dari tab lain). Mengembalikan fungsi pelepas. */
export function dengarProgres(fn: () => void): () => void {
  const onStorage = (e: StorageEvent) => e.key === KUNCI && fn();
  window.addEventListener(EVENT_PROGRES, fn);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENT_PROGRES, fn);
    window.removeEventListener('storage', onStorage);
  };
}

/* ---------------------------------------------------------------- Arena latihan */

const KUNCI_ARENA = 'peta-matematika:arena:v1';

export interface RekorArena {
  benar: number;
  total: number;
  /** Runtunan benar terpanjang. */
  rekor: number;
}

/** Rekor per mode, kunci "<bab>/<mode>". */
export function ambilArena(): Record<string, RekorArena> {
  if (typeof localStorage === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(KUNCI_ARENA) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

/** Catat satu jawaban di Arena. `runtunan` = runtunan benar saat ini (sesudah jawaban ini). */
export function catatArena(kunci: string, benar: boolean, runtunan: number): RekorArena {
  const semua = ambilArena();
  const r = semua[kunci] ?? { benar: 0, total: 0, rekor: 0 };
  r.total++;
  if (benar) r.benar++;
  r.rekor = Math.max(r.rekor, runtunan);
  semua[kunci] = r;
  localStorage.setItem(KUNCI_ARENA, JSON.stringify(semua));
  return r;
}
