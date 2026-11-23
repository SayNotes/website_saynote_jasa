export interface StoreProduct {
  id: number;
  name: string;
  game: "Honkai Star Rail" | "Genshin Impact" | "Arknights: Endfield";
  category: string;
  price: number;
  estimatedTime: string;
  image: string;
  popular?: boolean;
  /** Aktifkan kuota slot (mis. khusus layanan Rawat Akun Bulanan / 30 Hari) */
  hasSlot?: boolean;
  hasDetail?: boolean;
  detailInfo?: string;
}

export const gameCategoriesMap: Record<string, string[]> = {
  Semua: [
    "Semua Layanan",
    "Rawat Akun",
    "Endgame Clear",
    "Eksplorasi Map",
    "Story & Quest",
    "Farming & Build",
    "Paket Hemat",
  ],
  "Honkai Star Rail": [
    "Semua Layanan",
    "Rawat Akun",
    "Endgame Clear",
    "Story & Quest",
    "Farming & Build",
    "Paket Hemat",
  ],
  "Genshin Impact": [
    "Semua Layanan",
    "Rawat Akun",
    "Endgame Clear",
    "Eksplorasi Map",
    "Story & Quest",
    "Farming & Build",
    "Paket Hemat",
  ],
  "Arknights: Endfield": [
    "Semua Layanan",
    "Rawat Akun",
    "Eksplorasi Map",
    "Story & Quest",
    "Farming & Build",
    "Paket Hemat",
  ],
};

export const storeProducts: StoreProduct[] = [
  {
    id: 1,
    name: "Rawat Akun Bulanan (30 Hari)",
    game: "Honkai Star Rail",
    category: "Rawat Akun",
    price: 150000,
    estimatedTime: "30 Hari",
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Daily Training penuh & habiskan 240 Trailblaze Power sesuai request.\n• Divergent / Simulated Universe mingguan + klaim Nameless Honor.\n• Clear event terbatas harian & laporan screenshot progres setiap minggu.\n• 100% dikerjakan manual tanpa script/cheat, jadwal login bisa diatur.",
  },
  {
    id: 2,
    name: "Full Clear MoC 12 / PF / AS",
    game: "Honkai Star Rail",
    category: "Endgame Clear",
    price: 65000,
    estimatedTime: "2–6 Jam",
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Clear penuh 36★ Memory of Chaos, 12★ Pure Fiction, atau 12★ Apocalyptic Shadow.\n• Dilakukan manual dengan optimalisasi rotasi tim & pemindahan relic sementara bila diperlukan.\n• Sertakan screenshot hasil clear sebelum–sesudah di halaman Profil.",
  },
  {
    id: 3,
    name: "Trailblaze Mission (Full Patch)",
    game: "Honkai Star Rail",
    category: "Story & Quest",
    price: 90000,
    estimatedTime: "1–2 Hari",
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: false,
    hasDetail: false,
  },
  {
    id: 4,
    name: "Build 1 Karakter + Farming Relic",
    game: "Honkai Star Rail",
    category: "Farming & Build",
    price: 120000,
    estimatedTime: "3–5 Hari",
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: false,
    hasDetail: true,
    detailInfo:
      "• Farming Trace, Ascension Material, dan Relic set utama hingga siap pakai Endgame.\n• Tidak menghabiskan Fuel tanpa izin pemilik akun.",
  },
  {
    id: 5,
    name: "Paket Combo Rawat + All Endgame",
    game: "Honkai Star Rail",
    category: "Paket Hemat",
    price: 225000,
    estimatedTime: "30 Hari",
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Gabungan Rawat Akun 30 Hari + Full Clear MoC, Pure Fiction, dan Apocalyptic Shadow selama 1 bulan penuh.\n• Lebih hemat Rp 45.000 dibanding order terpisah.",
  },
  {
    id: 6,
    name: "Rawat Akun Bulanan (30 Hari)",
    game: "Genshin Impact",
    category: "Rawat Akun",
    price: 160000,
    estimatedTime: "30 Hari",
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Daily Commission, habiskan 200 Original Resin (Domain/Boss sesuai request), dan klaim Battle Pass harian.\n• Termasuk Weekly Boss, Serenitea Pot, dan semua event terbatas.\n• 100% manual & aman, tidak pernah menyentuh Primogem/Banner.",
  },
  {
    id: 7,
    name: "Full Clear Spiral Abyss 36★",
    game: "Genshin Impact",
    category: "Endgame Clear",
    price: 55000,
    estimatedTime: "1–3 Jam",
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Clear Floor 9 sampai Floor 12 (36 Bintang penuh) secara manual.\n• Bisa pilih jam login aman agar tidak bentrok saat akun dimainkan.",
  },
  {
    id: 8,
    name: "Eksplorasi Map 100% + Oculus",
    game: "Genshin Impact",
    category: "Eksplorasi Map",
    price: 185000,
    estimatedTime: "2–4 Hari",
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Eksplorasi 100% satu region/sub-area pilihan (Chest, Seelie, Time Trial, Puzzle, dan semua Oculus).\n• Dikerjakan 100% manual oleh penjoki berpengalaman, bebas cheat & bebas banned.",
  },
  {
    id: 9,
    name: "Archon Quest (Per Act)",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 45000,
    estimatedTime: "3–6 Jam",
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: false,
    hasDetail: false,
  },
  {
    id: 10,
    name: "Farming Ascension & Talent Lv.90",
    game: "Genshin Impact",
    category: "Farming & Build",
    price: 85000,
    estimatedTime: "2–3 Hari",
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: false,
    hasDetail: false,
  },
  {
    id: 11,
    name: "Rawat Akun Talos-II (30 Hari)",
    game: "Arknights: Endfield",
    category: "Rawat Akun",
    price: 155000,
    estimatedTime: "30 Hari",
    image: "/images/endfield-icon.jpg",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Manajemen stamina harian, misi harian Talos-II, optimasi jalur produksi AIC Factory, serta klaim reward event rutin.\n• Mendukung server Global dengan laporan progres berkala.",
  },
  {
    id: 12,
    name: "Eksplorasi Zona & Zipline 100%",
    game: "Arknights: Endfield",
    category: "Eksplorasi Map",
    price: 140000,
    estimatedTime: "2–3 Hari",
    image: "/images/endfield-icon.jpg",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Pembukaan penuh peta zona Talos-II, aktivasi relay & jaringan Zipline, serta pengumpulan seluruh crate & resource node.",
  },
  {
    id: 13,
    name: "Main Story & Side Operations",
    game: "Arknights: Endfield",
    category: "Story & Quest",
    price: 95000,
    estimatedTime: "1–2 Hari",
    image: "/images/endfield-icon.jpg",
    popular: false,
    hasDetail: false,
  },
  {
    id: 14,
    name: "Build Squad & Farming Gear",
    game: "Arknights: Endfield",
    category: "Farming & Build",
    price: 130000,
    estimatedTime: "2–4 Hari",
    image: "/images/endfield-icon.jpg",
    popular: false,
    hasDetail: false,
  },
];
