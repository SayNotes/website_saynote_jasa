export interface Testimonial {
  id: number;
  /** Komentar persis seperti di chat */
  quote: string;
  /** Nama sudah disamarkan */
  buyer: string;
  service: string;
  channel: "WhatsApp" | "Messenger";
  repeatOrder?: boolean;
  /** Gambar kecil untuk kartu (600px) */
  thumb: string;
  /** Gambar penuh, baru diunduh saat diperbesar (1080px) */
  full: string;
}

/**
 * Menambah testimoni: simpan dua ukuran foto di public/images/testimoni
 * lalu tambahkan satu entri di sini. Tutup dulu nama, foto profil, dan
 * nomor pembayaran pembeli sebelum fotonya dipasang.
 */
export const testimonials: Testimonial[] = [
  {
    id: 1,
    quote: "Mantab brok last dailynya",
    buyer: "U***",
    service: "Rawat Akun Bulanan",
    channel: "WhatsApp",
    thumb: "/images/testimoni/testimoni-1.webp",
    full: "/images/testimoni/testimoni-1-penuh.webp",
  },
  {
    id: 2,
    quote: "Siapp bangg, Mantapp",
    buyer: "Vyn***",
    service: "Endfield · Mingguan",
    channel: "Messenger",
    thumb: "/images/testimoni/testimoni-2.webp",
    full: "/images/testimoni/testimoni-2-penuh.webp",
  },
  {
    id: 3,
    quote: "Wokee bang thx yaw",
    buyer: "Vyn***",
    service: "Endfield · Bulanan",
    channel: "Messenger",
    repeatOrder: true,
    thumb: "/images/testimoni/testimoni-3.webp",
    full: "/images/testimoni/testimoni-3-penuh.webp",
  },
  {
    id: 4,
    quote: "Gokilll",
    buyer: "Aki***",
    service: "Joki",
    channel: "Messenger",
    thumb: "/images/testimoni/testimoni-4.webp",
    full: "/images/testimoni/testimoni-4-penuh.webp",
  },
  {
    id: 5,
    quote: "makasihh bang",
    buyer: "Eka***",
    service: "WuWa · Bulanan",
    channel: "WhatsApp",
    thumb: "/images/testimoni/testimoni-5.webp",
    full: "/images/testimoni/testimoni-5-penuh.webp",
  },
];
