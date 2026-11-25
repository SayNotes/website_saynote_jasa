"use client";

import React, { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { storeProducts, StoreProduct, GameTitle } from "@/data/products";

const SCHEMA_VERSION = "joki-v8";

export interface CartItemState {
  id: number;
  productId?: number;
  name: string;
  game: string;
  price: number;
  image: string;
  qty: number;
  unitLabel?: string;
}

export interface AuthUser {
  username: string;
  email: string;
  role: "Admin" | "User" | "VIP";
  savedUid?: string;
  savedServer?: string;
  favoriteGame?: string;
}

export interface ManagedProduct extends StoreProduct {
  /** Apakah estimasi pengerjaan ditampilkan di katalog storefront (ON/OFF) */
  hasEstimatedTime: boolean;
  /** Apakah layanan ini menggunakan batas slot (mis. paket bulanan 30 hari) */
  hasSlot: boolean;
  /** Jumlah slot antrian joki yang tersedia saat hasSlot aktif (0 = Slot Penuh) */
  stock: number;
}

export type GameAvailabilityMode = "active" | "unavailable" | "hidden";

export const defaultGameAvailability: Record<GameTitle, GameAvailabilityMode> = {
  "Wuthering Waves": "active",
  "Genshin Impact": "active",
  "Honkai Star Rail": "active",
  "Arknights: Endfield": "active",
};

export interface StoreConfigState {
  storeName: string;
  waNumber: string;
  promoDiscount: number;
  announcement: string;
  maintenanceMode: boolean;
  /** Persentase komisi default untuk penjoki/worker (mis. 70%) */
  defaultWorkerCommission: number;
  /** Status layanan per game: active (buka), unavailable (abu-abu / tutup), hidden (sembunyikan) */
  gameAvailability?: Record<GameTitle, GameAvailabilityMode>;
}

export interface BannerSlide {
  id: number;
  productId: number;
  name: string;
  subtitle: string;
  game: GameTitle;
  price: number;
  productImage: string;
  bannerImage?: string;
  tag: string;
  accentGlow: string;
}

export interface CouponData {
  code: string;
  title: string;
  description: string;
  type: "fixed" | "percent";
  value: number;
  maxDiscount?: number;
  minSubtotal: number;
  badge: string;
  quota: number;
  usedCount: number;
  expiresAt: string; // YYYY-MM-DD
  active: boolean;
}

export type OrderStatus =
  | "WaitingPayment"
  | "Queued"
  | "InProgress"
  | "Completed"
  | "Cancelled";

export interface JokiWorker {
  id: number;
  name: string;
  handle: string;
  games: Array<GameTitle>;
  commissionRate: number; // % untuk penjoki, misal 70
  maxSlots: number;
  status: "Tersedia" | "Sibuk" | "Libur";
}

export interface StoreOrder {
  id: string;
  customer: string;
  uid: string;
  server: string;
  game: string;
  item: string;
  itemsDetail?: Array<{ name: string; game: string; qty: number; price: number }>;
  subTotal: number;
  discount: number;
  couponCode?: string;
  paymentMethod?: string;
  paymentFee?: number;
  amount: number;
  status: OrderStatus;
  date: string;
  userEmail?: string;
  // Field khusus operasional Jasa Joki
  loginMethod?: string;
  safePlayHours?: string;
  requestNotes?: string;
  workerId?: number;
  workerName?: string;
  workerCommission?: number;
  progressNote?: string;
  deadline?: string;
  proofImages?: string[];
}

export interface TestimonialItem {
  id: number;
  name: string;
  game: string;
  item: string;
  rating: number;
  comment: string;
  picture: string;
  time: string;
  status: "Approved" | "Pending";
}

export interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface CartSliceState {
  items: CartItemState[];
}

interface FilterSliceState {
  selectedGame: string;
  selectedCategory: string;
  searchQuery: string;
}

interface AuthSliceState {
  user: AuthUser | null;
  registeredUsers: Array<{
    username: string;
    email: string;
    password: string;
    savedUid?: string;
    savedServer?: string;
    favoriteGame?: string;
  }>;
}

interface CatalogSliceState {
  products: ManagedProduct[];
  config: StoreConfigState;
  banners: BannerSlide[];
  coupons: CouponData[];
  orders: StoreOrder[];
  workers: JokiWorker[];
  testimonials: TestimonialItem[];
}

interface UiSliceState {
  toasts: ToastItem[];
  hydrated: boolean;
}

export const defaultManagedProducts: ManagedProduct[] = storeProducts.map(
  (p) => {
    const isMonthlySlot =
      p.hasSlot ??
      (p.category === "Rawat Akun" ||
        p.estimatedTime.toLowerCase().includes("30 hari"));
    return {
      ...p,
      hasEstimatedTime: p.hasEstimatedTime ?? true,
      hasSlot: isMonthlySlot,
      stock: isMonthlySlot ? (p.defaultStock ?? 5) : 0,
    };
  }
);

export const defaultStoreConfig: StoreConfigState = {
  storeName: "SAYNOTE JOKI",
  waNumber: "6285156540163",
  promoDiscount: 10000,
  announcement:
    "Open Slot Joki Patch Terbaru — Rawat Akun, Endgame Clear & Eksplorasi 100% Manual! Gunakan kupon JOKIHEMAT15.",
  maintenanceMode: false,
  defaultWorkerCommission: 70,
  gameAvailability: { ...defaultGameAvailability },
};

export const defaultWorkers: JokiWorker[] = [
  {
    id: 1,
    name: "Raka Pratama",
    handle: "@raka_hsr",
    games: ["Honkai Star Rail", "Genshin Impact"],
    commissionRate: 70,
    maxSlots: 5,
    status: "Tersedia",
  },
  {
    id: 2,
    name: "Nadia Kusuma",
    handle: "@nadia_teyvat",
    games: ["Genshin Impact"],
    commissionRate: 70,
    maxSlots: 4,
    status: "Sibuk",
  },
  {
    id: 3,
    name: "Fajar Endmin",
    handle: "@fajar_talos",
    games: ["Arknights: Endfield", "Honkai Star Rail"],
    commissionRate: 75,
    maxSlots: 4,
    status: "Tersedia",
  },
  {
    id: 4,
    name: "Dika Rover",
    handle: "@dika_wuwa",
    games: ["Wuthering Waves", "Genshin Impact"],
    commissionRate: 70,
    maxSlots: 5,
    status: "Tersedia",
  },
];

export const defaultBanners: BannerSlide[] = [
  {
    id: 4,
    productId: 201,
    name: "Rawat Akun & Main Quest Wuthering Waves",
    subtitle: "Progress Harian, Mingguan, Bulanan PLUS & Act 1–11 manual tanpa cheat",
    game: "Wuthering Waves",
    price: 7000,
    productImage: "/images/wuwa-icon.jpg",
    bannerImage: "/images/banner-wuwa.jpg",
    tag: "Baru: Wuthering Waves",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(45, 212, 191, 0.30) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 78%)",
  },
  {
    id: 1,
    productId: 101,
    name: "Joki Genshin Impact (2+ Thn Aman)",
    subtitle: "Rawat Akun (Max 2 Slot), Quest Archon Mondstadt–Natlan, Mancing R5 & Crystal Core",
    game: "Genshin Impact",
    price: 5000,
    productImage: "/images/54795ec619ebda94c86d00184861c96f.webp",
    bannerImage: "/images/banner-genshin.jpg",
    tag: "Joki Favorit Genshin",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(129, 140, 248, 0.32) 0%, rgba(59, 130, 246, 0.12) 45%, transparent 78%)",
  },
  {
    id: 2,
    productId: 5,
    name: "Combo Rawat Akun + All Endgame",
    subtitle: "Daily 30 hari + Full Clear MoC 12, Pure Fiction & Apocalyptic Shadow",
    game: "Honkai Star Rail",
    price: 225000,
    productImage: "/images/e52da5a31de788599378924f0e639557.webp",
    bannerImage: "/images/banner-hsr.jpg",
    tag: "Paket Hemat HSR",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(244, 114, 182, 0.32) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 78%)",
  },
  {
    id: 3,
    productId: 301,
    name: "Rawat Akun Arknights: Endfield",
    subtitle: "Paket Harian 5rb, Mingguan 25rb, Bulanan 80rb — dikelola penjoki pro",
    game: "Arknights: Endfield",
    price: 5000,
    productImage: "/images/endfield-icon.jpg",
    bannerImage: "/images/banner-endfield.jpg",
    tag: "Open Slot Endfield",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(250, 204, 21, 0.24) 0%, transparent 78%)",
  },
];

export const defaultCoupons: CouponData[] = [
  {
    code: "WELCOME10",
    title: "Diskon Order Pertama",
    description: "Potongan langsung Rp 10.000 tanpa min. order joki",
    type: "fixed",
    value: 10000,
    minSubtotal: 0,
    badge: "Rp 10Rb",
    quota: 100,
    usedCount: 18,
    expiresAt: "2027-12-31",
    active: true,
  },
  {
    code: "JOKIHEMAT15",
    title: "Promo Rawat Akun",
    description: "Potongan Rp 15.000 (Min. order Rp 120.000)",
    type: "fixed",
    value: 15000,
    minSubtotal: 120000,
    badge: "Rp 15Rb",
    quota: 60,
    usedCount: 14,
    expiresAt: "2027-12-31",
    active: true,
  },
  {
    code: "ENDGAME15",
    title: "Diskon Endgame & Eksplor",
    description: "Diskon 15% maks. Rp 35.000 (Min. Rp 150.000)",
    type: "percent",
    value: 15,
    maxDiscount: 35000,
    minSubtotal: 150000,
    badge: "15% OFF",
    quota: 75,
    usedCount: 9,
    expiresAt: "2027-12-31",
    active: true,
  },
  {
    code: "COMBO25",
    title: "Cashback Paket Combo",
    description: "Potongan Rp 25.000 (Min. order Rp 200.000)",
    type: "fixed",
    value: 25000,
    minSubtotal: 200000,
    badge: "Rp 25Rb",
    quota: 40,
    usedCount: 6,
    expiresAt: "2027-12-31",
    active: true,
  },
];

export const defaultOrders: StoreOrder[] = [
  {
    id: "JOK-1092",
    customer: "Rover Solaris",
    uid: "901458221",
    server: "SEA",
    game: "Wuthering Waves",
    item: "Rawat Akun Wuthering Waves — Progress Bulanan (Monthly)",
    subTotal: 150000,
    discount: 10000,
    paymentMethod: "QRIS",
    paymentFee: 980,
    amount: 140980,
    status: "InProgress",
    date: "Hari ini, 15:05",
    loginMethod: "Kuro Games Account",
    safePlayHours: "22:00 – 07:00 WIB",
    requestNotes: "240 Waveplate fokus Tacet Field Havoc, jangan pakai Crystal Solvent.",
    workerId: 4,
    workerName: "Dika Rover",
    workerCommission: 98686,
    progressNote: "Daily 100 poin, Battle Pass, & Fantasies of the Thousand Gateways mingguan aman beres.",
    deadline: "Hari ke-9 / 30",
    proofImages: ["/images/banner-wuwa.jpg"],
  },
  {
    id: "JOK-1091",
    customer: "Sultan Andara",
    uid: "801234912",
    server: "Asia",
    game: "Honkai Star Rail",
    item: "Paket Combo Rawat + All Endgame",
    subTotal: 225000,
    discount: 10000,
    paymentMethod: "BCA VA",
    paymentFee: 4000,
    amount: 219000,
    status: "InProgress",
    date: "Hari ini, 14:20",
    loginMethod: "HoYoverse Account",
    safePlayHours: "22:00 – 07:00 WIB",
    requestNotes: "Jangan pakai Fuel & jangan gacha banner karakter.",
    workerId: 1,
    workerName: "Raka Pratama",
    workerCommission: 153300,
    progressNote: "MoC 12 clear 36★, Daily hari ke-18 lancar.",
    deadline: "Hari ke-18 / 30",
    proofImages: ["/images/banner-hsr.jpg"],
  },
  {
    id: "JOK-1090",
    customer: "Endministrator",
    uid: "550192831",
    server: "Global",
    game: "Arknights: Endfield",
    item: "Eksplorasi Zona & Zipline 100%",
    subTotal: 140000,
    discount: 10000,
    paymentMethod: "QRIS",
    paymentFee: 910,
    amount: 130910,
    status: "InProgress",
    date: "Hari ini, 13:45",
    loginMethod: "Gryphline Account",
    safePlayHours: "Bebas (Konfirmasi WA dulu)",
    requestNotes: "Fokus buka semua jalur Zipline & relay utama.",
    workerId: 3,
    workerName: "Fajar Endmin",
    workerCommission: 98183,
    progressNote: "Zona 1 & 2 sudah beres, lanjut pasang Zipline Zona 3.",
    deadline: "Est. 2 Hari",
    proofImages: ["/images/banner-endfield.jpg"],
  },
  {
    id: "JOK-1089",
    customer: "Traveler Lumine",
    uid: "819203844",
    server: "Asia",
    game: "Genshin Impact",
    item: "Eksplorasi Map 100% + Oculus",
    subTotal: 185000,
    discount: 10000,
    paymentMethod: "QRIS",
    paymentFee: 1225,
    amount: 176225,
    status: "Completed",
    date: "Hari ini, 12:10",
    loginMethod: "HoYoverse Account",
    safePlayHours: "09:00 – 17:00 WIB",
    requestNotes: "Primogem jangan dipakai, simpan semua.",
    workerId: 2,
    workerName: "Nadia Kusuma",
    workerCommission: 123358,
    progressNote: "Eksplorasi Natlan selesai bersih + semua Pyroculus terkumpul.",
    deadline: "Selesai",
    proofImages: ["/images/banner-genshin.jpg"],
  },
  {
    id: "JOK-1088",
    customer: "Perlica Talos",
    uid: "550998123",
    server: "Global",
    game: "Arknights: Endfield",
    item: "Rawat Akun Talos-II (30 Hari)",
    subTotal: 155000,
    discount: 10000,
    paymentMethod: "DANA",
    paymentFee: 2175,
    amount: 147175,
    status: "Queued",
    date: "Kemarin, 21:15",
    loginMethod: "Gryphline Account",
    safePlayHours: "23:00 – 06:00 WIB",
    requestNotes: "Optimalkan factory & habiskan stamina harian.",
    workerId: 3,
    workerName: "Fajar Endmin",
    workerCommission: 110381,
    progressNote: "Masuk antrian, mulai login malam ini pukul 23:00 WIB.",
    deadline: "Est. 30 Hari",
    proofImages: [],
  },
  {
    id: "JOK-1087",
    customer: "Kafka Hunter",
    uid: "805512390",
    server: "Asia",
    game: "Honkai Star Rail",
    item: "Full Clear MoC 12 / PF / AS",
    subTotal: 65000,
    discount: 10000,
    paymentMethod: "QRIS",
    paymentFee: 385,
    amount: 55385,
    status: "WaitingPayment",
    date: "Kemarin, 19:00",
    loginMethod: "QR Code Login",
    safePlayHours: "19:00 – 22:00 WIB",
    requestNotes: "Clear MoC 12 saja pakai tim Firefly & Acheron.",
    progressNote: "Menunggu konfirmasi pembayaran via WhatsApp.",
    deadline: "Est. 3 Jam",
    proofImages: [],
  },
  {
    id: "JOK-1086",
    customer: "Wriothesley",
    uid: "811442204",
    server: "Asia",
    game: "Genshin Impact",
    item: "Full Clear Spiral Abyss 36★",
    subTotal: 55000,
    discount: 10000,
    paymentMethod: "OVO / GoPay",
    paymentFee: 900,
    amount: 45900,
    status: "Completed",
    date: "Kemarin, 16:40",
    loginMethod: "HoYoverse Account",
    safePlayHours: "Bebas",
    requestNotes: "Usahakan full 36 bintang tanpa ganti build utama.",
    workerId: 2,
    workerName: "Nadia Kusuma",
    workerCommission: 32130,
    progressNote: "Spiral Abyss Floor 9–12 selesai 36★ bersih dalam 40 menit.",
    deadline: "Selesai",
    proofImages: ["/images/banner-genshin.jpg"],
  },
];

export const defaultTestimonials: TestimonialItem[] = [
  {
    id: 1,
    name: "Sultan A.",
    game: "Honkai Star Rail",
    item: "Paket Combo Rawat + All Endgame",
    rating: 5,
    comment:
      "MoC 12 sama Pure Fiction langsung 36★ bersih, laporan progres harian rapi dan akun 100% aman!",
    picture: "/images/e52da5a31de788599378924f0e639557.webp",
    time: "2 menit lalu",
    status: "Approved",
  },
  {
    id: 2,
    name: "Endmin_09",
    game: "Arknights: Endfield",
    item: "Eksplorasi Zona & Zipline 100%",
    rating: 5,
    comment:
      "Jalur Zipline rapi banget, eksplorasi 100% selesai lebih cepat dari estimasi. Penjokinya komunikatif!",
    picture: "/images/endfield-icon.jpg",
    time: "18 menit lalu",
    status: "Approved",
  },
  {
    id: 3,
    name: "Lumine ID",
    game: "Genshin Impact",
    item: "Eksplorasi Map 100% + Oculus",
    rating: 5,
    comment:
      "Natlan 100% manual tanpa cheat, Primogem utuh gak disentuh sama sekali. Langganan rawat akun di sini!",
    picture: "/images/54795ec619ebda94c86d00184861c96f.webp",
    time: "1 jam lalu",
    status: "Approved",
  },
  {
    id: 4,
    name: "KafkaLover",
    game: "Honkai Star Rail",
    item: "Full Clear MoC 12 / PF / AS",
    rating: 5,
    comment:
      "Proses cepat banget gak sampai 2 jam udah clear semua endgame, langsung dikasih bukti screenshot.",
    picture: "/images/e52da5a31de788599378924f0e639557.webp",
    time: "3 jam lalu",
    status: "Approved",
  },
];

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] } as CartSliceState,
  reducers: {
    hydrateCart: (state, action: PayloadAction<CartItemState[]>) => {
      state.items = action.payload;
    },
    addToCart: (
      state,
      action: PayloadAction<Omit<CartItemState, "qty"> & { qty?: number }>
    ) => {
      const addQty = Math.max(1, Number(action.payload.qty) || 1);
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        existing.qty += addQty;
      } else {
        state.items.push({ ...action.payload, qty: addQty });
      }
    },
    updateCartQty: (
      state,
      action: PayloadAction<{ id: number; qty: number }>
    ) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) {
        item.qty = Math.max(1, action.payload.qty);
      }
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

const filterSlice = createSlice({
  name: "filter",
  initialState: {
    selectedGame: "Semua",
    selectedCategory: "Semua Layanan",
    searchQuery: "",
  } as FilterSliceState,
  reducers: {
    setSelectedGame: (state, action: PayloadAction<string>) => {
      state.selectedGame = action.payload;
      state.selectedCategory = "Semua Layanan";
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    resetFilters: (state) => {
      state.selectedGame = "Semua";
      state.selectedCategory = "Semua Layanan";
      state.searchQuery = "";
    },
  },
});

const catalogSlice = createSlice({
  name: "catalog",
  initialState: {
    products: defaultManagedProducts,
    config: defaultStoreConfig,
    banners: defaultBanners,
    coupons: defaultCoupons,
    orders: defaultOrders,
    workers: defaultWorkers,
    testimonials: defaultTestimonials,
  } as CatalogSliceState,
  reducers: {
    hydrateCatalog: (
      state,
      action: PayloadAction<{
        products?: ManagedProduct[];
        config?: StoreConfigState;
        banners?: BannerSlide[];
        coupons?: CouponData[];
        orders?: StoreOrder[];
        workers?: JokiWorker[];
        testimonials?: TestimonialItem[];
      }>
    ) => {
      if (action.payload.products && action.payload.products.length > 0) {
        state.products = action.payload.products;
      }
      if (action.payload.config) {
        state.config = {
          ...defaultStoreConfig,
          ...action.payload.config,
          gameAvailability: {
            ...defaultGameAvailability,
            ...(action.payload.config.gameAvailability || {}),
          },
        };
      }
      if (action.payload.banners && action.payload.banners.length > 0) {
        state.banners = action.payload.banners;
      }
      if (action.payload.coupons && action.payload.coupons.length > 0) {
        state.coupons = action.payload.coupons;
      }
      if (action.payload.orders && action.payload.orders.length > 0) {
        state.orders = action.payload.orders;
      }
      if (action.payload.workers && action.payload.workers.length > 0) {
        state.workers = action.payload.workers;
      }
      if (
        action.payload.testimonials &&
        action.payload.testimonials.length > 0
      ) {
        state.testimonials = action.payload.testimonials;
      }
    },
    addProduct: (state, action: PayloadAction<ManagedProduct>) => {
      state.products.unshift(action.payload);
    },
    updateProduct: (state, action: PayloadAction<ManagedProduct>) => {
      const idx = state.products.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) {
        state.products[idx] = action.payload;
      }
    },
    deleteProduct: (state, action: PayloadAction<number>) => {
      state.products = state.products.filter((p) => p.id !== action.payload);
    },
    decrementProductStocks: (
      state,
      action: PayloadAction<Array<{ id: number; qty: number }>>
    ) => {
      action.payload.forEach(({ id, qty }) => {
        const prod = state.products.find((p) => p.id === id);
        if (prod && prod.hasSlot) {
          prod.stock = Math.max(0, prod.stock - qty);
        }
      });
    },
    updateStoreConfig: (state, action: PayloadAction<StoreConfigState>) => {
      state.config = {
        ...action.payload,
        gameAvailability: {
          ...defaultGameAvailability,
          ...(state.config.gameAvailability || {}),
          ...(action.payload.gameAvailability || {}),
        },
      };
    },
    setGameAvailability: (
      state,
      action: PayloadAction<{ game: GameTitle; mode: GameAvailabilityMode }>
    ) => {
      state.config.gameAvailability = {
        ...defaultGameAvailability,
        ...(state.config.gameAvailability || {}),
        [action.payload.game]: action.payload.mode,
      };
    },
    // CRUD Banner Carousel
    addBanner: (state, action: PayloadAction<BannerSlide>) => {
      state.banners.unshift(action.payload);
    },
    updateBanner: (state, action: PayloadAction<BannerSlide>) => {
      const idx = state.banners.findIndex((b) => b.id === action.payload.id);
      if (idx !== -1) {
        state.banners[idx] = action.payload;
      }
    },
    deleteBanner: (state, action: PayloadAction<number>) => {
      if (state.banners.length <= 1) return;
      state.banners = state.banners.filter((b) => b.id !== action.payload);
    },
    // CRUD Kupon
    addCoupon: (state, action: PayloadAction<CouponData>) => {
      state.coupons.unshift(action.payload);
    },
    updateCoupon: (
      state,
      action: PayloadAction<{ originalCode: string; data: CouponData }>
    ) => {
      const idx = state.coupons.findIndex(
        (c) => c.code === action.payload.originalCode
      );
      if (idx !== -1) {
        state.coupons[idx] = action.payload.data;
      }
    },
    deleteCoupon: (state, action: PayloadAction<string>) => {
      state.coupons = state.coupons.filter((c) => c.code !== action.payload);
    },
    incrementCouponUsage: (state, action: PayloadAction<string>) => {
      const target = state.coupons.find((c) => c.code === action.payload);
      if (target) {
        target.usedCount += 1;
      }
    },
    // CRUD Tim Penjoki / Worker
    addWorker: (state, action: PayloadAction<JokiWorker>) => {
      state.workers.unshift(action.payload);
    },
    updateWorker: (state, action: PayloadAction<JokiWorker>) => {
      const idx = state.workers.findIndex((w) => w.id === action.payload.id);
      if (idx !== -1) {
        state.workers[idx] = action.payload;
      }
    },
    deleteWorker: (state, action: PayloadAction<number>) => {
      state.workers = state.workers.filter((w) => w.id !== action.payload);
    },
    // Orders
    createOrder: (state, action: PayloadAction<StoreOrder>) => {
      state.orders.unshift(action.payload);
    },
    updateOrderStatus: (
      state,
      action: PayloadAction<{ id: string; status: OrderStatus }>
    ) => {
      const target = state.orders.find((o) => o.id === action.payload.id);
      if (target) {
        target.status = action.payload.status;
      }
    },
    updateOrderDetails: (
      state,
      action: PayloadAction<{ id: string; updates: Partial<StoreOrder> }>
    ) => {
      const idx = state.orders.findIndex((o) => o.id === action.payload.id);
      if (idx !== -1) {
        state.orders[idx] = { ...state.orders[idx], ...action.payload.updates };
      }
    },
    deleteOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter((o) => o.id !== action.payload);
    },
    // Testimoni
    addTestimonial: (state, action: PayloadAction<TestimonialItem>) => {
      state.testimonials.unshift(action.payload);
    },
    updateTestimonialStatus: (
      state,
      action: PayloadAction<{ id: number; status: "Approved" | "Pending" }>
    ) => {
      const target = state.testimonials.find((t) => t.id === action.payload.id);
      if (target) {
        target.status = action.payload.status;
      }
    },
    deleteTestimonial: (state, action: PayloadAction<number>) => {
      state.testimonials = state.testimonials.filter(
        (t) => t.id !== action.payload
      );
    },
  },
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    registeredUsers: [],
  } as AuthSliceState,
  reducers: {
    hydrateAuth: (
      state,
      action: PayloadAction<{
        user: AuthUser | null;
        registeredUsers: AuthSliceState["registeredUsers"];
      }>
    ) => {
      state.user = action.payload.user;
      state.registeredUsers = action.payload.registeredUsers;
    },
    loginUser: (state, action: PayloadAction<AuthUser>) => {
      const match = state.registeredUsers.find(
        (u) => u.email.toLowerCase() === action.payload.email.toLowerCase()
      );
      state.user = {
        ...action.payload,
        savedUid: action.payload.savedUid ?? match?.savedUid,
        savedServer: action.payload.savedServer ?? match?.savedServer,
        favoriteGame: action.payload.favoriteGame ?? match?.favoriteGame,
      };
    },
    registerUser: (
      state,
      action: PayloadAction<{
        username: string;
        email: string;
        password: string;
      }>
    ) => {
      state.registeredUsers.push(action.payload);
      state.user = {
        username: action.payload.username,
        email: action.payload.email,
        role: "User",
      };
    },
    updateUserProfile: (
      state,
      action: PayloadAction<{
        username?: string;
        savedUid?: string;
        savedServer?: string;
        favoriteGame?: string;
      }>
    ) => {
      if (!state.user) return;
      state.user = { ...state.user, ...action.payload };
      const idx = state.registeredUsers.findIndex(
        (u) => u.email.toLowerCase() === state.user?.email.toLowerCase()
      );
      if (idx !== -1) {
        state.registeredUsers[idx] = {
          ...state.registeredUsers[idx],
          username: state.user.username,
          savedUid: state.user.savedUid,
          savedServer: state.user.savedServer,
          favoriteGame: state.user.favoriteGame,
        };
      }
    },
    logoutUser: (state) => {
      state.user = null;
    },
  },
});

let toastCounter = 1;

const uiSlice = createSlice({
  name: "ui",
  initialState: { toasts: [], hydrated: false } as UiSliceState,
  reducers: {
    markStoreHydrated: (state) => {
      state.hydrated = true;
    },
    pushToast: (
      state,
      action: PayloadAction<{
        message: string;
        type?: "success" | "error" | "info";
      }>
    ) => {
      const id = Date.now() + toastCounter++;
      state.toasts.push({
        id,
        message: action.payload.message,
        type: action.payload.type || "success",
      });
      if (state.toasts.length > 3) {
        state.toasts.shift();
      }
    },
    dismissToast: (state, action: PayloadAction<number>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  hydrateCart,
  addToCart,
  updateCartQty,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export const {
  setSelectedGame,
  setSelectedCategory,
  setSearchQuery,
  resetFilters,
} = filterSlice.actions;

export const {
  hydrateCatalog,
  addProduct,
  updateProduct,
  deleteProduct,
  decrementProductStocks,
  updateStoreConfig,
  setGameAvailability,
  addBanner,
  updateBanner,
  deleteBanner,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  incrementCouponUsage,
  addWorker,
  updateWorker,
  deleteWorker,
  createOrder,
  updateOrderStatus,
  updateOrderDetails,
  deleteOrder,
  addTestimonial,
  updateTestimonialStatus,
  deleteTestimonial,
} = catalogSlice.actions;

export const {
  hydrateAuth,
  loginUser,
  registerUser,
  updateUserProfile,
  logoutUser,
} = authSlice.actions;

export const { pushToast, dismissToast, markStoreHydrated } = uiSlice.actions;

const store = configureStore({
  reducer: {
    cart: cartSlice.reducer,
    filter: filterSlice.reducer,
    catalog: catalogSlice.reducer,
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T,>(selector: (state: RootState) => T): T =>
  useSelector(selector);

function useDebouncedLocalStorage<T>(
  key: string,
  value: T,
  enabled: boolean,
  delayMs = 250
) {
  const skipFirstRef = React.useRef(true);

  useEffect(() => {
    if (!enabled) return;
    if (skipFirstRef.current) {
      skipFirstRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      try {
        if (value === null || value === undefined) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, JSON.stringify(value));
        }
      } catch {
        // ignore quota errors
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [key, value, enabled, delayMs]);
}

function StorageSync() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.cart.items);
  const authUser = useAppSelector((s) => s.auth.user);
  const registeredUsers = useAppSelector((s) => s.auth.registeredUsers);
  const products = useAppSelector((s) => s.catalog.products);
  const storeConfig = useAppSelector((s) => s.catalog.config);
  const banners = useAppSelector((s) => s.catalog.banners);
  const coupons = useAppSelector((s) => s.catalog.coupons);
  const orders = useAppSelector((s) => s.catalog.orders);
  const workers = useAppSelector((s) => s.catalog.workers);
  const testimonials = useAppSelector((s) => s.catalog.testimonials);
  const [hydrated, setHydrated] = React.useState(false);

  useEffect(() => {
    try {
      const savedSchema = localStorage.getItem("saynote_schema_version");
      const isFreshJokiSchema = savedSchema === SCHEMA_VERSION;

      if (isFreshJokiSchema) {
        const savedCart = localStorage.getItem("saynote_cart");
        if (savedCart) {
          dispatch(hydrateCart(JSON.parse(savedCart)));
        }
        const savedProducts = localStorage.getItem("saynote_products");
        const savedConfig = localStorage.getItem("saynote_config");
        const savedBanners = localStorage.getItem("saynote_banners");
        const savedCoupons = localStorage.getItem("saynote_coupons");
        const savedOrders = localStorage.getItem("saynote_orders");
        const savedWorkers = localStorage.getItem("saynote_workers");
        const savedTestimonials = localStorage.getItem("saynote_testimonials");
        if (
          savedProducts ||
          savedConfig ||
          savedBanners ||
          savedCoupons ||
          savedOrders ||
          savedWorkers ||
          savedTestimonials
        ) {
          const parsedProducts: ManagedProduct[] | undefined = savedProducts
            ? (JSON.parse(savedProducts) as ManagedProduct[]).map((p) => {
                const hasEstimatedTime =
                  typeof p.hasEstimatedTime === "boolean"
                    ? p.hasEstimatedTime
                    : true;
                if (typeof p.hasSlot === "boolean") {
                  return { ...p, hasEstimatedTime };
                }
                const isMonthly =
                  p.category === "Rawat Akun" ||
                  (p.estimatedTime || "").toLowerCase().includes("30 hari");
                return {
                  ...p,
                  hasEstimatedTime,
                  hasSlot: isMonthly,
                  stock: isMonthly ? p.stock || 5 : 0,
                };
              })
            : undefined;

          dispatch(
            hydrateCatalog({
              products: parsedProducts,
              config: savedConfig ? JSON.parse(savedConfig) : undefined,
              banners: savedBanners ? JSON.parse(savedBanners) : undefined,
              coupons: savedCoupons ? JSON.parse(savedCoupons) : undefined,
              orders: savedOrders ? JSON.parse(savedOrders) : undefined,
              workers: savedWorkers ? JSON.parse(savedWorkers) : undefined,
              testimonials: savedTestimonials
                ? JSON.parse(savedTestimonials)
                : undefined,
            })
          );
        }
      } else {
        // Migrasi otomatis ke skema terbaru
        localStorage.removeItem("saynote_cart");
        localStorage.removeItem("saynote_products");
        localStorage.removeItem("saynote_banners");
        localStorage.removeItem("saynote_workers");
        localStorage.setItem("saynote_schema_version", SCHEMA_VERSION);
      }

      const savedUser = localStorage.getItem("saynote_user");
      const savedRegs = localStorage.getItem("saynote_registered_users");
      dispatch(
        hydrateAuth({
          user: savedUser ? JSON.parse(savedUser) : null,
          registeredUsers: savedRegs ? JSON.parse(savedRegs) : [],
        })
      );
    } catch {
      // ignore invalid storage
    } finally {
      dispatch(markStoreHydrated());
      setHydrated(true);
    }
  }, [dispatch]);

  // Simpan per slice secara granular + debounce (tidak men-stringify semua 7 key sekaligus)
  useDebouncedLocalStorage("saynote_cart", cartItems, hydrated, 150);
  useDebouncedLocalStorage("saynote_products", products, hydrated, 300);
  useDebouncedLocalStorage("saynote_config", storeConfig, hydrated, 250);
  useDebouncedLocalStorage("saynote_banners", banners, hydrated, 250);
  useDebouncedLocalStorage("saynote_coupons", coupons, hydrated, 250);
  useDebouncedLocalStorage("saynote_orders", orders, hydrated, 200);
  useDebouncedLocalStorage("saynote_workers", workers, hydrated, 250);
  useDebouncedLocalStorage("saynote_testimonials", testimonials, hydrated, 250);
  useDebouncedLocalStorage("saynote_user", authUser, hydrated, 100);
  useDebouncedLocalStorage("saynote_registered_users", registeredUsers, hydrated, 250);

  return null;
}

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <StorageSync />
      {children}
    </Provider>
  );
}
