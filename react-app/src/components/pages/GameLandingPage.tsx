"use client";

import React, { useMemo, useState, useDeferredValue } from "react";
import Link from "next/link";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Product from "@/components/Blocks/ListProduct/Product";
import ScrollX from "@/components/Elements/ScrollX";
import AppImage from "@/components/Elements/AppImage";
import GameBitmapBackground from "@/components/Elements/GameBitmapBackground";
import FloatingCartBar from "@/components/Elements/FloatingCartBar";
import FloatingWhatsApp from "@/components/Elements/FloatingWhatsApp";
import ToastContainer from "@/components/Elements/ToastContainer";
import { gameCategoriesMap } from "@/data/products";
import {
  GAME_LANDING_BY_SLUG,
  GAME_LANDING_LIST,
  type GameSlug,
} from "@/data/seo";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  setSearchQuery,
  defaultGameAvailability,
  defaultManagedProducts,
  defaultStoreConfig,
} from "@/store/ReduxProvider";
import {
  ArrowLeft,
  ArrowRight,
  ArrowsDownUp,
  Check,
  MagnifyingGlass as Search,
  Plus,
  WarningCircle,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react/dist/ssr";

type SortMode = "default" | "price_asc" | "price_desc" | "name_asc";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

interface GameLandingPageProps {
  slug: GameSlug;
}

const GameLandingPage: React.FC<GameLandingPageProps> = ({ slug }) => {
  const config = GAME_LANDING_BY_SLUG[slug];
  const dispatch = useAppDispatch();
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const reduxConfig = useAppSelector((s) => s.catalog.config);
  const globalSearch = useAppSelector((s) => s.filter.searchQuery);
  const hydrated = useHydrated();

  const [selectedCategory, setSelectedCategory] = useState("Semua Layanan");
  const [sortBy, setSortBy] = useState<SortMode>("default");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const products = hydrated ? reduxProducts : defaultManagedProducts;
  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;
  const storeConfig = hydrated ? reduxConfig : defaultStoreConfig;
  const deferredSearch = useDeferredValue(globalSearch);

  const gameMode = gameAvailability[config.game] || "active";
  const isGameUnavailable = gameMode === "unavailable";

  const gameProducts = useMemo(() => {
    return products.filter(
      (p) =>
        p.game === config.game &&
        p.active !== false &&
        p.availabilityMode !== "hidden"
    );
  }, [products, config.game]);

  const preferredOrder = useMemo(
    () =>
      (gameCategoriesMap[config.game] || []).filter(
        (c) => c !== "Semua Layanan" && c !== "Semua Item"
      ),
    [config.game]
  );

  const availableCategories = useMemo(() => {
    const present = Array.from(new Set(gameProducts.map((p) => p.category)));
    const ordered = [
      ...preferredOrder.filter((c) => present.includes(c)),
      ...present.filter((c) => !preferredOrder.includes(c)),
    ];
    return ["Semua Layanan", ...ordered];
  }, [gameProducts, preferredOrder]);

  const minPrice = useMemo(() => {
    const prices = gameProducts
      .map((p) => {
        if (
          (p.pricingMode === "variants" || p.pricingMode === "per_unit") &&
          p.variants &&
          p.variants.length > 0
        ) {
          const vp = p.variants.map((v) => v.price).filter((x) => x > 0);
          return vp.length > 0 ? Math.min(...vp) : p.price;
        }
        return p.price;
      })
      .filter((x) => x > 0);
    return prices.length > 0 ? Math.min(...prices) : 0;
  }, [gameProducts]);

  const { groupedByCategory, orderedCategories, totalFiltered } = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const map = new Map<string, typeof gameProducts>();
    let count = 0;

    for (const p of gameProducts) {
      if (
        selectedCategory !== "Semua Layanan" &&
        p.category !== selectedCategory
      ) {
        continue;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !(p.variants || []).some((v) => v.label.toLowerCase().includes(q))
      ) {
        continue;
      }
      count++;
      const bucket = map.get(p.category);
      if (bucket) {
        bucket.push(p);
      } else {
        map.set(p.category, [p]);
      }
    }

    for (const bucket of map.values()) {
      bucket.sort((a, b) => {
        const availDiff =
          Number(a.availabilityMode === "unavailable") -
          Number(b.availabilityMode === "unavailable");
        if (availDiff !== 0) return availDiff;
        if (sortBy === "price_asc") return a.price - b.price;
        if (sortBy === "price_desc") return b.price - a.price;
        if (sortBy === "name_asc") return a.name.localeCompare(b.name);
        return 0;
      });
    }

    const present = Array.from(map.keys());
    const ordered = [
      ...preferredOrder.filter((c) => map.has(c)),
      ...present.filter((c) => !preferredOrder.includes(c)),
    ];

    return {
      groupedByCategory: map,
      orderedCategories: ordered,
      totalFiltered: count,
    };
  }, [gameProducts, selectedCategory, deferredSearch, preferredOrder, sortBy]);

  const cleanWa =
    (storeConfig.waNumber || "628986025862").replace(/\D/g, "") ||
    "628986025862";
  const waAskUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Halo Admin SAYNOTE JOKI, saya ingin tanya jadwal/layanan joki ${config.displayName}.`
  )}`;

  return (
    <div className="min-h-screen bg-page text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      {/* Header Ringkas dengan Siluet Bitmap Karakter — selaras dengan Beranda & Kategori */}
      <div className="relative overflow-hidden">
        <GameBitmapBackground game={config.game} />
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-5 space-y-5 text-left">
          {/* Baris Atas: Breadcrumb + Judul Ringkas + Switcher Game */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </Link>

              <div className="flex items-center gap-3 min-w-0">
                <AppImage
                  src={config.icon}
                  alt={`Ikon ${config.displayName}`}
                  width={44}
                  height={44}
                  priority
                  sizes="44px"
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover border-2 border-line-strong flex-shrink-0 ${
                    isGameUnavailable ? "grayscale opacity-75" : ""
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-poppins-semi text-fg tracking-tight leading-snug">
                      {config.h1}
                    </h1>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-card border border-zinc-800 text-xs text-zinc-300 font-poppins-medium tabular-nums">
                      {gameProducts.length} layanan
                    </span>
                    {minPrice > 0 && (
                      <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-brand/10 border border-brand/30 text-xs font-price text-brand-light">
                        Mulai {formatIDR(minPrice)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-0.5 truncate">
                    {config.tagline} · 100% manual tanpa cheat · QRIS Rp 0 admin
                  </p>
                </div>
              </div>
            </div>

            {/* Strip Switcher Antar Game (rapi & konsisten dengan strip Kategori) */}
            <div className="min-w-0">
              <ScrollX
                wheelToHorizontal
                classname="flex items-center gap-2 pt-0.5 pb-1"
              >
                {GAME_LANDING_LIST.map((g) => {
                  const isCurrent = g.slug === slug;
                  const gUnavailable =
                    (gameAvailability[g.game] || "active") === "unavailable";
                  return (
                    <Link
                      key={g.slug}
                      href={`/joki/${g.slug}`}
                      className={`flex-shrink-0 select-none h-9 px-3 rounded-lg text-xs sm:text-[13px] border font-poppins-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                        isCurrent
                          ? "ui-chip-active"
                          : "bg-card/90 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-fg"
                      }`}
                    >
                      <AppImage
                        src={g.icon}
                        alt={g.displayName}
                        width={18}
                        height={18}
                        sizes="18px"
                        className={`w-4 h-4 rounded object-cover flex-shrink-0 ${
                          gUnavailable && !isCurrent ? "grayscale opacity-70" : ""
                        }`}
                      />
                      <span>{g.shortName}</span>
                    </Link>
                  );
                })}
              </ScrollX>
            </div>
          </div>

          {/* Notifikasi Tipis 1 Baris jika Game Sedang Tutup Sementara (mis. HSR) */}
          {isGameUnavailable && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2 text-amber-300 min-w-0">
                <WarningCircle
                  className="w-4 h-4 flex-shrink-0"
                  weight="fill"
                />
                <span className="leading-snug">
                  <strong className="font-poppins-semi">
                    Slot {config.displayName} sedang tutup sementara.
                  </strong>{" "}
                  <span className="text-zinc-300">
                    Daftar harga tetap bisa dicek, atau chat Admin untuk info buka slot.
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={waAskUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-card border border-zinc-700 hover:border-brand/60 text-zinc-100 font-poppins-medium transition-colors"
                >
                  <WhatsappLogo className="w-3.5 h-3.5 text-emerald-400" weight="fill" />
                  <span>Tanya WA</span>
                </a>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 px-3 h-8 rounded-lg bg-brand text-ink font-poppins-semi hover:bg-brand-light transition-colors"
                >
                  <span>Katalog Aktif</span>
                </Link>
              </div>
            </div>
          )}

          {/* Strip Kategori + Pencarian & Sortir (identik dengan CategoryPage) */}
          <div className="space-y-3">
            {availableCategories.length > 2 && (
              <div className="min-w-0">
                <ScrollX
                  wheelToHorizontal
                  classname="flex items-center gap-2 pt-0.5 pb-1"
                >
                  {availableCategories.map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`flex-shrink-0 select-none h-9 px-3.5 rounded-lg text-xs sm:text-sm border font-poppins-medium inline-flex items-center whitespace-nowrap transition-colors ${
                          isActive
                            ? "ui-chip-active"
                            : "bg-card/90 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-fg"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </ScrollX>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                  placeholder={`Cari layanan ${config.shortName}...`}
                  className="w-full h-10 pl-10 pr-8 text-sm rounded-md bg-card border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => dispatch(setSearchQuery(""))}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-fg"
                    aria-label="Hapus pencarian"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="relative flex sm:inline-flex items-center">
                <ArrowsDownUp className="w-4 h-4 text-zinc-500 absolute left-3 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  aria-label="Urutkan produk"
                  className="w-full sm:w-auto h-10 pl-9 pr-3.5 rounded-md bg-card border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
                >
                  <option value="default">Urutkan: Default</option>
                  <option value="price_asc">Harga Termurah</option>
                  <option value="price_desc">Harga Termahal</option>
                  <option value="name_asc">Nama A–Z</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Katalog Produk Langsung Tampil di Bagian Utama */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-12 space-y-8 sm:space-y-10 text-left">
        {totalFiltered === 0 ? (
          <div className="bg-card border border-zinc-800 rounded-md p-10 text-center space-y-3">
            <p className="text-xs sm:text-sm text-zinc-400">
              Tidak ada layanan {config.displayName} yang cocok dengan filter
              atau pencarian Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Semua Layanan");
                dispatch(setSearchQuery(""));
              }}
              className="ui-btn-secondary h-9 px-4 text-xs mx-auto"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-10">
            {orderedCategories.map((categoryName) => {
              const items = groupedByCategory.get(categoryName) || [];
              return (
                <section key={categoryName} className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
                      <span
                        className="w-1 h-5 rounded-full bg-brand"
                        aria-hidden="true"
                      />
                      <span>{categoryName}</span>
                      <span className="text-xs font-price text-zinc-500 font-normal">
                        ({items.length})
                      </span>
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                    {items.map((product) => (
                      <Product
                        key={product.id}
                        id={product.id}
                        game={product.game}
                        category={product.category}
                        image={product.image}
                        price={product.price}
                        pricingMode={product.pricingMode}
                        allowMultiSelect={product.allowMultiSelect}
                        unitLabel={product.unitLabel}
                        minQty={product.minQty}
                        variants={product.variants}
                        hasEstimatedTime={
                          typeof product.hasEstimatedTime === "boolean"
                            ? product.hasEstimatedTime
                            : true
                        }
                        estimatedTime={product.estimatedTime}
                        hasSlot={
                          typeof product.hasSlot === "boolean"
                            ? product.hasSlot
                            : product.category === "Rawat Akun" ||
                              product.estimatedTime
                                .toLowerCase()
                                .includes("30 hari")
                        }
                        stock={
                          typeof product.stock === "number"
                            ? product.stock
                            : undefined
                        }
                        hasDetail={product.hasDetail}
                        detailInfo={product.detailInfo}
                        isUnavailable={
                          isGameUnavailable ||
                          product.availabilityMode === "unavailable"
                        }
                        fullWidth
                      >
                        {product.name}
                      </Product>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Informasi Layanan & FAQ Khusus Game di Bawah Katalog — 100% selaras gaya FaqSection */}
        <section className="pt-8 sm:pt-10 border-t-2 border-dashed border-line">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Kiri (5/12): Ringkasan Layanan */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
                <span
                  className="w-1 h-5 rounded-full bg-brand"
                  aria-hidden="true"
                />
                <span>Tentang joki {config.shortName}</span>
              </h2>

              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {config.intro}
              </p>

              <ul className="space-y-2 pt-1">
                {config.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-[13px] text-zinc-300 leading-snug"
                  >
                    <Check
                      className="w-4 h-4 text-brand flex-shrink-0 mt-0.5"
                      weight="bold"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <a
                href={waAskUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-secondary mt-2 w-full h-11 justify-between gap-2 group"
              >
                <span className="flex items-center gap-2">
                  <WhatsappLogo className="w-4 h-4 text-emerald-400" weight="fill" />
                  Konsultasi paket {config.shortName} via WA
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>

            {/* Kanan (7/12): Pertanyaan Umum (identik dengan FaqSection di Beranda) */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
                <span
                  className="w-1 h-5 rounded-full bg-brand"
                  aria-hidden="true"
                />
                <span>Pertanyaan umum</span>
              </h2>

              <div className="flex flex-col gap-2.5">
                {config.faqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  const panelId = `game-faq-panel-${idx}`;
                  const buttonId = `game-faq-btn-${idx}`;
                  return (
                    <div
                      key={item.q}
                      className={`rounded-2xl border-2 transition-[border-color,box-shadow,background-color] duration-150 ${
                        isOpen
                          ? "bg-card border-brand/70 shadow-[0_4px_0_0_#1b7f9b]"
                          : "bg-card border-line hover:border-line-strong shadow-[0_3px_0_0_var(--shadow-hard)]"
                      }`}
                    >
                      <h3>
                        <button
                          id={buttonId}
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-4 text-left"
                        >
                          <span
                            className={`text-sm sm:text-[15px] font-poppins-semi leading-snug transition-colors ${
                              isOpen ? "text-fg" : "text-zinc-200"
                            }`}
                          >
                            {item.q}
                          </span>
                          <span
                            className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-[transform,background-color,border-color,color] duration-200 ${
                              isOpen
                                ? "bg-brand border-ink text-ink rotate-45"
                                : "bg-raised border-line-strong text-zinc-400"
                            }`}
                            aria-hidden="true"
                          >
                            <Plus className="w-4 h-4" weight="bold" />
                          </span>
                        </button>
                      </h3>
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-4 sm:px-5 pb-4 pr-14 text-[13px] sm:text-sm text-zinc-400 leading-relaxed">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingCartBar />
      <FloatingWhatsApp />
      <ToastContainer />
    </div>
  );
};

export default GameLandingPage;
