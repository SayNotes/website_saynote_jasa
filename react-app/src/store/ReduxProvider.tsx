"use client";

import React, { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { storeProducts, StoreProduct } from "@/data/products";

export interface CartItemState {
  id: number;
  name: string;
  game: string;
  price: number;
  qty: number;
  image: string;
}

export interface AuthUser {
  username: string;
  email: string;
  role: "Admin" | "User";
  savedUid?: string;
  savedServer?: string;
  favoriteGame?: string;
}

export interface ManagedProduct extends StoreProduct {
  stock: number;
}

export interface StoreConfigState {
  storeName: string;
  waNumber: string;
  promoDiscount: number;
  announcement: string;
  maintenanceMode: boolean;
}

export interface BannerSlide {
  id: number;
  productId: number;
  name: string;
  subtitle: string;
  game: "Honkai Star Rail" | "Genshin Impact" | "Arknights: Endfield";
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
  status: "Completed" | "Pending" | "Cancelled";
  date: string;
  userEmail?: string;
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
  testimonials: TestimonialItem[];
}

interface UiSliceState {
  toasts: ToastItem[];
}

const defaultManagedProducts: ManagedProduct[] = storeProducts.map((p) => ({
  ...p,
  stock: p.popular ? 500 : 250,
}));

const defaultStoreConfig: StoreConfigState = {
  storeName: "SAYNOTE TOP-UP STORE",
  waNumber: "628986025862",
  promoDiscount: 15000,
  announcement: "Top-Up Arknights: Endfield, HSR & Genshin Impact Buka 24 Jam!",
  maintenanceMode: false,
};

export const defaultBanners: BannerSlide[] = [
  {
    id: 1,
    productId: 103,
    name: "Teyvat Archon Bundle",
    subtitle: "3280 + 600 Genesis Crystal & Blessing of the Welkin Moon",
    game: "Genshin Impact",
    price: 795000,
    productImage: "/images/54795ec619ebda94c86d00184861c96f.webp",
    bannerImage: "/images/banner-genshin.jpg",
    tag: "Bundle Genshin Impact",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(129, 140, 248, 0.25) 0%, transparent 78%)",
  },
  {
    id: 2,
    productId: 101,
    name: "Astral Express Special Pack",
    subtitle: "6480 + 1600 Oneiric Shard & Express Supply Pass",
    game: "Honkai Star Rail",
    price: 1520000,
    productImage: "/images/e52da5a31de788599378924f0e639557.webp",
    bannerImage: "/images/banner-hsr.jpg",
    tag: "Sultan Pack HSR",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(192, 132, 252, 0.25) 0%, transparent 78%)",
  },
  {
    id: 3,
    productId: 102,
    name: "Talos-II Founder Bundle",
    subtitle: "3280 Originium Prime & Talos-II Pioneer Pass",
    game: "Arknights: Endfield",
    price: 799000,
    productImage: "/images/endfield-icon.jpg",
    bannerImage: "/images/banner-endfield.jpg",
    tag: "Launch Pack Endfield",
    accentGlow:
      "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(249, 115, 22, 0.22) 0%, transparent 78%)",
  },
];

export const defaultCoupons: CouponData[] = [
  {
    code: "WELCOME10",
    title: "Diskon Pengguna Baru",
    description: "Potongan langsung Rp 10.000 tanpa min. belanja",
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
    code: "HSRHEMAT",
    title: "Promo Astral Express",
    description: "Potongan Rp 25.000 (Min. belanja Rp 150.000)",
    type: "fixed",
    value: 25000,
    minSubtotal: 150000,
    badge: "Rp 25Rb",
    quota: 50,
    usedCount: 12,
    expiresAt: "2027-12-31",
    active: true,
  },
  {
    code: "ENDFIELD15",
    title: "Launch Talos-II 15%",
    description: "Diskon 15% maks. Rp 50.000 (Min. Rp 200.000)",
    type: "percent",
    value: 15,
    maxDiscount: 50000,
    minSubtotal: 200000,
    badge: "15% OFF",
    quota: 75,
    usedCount: 9,
    expiresAt: "2027-12-31",
    active: true,
  },
  {
    code: "SULTAN50",
    title: "Cashback Top-Up Sultan",
    description: "Potongan Rp 50.000 (Min. belanja Rp 500.000)",
    type: "fixed",
    value: 50000,
    minSubtotal: 500000,
    badge: "Rp 50Rb",
    quota: 30,
    usedCount: 5,
    expiresAt: "2027-12-31",
    active: true,
  },
];

export const defaultOrders: StoreOrder[] = [
  {
    id: "TRX-1091",
    customer: "Sultan Andara",
    uid: "801234912",
    server: "Asia",
    game: "Honkai Star Rail",
    item: "6480 + 1600 Oneiric Shard",
    subTotal: 1505000,
    discount: 15000,
    paymentMethod: "BCA Virtual Account",
    paymentFee: 4000,
    amount: 1494000,
    status: "Completed",
    date: "Hari ini, 14:20",
  },
  {
    id: "TRX-1090",
    customer: "Endministrator",
    uid: "550192831",
    server: "Global",
    game: "Arknights: Endfield",
    item: "Originium Prime Bundle XL",
    subTotal: 765000,
    discount: 15000,
    paymentMethod: "QRIS",
    paymentFee: 0,
    amount: 750000,
    status: "Pending",
    date: "Hari ini, 13:45",
  },
  {
    id: "TRX-1089",
    customer: "Traveler Lumine",
    uid: "819203844",
    server: "Asia",
    game: "Genshin Impact",
    item: "Blessing of the Welkin Moon",
    subTotal: 90000,
    discount: 15000,
    paymentMethod: "QRIS",
    paymentFee: 0,
    amount: 75000,
    status: "Completed",
    date: "Hari ini, 12:10",
  },
  {
    id: "TRX-1088",
    customer: "Perlica Talos",
    uid: "550998123",
    server: "Global",
    game: "Arknights: Endfield",
    item: "Talos-II Pioneer Pass",
    subTotal: 94000,
    discount: 15000,
    paymentMethod: "DANA",
    paymentFee: 1000,
    amount: 80000,
    status: "Completed",
    date: "Kemarin, 21:15",
  },
  {
    id: "TRX-1087",
    customer: "Kafka Hunter",
    uid: "805512390",
    server: "Asia",
    game: "Honkai Star Rail",
    item: "Express Supply Pass",
    subTotal: 90000,
    discount: 15000,
    paymentMethod: "QRIS",
    paymentFee: 0,
    amount: 75000,
    status: "Cancelled",
    date: "Kemarin, 19:00",
  },
  {
    id: "TRX-1086",
    customer: "Wriothesley",
    uid: "811442204",
    server: "Asia",
    game: "Genshin Impact",
    item: "1980 + 260 Genesis Crystal",
    subTotal: 465000,
    discount: 15000,
    paymentMethod: "GoPay",
    paymentFee: 1500,
    amount: 451500,
    status: "Completed",
    date: "Kemarin, 16:40",
  },
];

export const defaultTestimonials: TestimonialItem[] = [
  {
    id: 1,
    name: "Sultan A.",
    game: "Honkai Star Rail",
    item: "6480 + 1600 Oneiric Shard",
    rating: 5,
    comment: "Oneiric Shard langsung masuk dalam 30 detik, aman dan terpercaya!",
    picture: "/images/e52da5a31de788599378924f0e639557.webp",
    time: "2 menit lalu",
    status: "Approved",
  },
  {
    id: 2,
    name: "Endmin_01",
    game: "Arknights: Endfield",
    item: "Talos-II Pioneer Pass",
    rating: 5,
    comment: "Originium Prime aman & proses admin via WA super cepat.",
    picture: "/images/endfield-icon.jpg",
    time: "15 menit lalu",
    status: "Approved",
  },
  {
    id: 3,
    name: "Lumine_ID",
    game: "Genshin Impact",
    item: "Blessing of the Welkin Moon",
    rating: 5,
    comment: "Welkin Moon termurah dan terpercaya, langganan terus di sini.",
    picture: "/images/54795ec619ebda94c86d00184861c96f.webp",
    time: "1 jam lalu",
    status: "Approved",
  },
  {
    id: 4,
    name: "Perlica_T2",
    game: "Arknights: Endfield",
    item: "3280 Originium Prime Bundle",
    rating: 5,
    comment: "Top-up Endfield pertama kali di sini, langsung masuk tanpa kendala.",
    picture: "/images/image.png",
    time: "3 jam lalu",
    status: "Approved",
  },
];

const defaultCartItems: CartItemState[] = [
  {
    id: 1,
    name: "Express Supply Pass",
    game: "Honkai Star Rail",
    price: 75000,
    qty: 1,
    image: "/images/e52da5a31de788599378924f0e639557.webp",
  },
  {
    id: 8,
    name: "Talos-II Pioneer Pass",
    game: "Arknights: Endfield",
    price: 79000,
    qty: 1,
    image: "/images/endfield-icon.jpg",
  },
];

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: defaultCartItems } as CartSliceState,
  reducers: {
    hydrateCart: (state, action: PayloadAction<CartItemState[]>) => {
      state.items = action.payload;
    },
    addToCart: (
      state,
      action: PayloadAction<Omit<CartItemState, "qty">>
    ) => {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.items.push({ ...action.payload, qty: 1 });
      }
    },
    updateCartQty: (
      state,
      action: PayloadAction<{ id: number; qty: number }>
    ) => {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item && action.payload.qty >= 1) {
        item.qty = action.payload.qty;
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
    selectedGame: "Genshin Impact",
    selectedCategory: "Semua Item",
    searchQuery: "",
  } as FilterSliceState,
  reducers: {
    setSelectedGame: (state, action: PayloadAction<string>) => {
      state.selectedGame = action.payload;
      state.selectedCategory = "Semua Item";
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    resetFilters: (state) => {
      state.selectedGame = "Genshin Impact";
      state.selectedCategory = "Semua Item";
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
        testimonials?: TestimonialItem[];
      }>
    ) => {
      if (action.payload.products) state.products = action.payload.products;
      if (action.payload.config) state.config = action.payload.config;
      if (action.payload.banners && action.payload.banners.length > 0)
        state.banners = action.payload.banners;
      if (action.payload.coupons) state.coupons = action.payload.coupons;
      if (action.payload.orders) state.orders = action.payload.orders;
      if (action.payload.testimonials)
        state.testimonials = action.payload.testimonials;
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
      for (const entry of action.payload) {
        const prod = state.products.find((p) => p.id === entry.id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - entry.qty);
        }
      }
    },
    updateStoreConfig: (state, action: PayloadAction<StoreConfigState>) => {
      state.config = action.payload;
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
    // Orders
    createOrder: (state, action: PayloadAction<StoreOrder>) => {
      state.orders.unshift(action.payload);
    },
    updateOrderStatus: (
      state,
      action: PayloadAction<{
        id: string;
        status: "Completed" | "Pending" | "Cancelled";
      }>
    ) => {
      const target = state.orders.find((o) => o.id === action.payload.id);
      if (target) {
        target.status = action.payload.status;
      }
    },
    deleteOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter((o) => o.id !== action.payload);
    },
    // Testimoni & Moderasi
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
  initialState: { toasts: [] } as UiSliceState,
  reducers: {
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
  addBanner,
  updateBanner,
  deleteBanner,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  incrementCouponUsage,
  createOrder,
  updateOrderStatus,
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

export const { pushToast, dismissToast } = uiSlice.actions;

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
  const testimonials = useAppSelector((s) => s.catalog.testimonials);
  const [hydrated, setHydrated] = React.useState(false);

  useEffect(() => {
    const migrateEndfieldImg = (raw: string) =>
      raw.replaceAll(
        "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
        "/images/endfield-icon.jpg"
      );

    try {
      const savedCart = localStorage.getItem("saynote_cart");
      if (savedCart) {
        dispatch(hydrateCart(JSON.parse(migrateEndfieldImg(savedCart))));
      }
      const savedProducts = localStorage.getItem("saynote_products");
      const savedConfig = localStorage.getItem("saynote_config");
      const savedBanners = localStorage.getItem("saynote_banners");
      const savedCoupons = localStorage.getItem("saynote_coupons");
      const savedOrders = localStorage.getItem("saynote_orders");
      const savedTestimonials = localStorage.getItem("saynote_testimonials");
      if (
        savedProducts ||
        savedConfig ||
        savedBanners ||
        savedCoupons ||
        savedOrders ||
        savedTestimonials
      ) {
        const parsedProducts: ManagedProduct[] | undefined = savedProducts
          ? (
              JSON.parse(migrateEndfieldImg(savedProducts)) as ManagedProduct[]
            ).map((p) => {
              if (typeof p.hasDetail === "boolean") return p;
              const def = defaultManagedProducts.find((d) => d.id === p.id);
              return def
                ? {
                    ...p,
                    hasDetail: def.hasDetail,
                    detailInfo: def.detailInfo,
                  }
                : p;
            })
          : undefined;

        const parsedBanners: BannerSlide[] | undefined = savedBanners
          ? (
              JSON.parse(migrateEndfieldImg(savedBanners)) as BannerSlide[]
            ).map((b) => {
              if (b.bannerImage) return b;
              const def = defaultBanners.find((d) => d.id === b.id);
              return def ? { ...b, bannerImage: def.bannerImage } : b;
            })
          : undefined;

        dispatch(
          hydrateCatalog({
            products: parsedProducts,
            config: savedConfig ? JSON.parse(savedConfig) : undefined,
            banners: parsedBanners,
            coupons: savedCoupons ? JSON.parse(savedCoupons) : undefined,
            orders: savedOrders ? JSON.parse(savedOrders) : undefined,
            testimonials: savedTestimonials
              ? JSON.parse(migrateEndfieldImg(savedTestimonials))
              : undefined,
          })
        );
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
      setHydrated(true);
    }
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("saynote_cart", JSON.stringify(cartItems));
    } catch {
      // ignore quota errors
    }
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("saynote_products", JSON.stringify(products));
      localStorage.setItem("saynote_config", JSON.stringify(storeConfig));
      localStorage.setItem("saynote_banners", JSON.stringify(banners));
      localStorage.setItem("saynote_coupons", JSON.stringify(coupons));
      localStorage.setItem("saynote_orders", JSON.stringify(orders));
      localStorage.setItem("saynote_testimonials", JSON.stringify(testimonials));
    } catch {
      // ignore quota errors
    }
  }, [products, storeConfig, banners, coupons, orders, testimonials, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (authUser) {
        localStorage.setItem("saynote_user", JSON.stringify(authUser));
      } else {
        localStorage.removeItem("saynote_user");
      }
      localStorage.setItem(
        "saynote_registered_users",
        JSON.stringify(registeredUsers)
      );
    } catch {
      // ignore quota errors
    }
  }, [authUser, registeredUsers, hydrated]);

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
