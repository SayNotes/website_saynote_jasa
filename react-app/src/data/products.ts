export interface StoreProduct {
  id: number;
  name: string;
  game: "Honkai Star Rail" | "Genshin Impact" | "Arknights: Endfield";
  category: string;
  price: number;
  image: string;
  popular?: boolean;
  hasDetail?: boolean;
  detailInfo?: string;
}

export const gameCategoriesMap: Record<string, string[]> = {
  Semua: [
    "Semua Item",
    "Express Supply Pass",
    "Stellar Jade",
    "Genesis Crystal",
    "Originium Prime",
    "Talos-II Pass",
    "Special Promo",
  ],
  "Honkai Star Rail": [
    "Semua Item",
    "Express Supply Pass",
    "Stellar Jade",
    "Special Promo",
  ],
  "Genshin Impact": [
    "Semua Item",
    "Express Supply Pass",
    "Genesis Crystal",
    "Special Promo",
  ],
  "Arknights: Endfield": [
    "Semua Item",
    "Talos-II Pass",
    "Originium Prime",
    "Special Promo",
  ],
};

export const storeProducts: StoreProduct[] = [
  {
    id: 1,
    name: "Express Supply Pass",
    game: "Honkai Star Rail",
    category: "Express Supply Pass",
    price: 75000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Langsung dapat 300 Oneiric Shard + 90 Stellar Jade setiap hari selama 30 hari.\n• Bisa ditumpuk hingga durasi maksimal 179 hari.\n• Proses cepat 1–5 menit cukup via UID & Server.",
  },
  {
    id: 2,
    name: "980 + 110 Oneiric Shard",
    game: "Honkai Star Rail",
    category: "Stellar Jade",
    price: 235000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
    hasDetail: false,
  },
  {
    id: 3,
    name: "1980 + 260 Oneiric Shard",
    game: "Honkai Star Rail",
    category: "Stellar Jade",
    price: 450000,
    image: "/images/image.png",
    popular: false,
    hasDetail: false,
  },
  {
    id: 4,
    name: "6480 + 1600 Oneiric Shard",
    game: "Honkai Star Rail",
    category: "Special Promo",
    price: 1490000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Paket Sultan dengan total 8080 Oneiric Shard (atau 12960 jika bonus 2x first top-up masih aktif).\n• Resmi & legal via UID, garansi anti minus.\n• Bisa digabung dengan kupon SULTAN50 untuk potongan Rp 50.000.",
  },
  {
    id: 5,
    name: "Blessing of the Welkin Moon",
    game: "Genshin Impact",
    category: "Express Supply Pass",
    price: 75000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Langsung dapat 300 Genesis Crystal + 90 Primogem setiap hari selama 30 hari.\n• Pastikan sisa durasi Welkin saat ini di bawah 179 hari.",
  },
  {
    id: 6,
    name: "1980 + 260 Genesis Crystal",
    game: "Genshin Impact",
    category: "Genesis Crystal",
    price: 450000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
    hasDetail: false,
  },
  {
    id: 7,
    name: "3280 + 600 Genesis Crystal",
    game: "Genshin Impact",
    category: "Genesis Crystal",
    price: 750000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: false,
    hasDetail: false,
  },
  {
    id: 8,
    name: "Talos-II Pioneer Pass",
    game: "Arknights: Endfield",
    category: "Talos-II Pass",
    price: 79000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: true,
    hasDetail: true,
    detailInfo:
      "• Pass bulanan eksklusif Arknights: Endfield untuk klaim resource & Originium harian.\n• Mendukung server Global (pastikan pilih server Global saat checkout).",
  },
  {
    id: 9,
    name: "1980 Originium Prime",
    game: "Arknights: Endfield",
    category: "Originium Prime",
    price: 450000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: false,
    hasDetail: false,
  },
  {
    id: 10,
    name: "3280 Originium Prime Bundle",
    game: "Arknights: Endfield",
    category: "Originium Prime",
    price: 750000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: true,
    hasDetail: false,
  },
];
