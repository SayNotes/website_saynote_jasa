export type GameTitle =
  | "Honkai Star Rail"
  | "Genshin Impact"
  | "Wuthering Waves"
  | "Arknights: Endfield";

export type ProductPricingMode = "fixed" | "variants" | "per_unit";

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  /** Opsional untuk rentang harga (mis. 20k – 30k) */
  maxPrice?: number;
  /** Opsional label satuan untuk mode per_unit (mis. "Item") */
  unitLabel?: string;
  /** Opsional deskripsi / checklist benefit (pisahkan baris dengan \n, diawali ✔️ / ❌) */
  description?: string;
  /** Opsional lencana kecil (mis. "Hemat", "Populer", "Max 2 Slot") */
  badge?: string;
}

export interface StoreProduct {
  id: number;
  name: string;
  game: GameTitle;
  category: string;
  /** Harga utama (atau harga mulai termurah jika menggunakan varian) */
  price: number;
  /** Mode harga: fixed (tetap), variants (pilihan paket/act), per_unit (hitung per satuan item) */
  pricingMode?: ProductPricingMode;
  /** Izinkan pembeli mencentang beberapa varian sekaligus (mis. pilih beberapa Act Quest) */
  allowMultiSelect?: boolean;
  /** Label satuan untuk mode per_unit (mis. "Item") */
  unitLabel?: string;
  /** Minimal jumlah pesanan untuk mode per_unit (mis. 10) */
  minQty?: number;
  /** Daftar pilihan varian / sub-paket di dalam layanan ini */
  variants?: ProductVariant[];
  /** Aktifkan tampilan estimasi pengerjaan di storefront (ON/OFF) */
  hasEstimatedTime?: boolean;
  estimatedTime: string;
  image: string;
  popular?: boolean;
  /** Aktifkan kuota slot (mis. khusus layanan Rawat Akun Bulanan / Max 2 Slot) */
  hasSlot?: boolean;
  /** Jumlah slot awal default ketika hasSlot aktif */
  defaultStock?: number;
  hasDetail?: boolean;
  detailInfo?: string;
}

export const gameCategoriesMap: Record<string, string[]> = {
  Semua: [
    "Semua Layanan",
    "Rawat Akun",
    "Story & Quest",
    "Farming & Build",
    "Endgame Clear",
    "Eksplorasi Map",
    "Paket Hemat",
  ],
  "Wuthering Waves": [
    "Semua Layanan",
    "Rawat Akun",
    "Story & Quest",
  ],
  "Genshin Impact": [
    "Semua Layanan",
    "Rawat Akun",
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
  "Arknights: Endfield": [
    "Semua Layanan",
    "Rawat Akun",
    "Eksplorasi Map",
    "Story & Quest",
    "Farming & Build",
  ],
};

const GENSHIN_IMG = "/images/54795ec619ebda94c86d00184861c96f.webp";
const HSR_IMG = "/images/e52da5a31de788599378924f0e639557.webp";
const WUWA_IMG = "/images/wuwa-icon.jpg";
const ENDFIELD_IMG = "/images/endfield-icon.jpg";

export const storeProducts: StoreProduct[] = [
  // ======================== WUTHERING WAVES ========================
  {
    id: 201,
    name: "Rawat Akun Wuthering Waves",
    game: "Wuthering Waves",
    category: "Rawat Akun",
    price: 7000,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: true,
    estimatedTime: "1–30 Hari",
    image: WUWA_IMG,
    popular: true,
    hasSlot: true,
    defaultStock: 5,
    hasDetail: true,
    detailInfo:
      "• Pilih paket Progress Harian, Mingguan, Bulanan, atau Bulanan PLUS sesuai kebutuhan.\n• 240 Waveplate harian bebas request domain/boss.\n• 100% dikerjakan manual tanpa cheat, jadwal login aman bisa diatur.",
    variants: [
      {
        id: "wuwa-daily",
        label: "Progress Harian (Daily)",
        price: 7000,
        description:
          "✔️ 100 Point Harian\n✔️ Daily Battle Pass\n✔️ 240 Waveplate — Bebas request\n❌ Weekly Battle Pass\n❌ Fantasies of the Thousand Gateways\n❌ Explore Map dicicil tiap hari\n❌ Semua Feature Event selama durasi rawat akun",
      },
      {
        id: "wuwa-weekly",
        label: "Progress Mingguan (Weekly)",
        price: 40000,
        description:
          "✔️ 100 Point Harian\n✔️ Daily Battle Pass\n✔️ Weekly Battle Pass\n✔️ 240 Waveplate — Bebas request\n✔️ Fantasies of the Thousand Gateways\n❌ Explore Map dicicil tiap hari\n❌ Semua Feature Event selama durasi rawat akun",
      },
      {
        id: "wuwa-monthly",
        label: "Progress Bulanan (Monthly)",
        price: 150000,
        badge: "Populer",
        description:
          "✔️ 100 Point Harian\n✔️ Daily Battle Pass\n✔️ Weekly Battle Pass\n✔️ 240 Waveplate — Bebas request\n✔️ Fantasies of the Thousand Gateways\n❌ Explore Map dicicil tiap hari\n❌ Semua Feature Event selama durasi rawat akun",
      },
      {
        id: "wuwa-monthly-plus",
        label: "Progress Bulanan PLUS",
        price: 200000,
        badge: "All-In",
        description:
          "✔️ 100 Point Harian\n✔️ Daily Battle Pass\n✔️ Weekly Battle Pass\n✔️ 240 Waveplate — Bebas Request\n✔️ Fantasies of the Thousand Gateways\n✔️ Explore Map dicicil tiap hari\n✔️ Semua Feature Event selama durasi rawat akun",
      },
    ],
  },
  {
    id: 202,
    name: "Joki Quest Wuthering Waves",
    game: "Wuthering Waves",
    category: "Story & Quest",
    price: 5000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: WUWA_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Harga disesuaikan dengan panjang/tingkat kesulitan quest.\n• Bisa pilih lebih dari satu kategori quest dalam sekali order.\n• Dikerjakan 100% manual tanpa cheat.",
    variants: [
      {
        id: "wuwa-q-main",
        label: "Main Quest",
        price: 20000,
        maxPrice: 30000,
        description: "Harga menyesuaikan panjang / tingkat kesulitan quest (Rp 20k – 30k)",
      },
      {
        id: "wuwa-q-explore",
        label: "Exploration Quest",
        price: 15000,
        maxPrice: 30000,
        description: "Harga menyesuaikan panjang / tingkat kesulitan quest (Rp 15k – 30k)",
      },
      {
        id: "wuwa-q-companion",
        label: "Companion Quest",
        price: 15000,
      },
      {
        id: "wuwa-q-side",
        label: "Side Quest",
        price: 5000,
      },
    ],
  },
  {
    id: 203,
    name: "Main Quest Act 1 – 11 + Afterstory",
    game: "Wuthering Waves",
    category: "Story & Quest",
    price: 5000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: WUWA_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Pilih langsung Act Main Quest Wuthering Waves yang ingin dikerjakan (bisa centang banyak Act sekaligus).\n• Mulai dari Act 1 hingga Act 11, Overture, dan Afterstory.",
    variants: [
      { id: "wuwa-act-1", label: "Act 1: The Sacred Breeze So Often Breathes", price: 7000 },
      { id: "wuwa-act-2", label: "Act 2: Veils Off in Sun or Shadow", price: 7000 },
      { id: "wuwa-act-3", label: "Act 3: What Yesterday Wept, Today Doth Sing", price: 7000 },
      { id: "wuwa-act-4", label: "Act 4: The Maiden, The Defier, The Death Crier", price: 7000 },
      { id: "wuwa-act-5", label: "Act 5: Shadow of Glory", price: 8000 },
      { id: "wuwa-act-6", label: "Act 6: Flames of Heart", price: 10000 },
      { id: "wuwa-act-7", label: "Act 7: Dreamcatchers in the Secret Gardens", price: 18000 },
      { id: "wuwa-overture", label: "Overture: Rust, Sword, and the Sun", price: 5000 },
      { id: "wuwa-act-8", label: "Act 8: By Sun's Burning Hand", price: 10000 },
      { id: "wuwa-act-9", label: "Act 9: By Moon's Fated Light", price: 10000 },
      { id: "wuwa-act-10", label: "Act 10: The Bygone Shall Always Return", price: 10000 },
      { id: "wuwa-act-11", label: "Act 11: Dawn Breaks on Dark Tides", price: 15000 },
      { id: "wuwa-afterstory", label: "Afterstory: Stranger in a Strange Land", price: 5000 },
    ],
  },

  // ======================== GENSHIN IMPACT ========================
  {
    id: 101,
    name: "Rawat Akun Genshin Impact",
    game: "Genshin Impact",
    category: "Rawat Akun",
    price: 5000,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: true,
    estimatedTime: "1–30 Hari",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: true,
    defaultStock: 2,
    hasDetail: true,
    detailInfo:
      "• Kuota terbatas MAX. 2 Slot agar pengerjaan tetap fokus dan aman.\n• Berpengalaman 2+ tahun, 100% manual tanpa cheat sama sekali.\n• Pilih paket Harian, Mingguan, atau Bulanan.",
    variants: [
      { id: "gi-rawat-harian", label: "Harian (1 Hari)", price: 5000 },
      { id: "gi-rawat-mingguan", label: "Mingguan (7 Hari)", price: 35000 },
      { id: "gi-rawat-bulanan", label: "Bulanan (30 Hari)", price: 125000, badge: "Max 2 Slot" },
    ],
  },
  {
    id: 102,
    name: "Diskon Spesial Crystal Core",
    game: "Genshin Impact",
    category: "Paket Hemat",
    price: 7500,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Farming Crystal Core manual 100% aman tanpa cheat.\n• Pilih jumlah 100, 500, atau 1K Crystal Core dengan harga diskon spesial.",
    variants: [
      { id: "gi-cc-100", label: "100 Crystal Core", price: 7500 },
      { id: "gi-cc-500", label: "500 Crystal Core", price: 35000 },
      { id: "gi-cc-1000", label: "1K Crystal Core (1.000)", price: 65000, badge: "Diskon Spesial" },
    ],
  },
  {
    id: 103,
    name: "Quest Archon Mondstadt",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 15000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Act Quest Archon Mondstadt yang ingin diselesaikan (bisa pilih lebih dari 1 Act).",
    variants: [
      { id: "gi-mond-1", label: "Act 1", price: 15000 },
      { id: "gi-mond-2", label: "Act 2", price: 15000 },
      { id: "gi-mond-3", label: "Act 3", price: 20000 },
    ],
  },
  {
    id: 104,
    name: "Quest Archon Liyue",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 15000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Act Quest Archon Liyue yang ingin diselesaikan (bisa centang banyak Act sekaligus).",
    variants: [
      { id: "gi-liyue-1", label: "Act 1", price: 15000 },
      { id: "gi-liyue-2", label: "Act 2", price: 20000 },
      { id: "gi-liyue-3", label: "Act 3", price: 25000 },
      { id: "gi-liyue-4", label: "Act 4", price: 20000 },
    ],
  },
  {
    id: 105,
    name: "Quest Archon Inazuma",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 15000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Pendahuluan / Act 1–4 Quest Archon Inazuma (bisa pilih beberapa Act sekaligus).",
    variants: [
      { id: "gi-ina-0", label: "Pendahuluan", price: 15000 },
      { id: "gi-ina-1", label: "Act 1", price: 25000 },
      { id: "gi-ina-2", label: "Act 2", price: 20000 },
      { id: "gi-ina-3", label: "Act 3", price: 30000 },
      { id: "gi-ina-4", label: "Act 4", price: 15000 },
    ],
  },
  {
    id: 106,
    name: "Quest Archon Sumeru",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 15000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Act 1–6 Quest Archon Sumeru (bisa centang beberapa Act sekaligus).",
    variants: [
      { id: "gi-sum-1", label: "Act 1", price: 30000 },
      { id: "gi-sum-2", label: "Act 2", price: 20000 },
      { id: "gi-sum-3", label: "Act 3", price: 15000 },
      { id: "gi-sum-4", label: "Act 4", price: 20000 },
      { id: "gi-sum-5", label: "Act 5", price: 30000 },
      { id: "gi-sum-6", label: "Act 6", price: 15000 },
    ],
  },
  {
    id: 107,
    name: "Quest Archon Fontaine",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 15000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Act 1–6 Quest Archon Fontaine (bisa centang beberapa Act sekaligus).",
    variants: [
      { id: "gi-fon-1", label: "Act 1", price: 30000 },
      { id: "gi-fon-2", label: "Act 2", price: 20000 },
      { id: "gi-fon-3", label: "Act 3", price: 20000 },
      { id: "gi-fon-4", label: "Act 4", price: 20000 },
      { id: "gi-fon-5", label: "Act 5", price: 40000 },
      { id: "gi-fon-6", label: "Act 6", price: 15000 },
    ],
  },
  {
    id: 108,
    name: "Quest Archon Natlan",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 12000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Act 1–5 dan Interlude Quest Archon Natlan (bisa centang beberapa Act sekaligus).",
    variants: [
      { id: "gi-nat-1", label: "Act 1", price: 15000 },
      { id: "gi-nat-2", label: "Act 2", price: 20000 },
      { id: "gi-nat-3", label: "Act 3", price: 20000 },
      { id: "gi-nat-4", label: "Act 4", price: 30000 },
      { id: "gi-nat-int", label: "Interlude", price: 12000 },
      { id: "gi-nat-5", label: "Act 5", price: 30000 },
    ],
  },
  {
    id: 109,
    name: "Quest Archon Chapter Interlude",
    game: "Genshin Impact",
    category: "Story & Quest",
    price: 20000,
    pricingMode: "variants",
    allowMultiSelect: true,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo: "• Pilih Chapter Interlude yang ingin dikerjakan (bisa pilih lebih dari satu).",
    variants: [
      { id: "gi-int-1", label: "Bangau Pulang Mengikuti Angin", price: 20000 },
      { id: "gi-int-2", label: "Jalur Berbahaya", price: 20000 },
      { id: "gi-int-3", label: "Pembalikan Kejadian", price: 20000 },
    ],
  },
  {
    id: 110,
    name: "Joki Mancing The Catch",
    game: "Genshin Impact",
    category: "Farming & Build",
    price: 7500,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Mancing manual senjata Polearm The Catch (Inazuma) 100% aman tanpa bot/cheat.\n• Pilih Full Paket (Senjata + R5), Senjata Saja (R1), atau Tambah Refine bagi akun yang sudah punya senjatanya.",
    variants: [
      {
        id: "gi-catch-full",
        label: "Full Paket (Senjata + R5)",
        price: 40000,
        badge: "Hemat Rp 10Rb",
        description: "Unlock senjata The Catch R1 sekaligus penuh sampai Refinement R5.",
      },
      {
        id: "gi-catch-r1",
        label: "Senjata Saja (R1)",
        price: 20000,
        description: "Khusus unlock senjata The Catch R1 saja tanpa refinement tambahan.",
      },
      {
        id: "gi-catch-ref1",
        label: "Tambah +1 Refine (Sudah Ada Senjata)",
        price: 7500,
        description:
          "Bagi yang sudah punya The Catch — bisa tambah jumlah (qty) di keranjang untuk +2 / +3 / +4 refine.",
      },
    ],
  },
  {
    id: 112,
    name: "Joki Mancing Fleuve Cendre",
    game: "Genshin Impact",
    category: "Farming & Build",
    price: 6500,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Mancing manual senjata Sword Fleuve Cendre Ferryman (Fontaine) 100% aman tanpa bot/cheat.\n• Tersedia opsi Full Paket R5, Senjata Saja (R1), atau Tambah Refine.",
    variants: [
      {
        id: "gi-fleuve-full",
        label: "Full Paket (Senjata + R5)",
        price: 35000,
        badge: "Hemat Rp 11Rb",
        description: "Unlock senjata Fleuve Cendre R1 sekaligus penuh sampai Refinement R5.",
      },
      {
        id: "gi-fleuve-r1",
        label: "Senjata Saja (R1)",
        price: 20000,
        description: "Khusus unlock senjata Fleuve Cendre R1 saja tanpa refinement tambahan.",
      },
      {
        id: "gi-fleuve-ref1",
        label: "Tambah +1 Refine (Sudah Ada Senjata)",
        price: 6500,
        description:
          "Bagi yang sudah punya Fleuve Cendre — bisa tambah jumlah (qty) di keranjang untuk +2 / +3 / +4 refine.",
      },
    ],
  },
  {
    id: 113,
    name: "Joki Mancing End Of The Line",
    game: "Genshin Impact",
    category: "Farming & Build",
    price: 6500,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Mancing manual senjata Bow End Of The Line (Sumeru) 100% aman tanpa bot/cheat.\n• Tersedia opsi Full Paket R5, Senjata Saja (R1), atau Tambah Refine.",
    variants: [
      {
        id: "gi-endline-full",
        label: "Full Paket (Senjata + R5)",
        price: 35000,
        badge: "Hemat Rp 11Rb",
        description: "Unlock senjata End Of The Line R1 sekaligus penuh sampai Refinement R5.",
      },
      {
        id: "gi-endline-r1",
        label: "Senjata Saja (R1)",
        price: 20000,
        description: "Khusus unlock senjata End Of The Line R1 saja tanpa refinement tambahan.",
      },
      {
        id: "gi-endline-ref1",
        label: "Tambah +1 Refine (Sudah Ada Senjata)",
        price: 6500,
        description:
          "Bagi yang sudah punya End Of The Line — bisa tambah jumlah (qty) di keranjang untuk +2 / +3 / +4 refine.",
      },
    ],
  },
  {
    id: 111,
    name: "Ascend Materials (Per Item)",
    game: "Genshin Impact",
    category: "Farming & Build",
    price: 80,
    pricingMode: "per_unit",
    unitLabel: "Item",
    minQty: 10,
    hasEstimatedTime: false,
    estimatedTime: "",
    image: GENSHIN_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Farming Local Specialty / Ascend Materials per region dengan harga per item.\n• Pilih region lalu masukkan jumlah item (contoh: 168 item untuk Ascend penuh Lv. 90).",
    variants: [
      { id: "gi-mat-mond", label: "Mondstadt", price: 90, unitLabel: "Item" },
      { id: "gi-mat-liyue", label: "Liyue", price: 80, unitLabel: "Item", badge: "Termurah" },
      { id: "gi-mat-ina", label: "Inazuma", price: 90, unitLabel: "Item" },
      { id: "gi-mat-sum", label: "Sumeru", price: 90, unitLabel: "Item" },
      { id: "gi-mat-fon", label: "Fontaine", price: 90, unitLabel: "Item" },
      { id: "gi-mat-nat", label: "Natlan", price: 90, unitLabel: "Item" },
    ],
  },

  // ======================== ARKNIGHTS: ENDFIELD ========================
  {
    id: 301,
    name: "Rawat Akun Arknights: Endfield",
    game: "Arknights: Endfield",
    category: "Rawat Akun",
    price: 5000,
    pricingMode: "variants",
    allowMultiSelect: false,
    hasEstimatedTime: true,
    estimatedTime: "1–30 Hari",
    image: ENDFIELD_IMG,
    popular: true,
    hasSlot: true,
    defaultStock: 5,
    hasDetail: true,
    detailInfo:
      "• Rawat akun harian, mingguan, dan bulanan Talos-II.\n• Daily quest, habiskan stamina, pengelolaan AIC Factory & event harian 100% manual.",
    variants: [
      { id: "ef-rawat-harian", label: "Harian (1 Hari)", price: 5000 },
      { id: "ef-rawat-mingguan", label: "Mingguan (7 Hari)", price: 25000 },
      { id: "ef-rawat-bulanan", label: "Bulanan (30 Hari)", price: 80000, badge: "Hemat" },
    ],
  },
  {
    id: 302,
    name: "Eksplorasi Zona & Zipline 100%",
    game: "Arknights: Endfield",
    category: "Eksplorasi Map",
    price: 140000,
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "2–3 Hari",
    image: ENDFIELD_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Clear penuh chest, node koleksi, relay tower, dan optimasi jalur Zipline Talos-II.\n• 100% manual oleh penjoki Endfield berpengalaman.",
  },
  {
    id: 303,
    name: "Main Story & Protocol Quest",
    game: "Arknights: Endfield",
    category: "Story & Quest",
    price: 85000,
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "1–2 Hari",
    image: ENDFIELD_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: false,
  },
  {
    id: 304,
    name: "Setup AIC Factory & Farming Operator",
    game: "Arknights: Endfield",
    category: "Farming & Build",
    price: 115000,
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "2–4 Hari",
    image: ENDFIELD_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Penataan jalur produksi AIC Factory efisien + farming material promosi Operator.",
  },

  // ======================== HONKAI STAR RAIL ========================
  {
    id: 1,
    name: "Rawat Akun Bulanan (30 Hari)",
    game: "Honkai Star Rail",
    category: "Rawat Akun",
    price: 150000,
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "30 Hari",
    image: HSR_IMG,
    popular: true,
    hasSlot: true,
    defaultStock: 5,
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
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "2–6 Jam",
    image: HSR_IMG,
    popular: true,
    hasSlot: false,
    hasDetail: true,
    detailInfo:
      "• Clear penuh 36★ Memory of Chaos, 12★ Pure Fiction, atau 12★ Apocalyptic Shadow.\n• Dilakukan manual dengan optimalisasi rotasi tim & pemindahan relic sementara bila diperlukan.\n• Sertakan screenshot hasil clear sebelum–sesudah di halaman Cek Order.",
  },
  {
    id: 3,
    name: "Trailblaze Mission (Full Patch)",
    game: "Honkai Star Rail",
    category: "Story & Quest",
    price: 90000,
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "1–2 Hari",
    image: HSR_IMG,
    popular: false,
    hasSlot: false,
    hasDetail: false,
  },
  {
    id: 4,
    name: "Build 1 Karakter + Farming Relic",
    game: "Honkai Star Rail",
    category: "Farming & Build",
    price: 120000,
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "3–5 Hari",
    image: HSR_IMG,
    popular: false,
    hasSlot: false,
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
    pricingMode: "fixed",
    hasEstimatedTime: true,
    estimatedTime: "30 Hari",
    image: HSR_IMG,
    popular: true,
    hasSlot: true,
    defaultStock: 5,
    hasDetail: true,
    detailInfo:
      "• Gabungan Rawat Akun 30 Hari + Full Clear MoC, Pure Fiction, dan Apocalyptic Shadow selama 1 bulan penuh.\n• Lebih hemat Rp 45.000 dibanding order terpisah.",
  },
];
