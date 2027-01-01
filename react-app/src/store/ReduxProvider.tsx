"use client";

import React, { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { storeProducts, StoreProduct, GameTitle } from "@/data/products";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  fetchAdminBootstrap,
  fetchCurrentUserProfile,
  fetchStorefrontBootstrap,
  mapBannerRow,
  mapServiceRow,
  mapSettingsRow,
  syncMissingCatalogServicesDb,
} from "@/lib/supabase/api";
import type { StorefrontSeed } from "@/lib/supabase/storefrontServer";

export interface CartItemState {
  id: number;
  productId?: number;
  bannerId?: number;
  variantId?: string;
  name: string;
  game: string;
  price: number;
  image: string;
  qty: number;
  unitLabel?: string;
  minQty?: number;
  maxQty?: number;
}

export interface AuthUser {
  id?: string;
  username: string;
  email: string;
  avatarUrl?: string;
  role: "Admin" | "User" | "VIP";
  favoriteGame?: string;
}

export interface ManagedProduct extends StoreProduct {
  /** Apakah estimasi pengerjaan ditampilkan di katalog storefront (ON/OFF) */
  hasEstimatedTime: boolean;
  /** Apakah layanan ini menggunakan batas slot (mis. paket bulanan 30 hari) */
  hasSlot: boolean;
  /** Jumlah slot antrian joki yang tersedia saat hasSlot aktif (0 = Slot Penuh) */
  stock: number;
  /** Apakah layanan tampil di etalase publik (true) atau disembunyikan sementara (false) */
  active?: boolean;
  /** Status layanan individual: active (buka), unavailable (tutup abu-abu), hidden (sembunyi) */
  availabilityMode?: GameAvailabilityMode;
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
  facebookUrl?: string;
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
  commissionRate: number;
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
  customerWhatsapp?: string;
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
  authReady: boolean;
}

interface CatalogSliceState {
  products: ManagedProduct[];
  config: StoreConfigState;
  banners: BannerSlide[];
  coupons: CouponData[];
  orders: StoreOrder[];
  workers: JokiWorker[];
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
    const availMode = p.availabilityMode ?? "active";
    return {
      ...p,
      hasEstimatedTime: p.hasEstimatedTime ?? true,
      hasSlot: isMonthlySlot,
      stock: isMonthlySlot ? (p.defaultStock ?? 5) : 0,
      availabilityMode: availMode,
      active: availMode !== "hidden",
    };
  }
);

export const defaultStoreConfig: StoreConfigState = {
  storeName: "SAYNOTE JOKI",
  waNumber: "628986025862",
  facebookUrl: "https://www.facebook.com",
  promoDiscount: 0,
  announcement:
    "Open Slot Joki Patch Terbaru — Rawat Akun, Endgame Clear & Eksplorasi 100% Manual! Login untuk dapatkan kupon",
  maintenanceMode: false,
  defaultWorkerCommission: 0,
  gameAvailability: { ...defaultGameAvailability },
};

export const defaultWorkers: JokiWorker[] = [
  {
    id: 1,
    name: "SayNote",
    handle: "@saynote",
    games: [
      "Wuthering Waves",
      "Genshin Impact",
      "Honkai Star Rail",
      "Arknights: Endfield",
    ],
    commissionRate: 0,
    maxSlots: 10,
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
    usedCount: 0,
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
    usedCount: 0,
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
    usedCount: 0,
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
    usedCount: 0,
    expiresAt: "2027-12-31",
    active: true,
  },
];

// Production clean state: 0 fake dummy orders
export const defaultOrders: StoreOrder[] = [];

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
      const p = action.payload;
      const addQty = Math.max(1, Number(p.qty) || 1);
      const clamp = (q: number, it: { minQty?: number; maxQty?: number }) =>
        Math.min(it.maxQty && it.maxQty > 0 ? it.maxQty : 10000, Math.max(it.minQty || 1, q));
      // Gabung berdasarkan banner non-produk, atau produk + varian
      const existing = state.items.find((i) =>
        p.bannerId !== undefined
          ? i.bannerId === p.bannerId
          : p.productId !== undefined
          ? !i.bannerId &&
            (i.productId ?? i.id) === p.productId &&
            (i.variantId || "") === (p.variantId || "")
          : !i.bannerId && i.id === p.id
      );
      if (existing) {
        existing.minQty = p.minQty ?? existing.minQty;
        existing.maxQty = p.maxQty ?? existing.maxQty;
        existing.qty = clamp(existing.qty + addQty, existing);
      } else {
        let lineId = p.id;
        while (state.items.some((i) => i.id === lineId)) lineId += 100000;
        state.items.push({ ...p, id: lineId, qty: clamp(addQty, p) });
      }
    },
    updateCartQty: (
      state,
      action: PayloadAction<{ id: number; qty: number }>
    ) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) {
        const max = item.maxQty && item.maxQty > 0 ? item.maxQty : 10000;
        item.qty = Math.min(max, Math.max(item.minQty || 1, Math.floor(action.payload.qty) || 1));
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
      if (action.payload.coupons) {
        state.coupons = action.payload.coupons;
      }
      if (action.payload.orders) {
        state.orders = action.payload.orders;
      }
      if (action.payload.workers) {
        state.workers = action.payload.workers;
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
  },
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    authReady: false,
  } as AuthSliceState,
  reducers: {
    hydrateAuth: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload;
      state.authReady = true;
    },
    loginUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.authReady = true;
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
} = catalogSlice.actions;

export const {
  hydrateAuth,
  loginUser,
  updateUserProfile,
  logoutUser,
} = authSlice.actions;

export const { pushToast, dismissToast, markStoreHydrated } = uiSlice.actions;

function makeStore() {
  return configureStore({
    reducer: {
      cart: cartSlice.reducer,
      filter: filterSlice.reducer,
      catalog: catalogSlice.reducer,
      auth: authSlice.reducer,
      ui: uiSlice.reducer,
    },
  });
}

type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T,>(selector: (state: RootState) => T): T =>
  useSelector(selector);

const emptyHydrateSubscribe = () => () => {};
export const useHydrated = (): boolean =>
  React.useSyncExternalStore(
    emptyHydrateSubscribe,
    () => true,
    () => false
  );

function SupabaseSync() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.cart.items);
  const authRole = useAppSelector((s) => s.auth.user?.role);
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const skipFirstCartSave = React.useRef(true);

  // 1. Hydrate local guest shopping cart & fetch live Supabase catalog + session
  useEffect(() => {
    let active = true;

    try {
      // Bersihkan sisa key localStorage lama dari versi non-database
      [
        "saynote_products",
        "saynote_config",
        "saynote_banners",
        "saynote_coupons",
        "saynote_orders",
        "saynote_workers",
        "saynote_testimonials",
        "saynote_user",
        "saynote_registered_users",
      ].forEach((legacyKey) => localStorage.removeItem(legacyKey));

      const savedCart = localStorage.getItem("saynote_cart_v1");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          const safeCart = parsed
            .filter(
              (it) =>
                it &&
                typeof it.id === "number" &&
                Number.isFinite(it.id) &&
                typeof it.name === "string" &&
                typeof it.price === "number" &&
                Number.isFinite(it.price) &&
                it.price >= 0 &&
                typeof it.qty === "number" &&
                Number.isFinite(it.qty) &&
                it.qty >= 1
            )
            .slice(0, 100)
            .map((it) => ({
              ...it,
              bannerId:
                typeof it.bannerId === "number" &&
                Number.isInteger(it.bannerId) &&
                it.bannerId > 0
                  ? it.bannerId
                  : undefined,
              minQty: typeof it.minQty === "number" && it.minQty > 0 ? Math.floor(it.minQty) : undefined,
              maxQty: typeof it.maxQty === "number" && it.maxQty > 0 ? Math.floor(it.maxQty) : undefined,
              qty: Math.min(
                typeof it.maxQty === "number" && it.maxQty > 0 ? it.maxQty : 10000,
                Math.max(typeof it.minQty === "number" && it.minQty > 0 ? it.minQty : 1, Math.floor(it.qty))
              ),
              image:
                typeof it.image === "string" &&
                (/^\/images\//.test(it.image) || /^https:\/\//i.test(it.image))
                  ? it.image
                  : "/images/image.png",
            }));
          dispatch(hydrateCart(safeCart));
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      dispatch(markStoreHydrated());
    }

    (async () => {
      try {
        const [boot, profile] = await Promise.all([
          fetchStorefrontBootstrap(),
          fetchCurrentUserProfile(),
        ]);
        if (!active) return;

        if (boot) {
          // Admin memakai data order lengkap dari dashboard; jangan isi state
          // dengan daftar order publik yang namanya disamarkan.
          dispatch(
            hydrateCatalog(
              profile?.role === "Admin" ? { ...boot, orders: undefined } : boot
            )
          );
        }
        dispatch(hydrateAuth(profile));
      } catch {
        // Keep static fallback catalog if offline
        if (active) {
          dispatch(hydrateAuth(null));
        }
      }
    })();

    const supabase = getSupabaseBrowserClient();
    const sub = supabase?.auth.onAuthStateChange(async (event) => {
      if (!active) return;
      if (event === "SIGNED_OUT") {
        dispatch(hydrateAuth(null));
        dispatch(hydrateCatalog({ orders: [], coupons: [], workers: [] }));
        fetchStorefrontBootstrap()
          .then((boot) => {
            if (active && boot) dispatch(hydrateCatalog(boot));
          })
          .catch(() => {});
        return;
      }
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        const profile = await fetchCurrentUserProfile();
        if (!active) return;
        dispatch(hydrateAuth(profile));
      }
    });

    return () => {
      active = false;
      sub?.data.subscription.unsubscribe();
    };
  }, [dispatch]);

  // 2. Load full Admin dataset & otomatis sinkronkan layanan baru dari katalog ke Supabase
  useEffect(() => {
    if (authRole !== "Admin") return;
    let active = true;
    (async () => {
      try {
        const adminBoot = await fetchAdminBootstrap();
        if (!active || !adminBoot) return;
        dispatch(hydrateCatalog(adminBoot));

        const existingMap = new Map(
          (adminBoot.products || []).map((p) => [p.id, p])
        );
        // Hanya tambahkan layanan bawaan yang BARU di kode: tidak menimpa editan admin
        // dan tidak memunculkan lagi layanan yang sudah dihapus admin.
        const SYNC_KEY = "saynote_catalog_synced_ids";
        let stored: number[] | null = null;
        try {
          const raw = localStorage.getItem(SYNC_KEY);
          stored = raw ? (JSON.parse(raw) as number[]) : null;
        } catch {
          stored = null;
        }
        const known = new Set<number>(
          stored ?? (existingMap.size > 0 ? defaultManagedProducts.map((dp) => dp.id) : [])
        );
        const itemsToSync = defaultManagedProducts.filter(
          (dp) => !existingMap.has(dp.id) && !known.has(dp.id)
        );
        defaultManagedProducts.forEach((dp) => known.add(dp.id));
        try {
          localStorage.setItem(SYNC_KEY, JSON.stringify(Array.from(known)));
        } catch {
          // ignore storage errors
        }
        if (itemsToSync.length > 0) {
          await syncMissingCatalogServicesDb(itemsToSync);
          const refreshed = await fetchAdminBootstrap();
          if (active && refreshed) {
            dispatch(hydrateCatalog(refreshed));
          }
        }
      } catch {
        // ignore admin bootstrap sync errors
      }
    })();
    return () => {
      active = false;
    };
  }, [authRole, dispatch]);

  // 3. Persist only shopping cart in browser localStorage
  useEffect(() => {
    if (!hydrated) return;
    if (skipFirstCartSave.current) {
      skipFirstCartSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      try {
        localStorage.setItem("saynote_cart_v1", JSON.stringify(cartItems));
      } catch {
        // ignore quota
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [cartItems, hydrated]);

  return null;
}

function mapStorefrontSeed(seed: StorefrontSeed) {
  return {
    config: seed.settings ? mapSettingsRow(seed.settings) : undefined,
    products: seed.services.map(mapServiceRow),
    banners: seed.banners.map(mapBannerRow),
  };
}

export function ReduxProvider({
  children,
  storefrontSeed,
}: {
  children: React.ReactNode;
  storefrontSeed?: StorefrontSeed | null;
}) {
  const storeRef = React.useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
    // Isi katalog dari data server sebelum render pertama, supaya HTML awal
    // (dan Google) sama dengan isi database, bukan katalog bawaan di kode.
    if (storefrontSeed) {
      storeRef.current.dispatch(hydrateCatalog(mapStorefrontSeed(storefrontSeed)));
    }
  }

  return (
    <Provider store={storeRef.current}>
      {children}
      <SupabaseSync />
    </Provider>
  );
}
