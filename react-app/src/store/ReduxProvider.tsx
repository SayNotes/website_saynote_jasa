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
  registeredUsers: Array<{ username: string; email: string; password: string }>;
}

interface CatalogSliceState {
  products: ManagedProduct[];
  config: StoreConfigState;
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
    image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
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
    selectedGame: "Semua",
    selectedCategory: "Semua Item",
    searchQuery: "",
  } as FilterSliceState,
  reducers: {
    setSelectedGame: (state, action: PayloadAction<string>) => {
      state.selectedGame =
        state.selectedGame === action.payload ? "Semua" : action.payload;
      state.selectedCategory = "Semua Item";
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    resetFilters: (state) => {
      state.selectedGame = "Semua";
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
  } as CatalogSliceState,
  reducers: {
    hydrateCatalog: (
      state,
      action: PayloadAction<{
        products?: ManagedProduct[];
        config?: StoreConfigState;
      }>
    ) => {
      if (action.payload.products) state.products = action.payload.products;
      if (action.payload.config) state.config = action.payload.config;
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
    updateStoreConfig: (state, action: PayloadAction<StoreConfigState>) => {
      state.config = action.payload;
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
        registeredUsers: Array<{
          username: string;
          email: string;
          password: string;
        }>;
      }>
    ) => {
      state.user = action.payload.user;
      state.registeredUsers = action.payload.registeredUsers;
    },
    loginUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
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
    logoutUser: (state) => {
      state.user = null;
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
  updateStoreConfig,
} = catalogSlice.actions;

export const { hydrateAuth, loginUser, registerUser, logoutUser } =
  authSlice.actions;

const store = configureStore({
  reducer: {
    cart: cartSlice.reducer,
    filter: filterSlice.reducer,
    catalog: catalogSlice.reducer,
    auth: authSlice.reducer,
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
  const [hydrated, setHydrated] = React.useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("saynote_cart");
      if (savedCart) {
        dispatch(hydrateCart(JSON.parse(savedCart)));
      }
      const savedProducts = localStorage.getItem("saynote_products");
      const savedConfig = localStorage.getItem("saynote_config");
      if (savedProducts || savedConfig) {
        dispatch(
          hydrateCatalog({
            products: savedProducts ? JSON.parse(savedProducts) : undefined,
            config: savedConfig ? JSON.parse(savedConfig) : undefined,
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
    } catch {
      // ignore quota errors
    }
  }, [products, storeConfig, hydrated]);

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
