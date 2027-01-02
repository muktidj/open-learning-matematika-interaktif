import { FASE, type Unit } from './skema.ts';

export type JenisHubungan = 'prasyarat' | 'mendukung' | 'penerapan';

export interface Simpul {
  id: string;
  judul: string;
  ringkas: string;
  fase: Unit['fase'];
  bab: Unit['bab'];
  status: Unit['status'];
  urutan: number;
  /** Hanya prasyarat wajib; dipakai untuk menghitung status "siap". */
  prasyarat: string[];
}

export interface Sisi {
  dari: string;
  ke: string;
  jenis: JenisHubungan;
}

export interface Graf {
  simpul: Simpul[];
  sisi: Sisi[];
}

/** Gabungkan frontmatter semua unit menjadi satu graf berarah (dari konsep dasar ke konsep lanjut). */
export function bangunGraf(units: Unit[]): Graf {
  const simpul: Simpul[] = units.map((u) => ({
    id: u.id,
    judul: u.judul,
    ringkas: u.ringkas,
    fase: u.fase,
    bab: u.bab,
    status: u.status,
    urutan: u.urutan,
    prasyarat: u.prasyarat,
  }));
  const sisi: Sisi[] = [];
  const ada = new Set<string>();
  const tambah = (dari: string, ke: string, jenis: JenisHubungan) => {
    const k = `${dari}>${ke}`;
    if (ada.has(k)) return;
    ada.add(k);
    sisi.push({ dari, ke, jenis });
  };
  for (const u of units) {
    for (const p of u.prasyarat) tambah(p, u.id, 'prasyarat');
    for (const m of u.mendukung) tambah(m, u.id, 'mendukung');
  }
  // penerapan ditambahkan terakhir: kalau sudah ada sebagai prasyarat/mendukung, tidak diduplikasi.
  for (const u of units) for (const t of u.penerapan) tambah(u.id, t, 'penerapan');
  return { simpul, sisi };
}

/** Periksa aturan graf di docs/SPEC.md §5. Mengembalikan daftar pesan kesalahan (kosong = lulus). */
export function periksaGraf(units: Unit[]): string[] {
  const salah: string[] = [];
  const peta = new Map(units.map((u) => [u.id, u]));
  if (peta.size !== units.length) {
    const lihat = new Set<string>();
    for (const u of units) {
      if (lihat.has(u.id)) salah.push(`id "${u.id}" dipakai lebih dari satu unit`);
      lihat.add(u.id);
    }
  }
  for (const u of units) {
    for (const jenis of ['prasyarat', 'mendukung', 'penerapan'] as const) {
      for (const r of u[jenis]) {
        if (r === u.id) salah.push(`${u.id}: merujuk dirinya sendiri di ${jenis}`);
        else if (!peta.has(r)) salah.push(`${u.id}: ${jenis} "${r}" tidak ada`);
      }
    }
    if (u.status !== 'segera' && (u.kegunaan.length < 2 || u.kegunaan.length > 4)) {
      salah.push(`${u.id}: kegunaan harus 2–4 butir (sekarang ${u.kegunaan.length})`);
    }
    for (const p of u.prasyarat) {
      const q = peta.get(p);
      if (q && FASE.indexOf(u.fase) < FASE.indexOf(q.fase)) {
        salah.push(`${u.id} (fase ${u.fase}) lebih rendah dari prasyaratnya ${p} (fase ${q.fase})`);
      }
    }
  }
  const siklus = cariSiklus(bangunGraf(units));
  if (siklus) salah.push(`ada siklus: ${siklus.join(' → ')}`);
  return salah;
}

/** Cari satu siklus di graf (semua jenis hubungan harus mengalir ke depan). */
export function cariSiklus(g: Graf): string[] | null {
  const keluar = new Map<string, string[]>();
  for (const s of g.sisi) keluar.set(s.dari, [...(keluar.get(s.dari) ?? []), s.ke]);
  const warna = new Map<string, 0 | 1 | 2>();
  const jejak: string[] = [];
  const dfs = (v: string): string[] | null => {
    warna.set(v, 1);
    jejak.push(v);
    for (const w of keluar.get(v) ?? []) {
      const c = warna.get(w) ?? 0;
      if (c === 1) return [...jejak.slice(jejak.indexOf(w)), w];
      if (c === 0) {
        const r = dfs(w);
        if (r) return r;
      }
    }
    jejak.pop();
    warna.set(v, 2);
    return null;
  };
  for (const s of g.simpul) {
    if ((warna.get(s.id) ?? 0) === 0) {
      const r = dfs(s.id);
      if (r) return r;
    }
  }
  return null;
}

/** Unit yang langsung bergantung pada `id` (satu langkah ke depan). */
export function keDepan(g: Graf, id: string): Sisi[] {
  return g.sisi.filter((s) => s.dari === id);
}

/** Unit yang langsung dibutuhkan oleh `id` (satu langkah ke belakang). */
export function keBelakang(g: Graf, id: string): Sisi[] {
  return g.sisi.filter((s) => s.ke === id);
}

/** Lapisan unit ke depan sampai `kedalaman` langkah: [[langkah 1], [langkah 2], ...]. */
export function lapisanKeDepan(g: Graf, id: string, kedalaman: number): string[][] {
  const hasil: string[][] = [];
  const lihat = new Set([id]);
  let kini = [id];
  for (let d = 0; d < kedalaman; d++) {
    const berikut: string[] = [];
    for (const v of kini) {
      for (const s of keDepan(g, v)) {
        if (!lihat.has(s.ke)) {
          lihat.add(s.ke);
          berikut.push(s.ke);
        }
      }
    }
    if (!berikut.length) break;
    hasil.push(berikut);
    kini = berikut;
  }
  return hasil;
}

export type StatusBelajar = 'selesai' | 'siap' | 'terkunci' | 'segera';

export function statusBelajar(s: Simpul, selesai: Set<string>): StatusBelajar {
  if (s.status === 'segera') return 'segera';
  if (selesai.has(s.id)) return 'selesai';
  return s.prasyarat.every((p) => selesai.has(p)) ? 'siap' : 'terkunci';
}

export interface Rekomendasi {
  id: string;
  /** Kenapa unit ini disarankan. */
  alasan: 'lanjutan' | 'satu-bab' | 'dasar' | 'siap';
  /** Prasyarat yang belum selesai (kosong = siap dipelajari). */
  kurang: string[];
}

/**
 * Rekomendasi unit berikutnya setelah `id`, berdasarkan progres `selesai`:
 * 1) lanjutan langsung dari unit ini, yang siap lebih dulu;
 * 2) unit siap yang menjadi dasar (leluhur lewat prasyarat) unit ini;
 * 3) unit lain di bab yang sama yang sudah siap, sesuai urutan bab;
 * 4) unit lain mana pun yang sudah siap, yang fasenya paling rendah.
 * Unit "segera", yang sudah selesai, dan unit ini sendiri tidak disarankan.
 */
export function rekomendasi(g: Graf, id: string, selesai: Set<string>, jumlah = 4): Rekomendasi[] {
  const simpul = new Map(g.simpul.map((s) => [s.id, s]));
  const kini = simpul.get(id);
  const hasil: Rekomendasi[] = [];
  const dipakai = new Set([id]);
  const boleh = (s: Simpul | undefined): s is Simpul => !!s && !dipakai.has(s.id) && s.status !== 'segera' && !selesai.has(s.id);
  const kurang = (s: Simpul) => s.prasyarat.filter((p) => p !== id && !selesai.has(p));
  const tambah = (s: Simpul, alasan: Rekomendasi['alasan']) => {
    dipakai.add(s.id);
    hasil.push({ id: s.id, alasan, kurang: kurang(s) });
  };

  const lanjutan = keDepan(g, id).map((s) => simpul.get(s.ke)).filter(boleh);
  lanjutan.sort((a, b) => kurang(a).length - kurang(b).length || FASE.indexOf(a.fase) - FASE.indexOf(b.fase) || a.urutan - b.urutan);
  for (const s of lanjutan) if (hasil.length < jumlah) tambah(s, 'lanjutan');

  const siap = g.simpul.filter((s) => boleh(s) && kurang(s).length === 0);
  const urutFase = (a: Simpul, b: Simpul) => FASE.indexOf(a.fase) - FASE.indexOf(b.fase) || a.urutan - b.urutan;
  const leluhur = new Set<string>();
  const antre = [...(kini?.prasyarat ?? [])];
  while (antre.length) {
    const p = antre.pop()!;
    if (leluhur.has(p)) continue;
    leluhur.add(p);
    antre.push(...(simpul.get(p)?.prasyarat ?? []));
  }
  for (const s of siap.filter((s) => leluhur.has(s.id)).sort(urutFase)) {
    if (hasil.length < jumlah && boleh(s)) tambah(s, 'dasar');
  }
  if (kini) {
    for (const s of siap.filter((s) => s.bab === kini.bab).sort((a, b) => a.urutan - b.urutan)) {
      if (hasil.length < jumlah && boleh(s)) tambah(s, 'satu-bab');
    }
  }
  for (const s of [...siap].sort(urutFase)) {
    if (hasil.length < jumlah && boleh(s)) tambah(s, 'siap');
  }
  return hasil;
}
