import type { Bab } from './skema.ts';

export interface InfoBab {
  id: Bab;
  nama: string;
  ajakan: string;
  /** Warna stabilo untuk mode terang dan gelap. */
  terang: string;
  gelap: string;
}

export const DAFTAR_BAB: InfoBab[] = [
  { id: 'dasar', nama: 'Dasar', ajakan: 'Perkalian dan pembagian dari nol.', terang: '#9cc3ff', gelap: '#4f78c9' },
  { id: 'cara-hitung', nama: 'Cara hitung para ahli', ajakan: 'Satu perkalian, banyak cara: dari Mesir kuno sampai Napier.', terang: '#ffb46e', gelap: '#c9803b' },
  { id: 'faktor', nama: 'Faktor & kelipatan', ajakan: 'Bongkar bilangan sampai ke kepingan primanya.', terang: '#8fe3a5', gelap: '#3f9b5c' },
  { id: 'pecahan', nama: 'Pecahan', ajakan: 'Martabak, pizza, dan potongan yang adil.', terang: '#ffd84d', gelap: '#c9a42a' },
  { id: 'desimal-persen', nama: 'Desimal & persen', ajakan: 'Satu bilangan, tiga baju.', terang: '#ff9cc2', gelap: '#c96690' },
  { id: 'akar', nama: 'Akar', ajakan: 'Dari luas persegi kembali ke sisinya.', terang: '#c9adff', gelap: '#8a68cc' },
  { id: 'lanjut', nama: 'Segera hadir', ajakan: 'Tujuan berikutnya di peta.', terang: '#d7dbe5', gelap: '#4a5470' },
];

export const INFO_BAB = Object.fromEntries(DAFTAR_BAB.map((b) => [b.id, b])) as Record<Bab, InfoBab>;

export const NAMA_FASE: Record<string, string> = {
  A: 'Kelas 1–2',
  B: 'Kelas 3–4',
  C: 'Kelas 5–6',
  D: 'SMP',
  E: 'Kelas 10',
  F: 'Kelas 11–12',
};
