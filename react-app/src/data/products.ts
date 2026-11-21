export interface StoreProduct {
  id: number;
  name: string;
  game: "Honkai Star Rail" | "Genshin Impact" | "Arknights: Endfield";
  category: string;
  price: number;
  image: string;
  popular?: boolean;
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
  },
  {
    id: 2,
    name: "980 + 110 Oneiric Shard",
    game: "Honkai Star Rail",
    category: "Stellar Jade",
    price: 235000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
  },
  {
    id: 3,
    name: "1980 + 260 Oneiric Shard",
    game: "Honkai Star Rail",
    category: "Stellar Jade",
    price: 450000,
    image: "/images/image.png",
    popular: false,
  },
  {
    id: 4,
    name: "6480 + 1600 Oneiric Shard",
    game: "Honkai Star Rail",
    category: "Special Promo",
    price: 1490000,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
    popular: true,
  },
  {
    id: 5,
    name: "Blessing of the Welkin Moon",
    game: "Genshin Impact",
    category: "Express Supply Pass",
    price: 75000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
  },
  {
    id: 6,
    name: "1980 + 260 Genesis Crystal",
    game: "Genshin Impact",
    category: "Genesis Crystal",
    price: 450000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: true,
  },
  {
    id: 7,
    name: "3280 + 600 Genesis Crystal",
    game: "Genshin Impact",
    category: "Genesis Crystal",
    price: 750000,
    image: "/images/54795ec619ebda94c86d00184861c96f.webp",
    popular: false,
  },
  {
    id: 8,
    name: "Talos-II Pioneer Pass",
    game: "Arknights: Endfield",
    category: "Talos-II Pass",
    price: 79000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: true,
  },
  {
    id: 9,
    name: "1980 Originium Prime",
    game: "Arknights: Endfield",
    category: "Originium Prime",
    price: 450000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: false,
  },
  {
    id: 10,
    name: "3280 Originium Prime Bundle",
    game: "Arknights: Endfield",
    category: "Originium Prime",
    price: 750000,
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    popular: true,
  },
];
