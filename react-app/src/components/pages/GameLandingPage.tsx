"use client";

import React, { useMemo, useState, useDeferredValue } from "react";
import Link from "next/link";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Product from "@/components/Blocks/ListProduct/Product";
import AppImage from "@/components/Elements/AppImage";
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
  CheckCircle,
  MagnifyingGlass,
  Plus,
  WarningCircle,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react/dist/ssr";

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
      bucket.sort(
        (a, b) =>
          Number(a.availabilityMode === "unavailable") -
          Number(b.availabilityMode === "unavailable")
      );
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
  }, [gameProducts, selectedCategory, deferredSearch, preferredOrder]);

  const cleanWa =
    (storeConfig.waNumber || "628986025862").replace(/\D/g, "") ||
    "628986025862";
  const waAskUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Halo Admin SAYNOTE JOKI, saya ingin tanya jadwal/layanan joki ${config.displayName}.`
  )}`;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-page text-zinc-100">
      <Header linked="/cart" iconName="cart" />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-14 space-y-8 sm:space-y-10 text-left">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-fg font-poppins-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-200 font-poppins-medium truncate">
            Jasa Joki {config.displayName}
          </span>
        </nav>

        {/* Hero Pengantar Game */}
        <section className="sticker-panel relative overflow-hidden p-5 sm:p-7">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border-2 border-line-strong bg-sunken flex-shrink-0">
                  <AppImage
                    src={config.icon}
                    alt={`Ikon ${config.displayName}`}
                    width={56}
                    height={56}
                    priority
                    sizes="56px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-brand-light font-poppins-semi">
                    {config.tagline}
                  </p>
                  <h1 className="text-xl sm:text-3xl font-poppins-semi text-fg tracking-tight leading-tight mt-0.5">
                    {config.h1}
                  </h1>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-2xl">
                {config.intro}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                {config.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-zinc-300 leading-snug"
                  >
                    <CheckCircle
                      className="w-4 h-4 text-brand flex-shrink-0 mt-0.5"
                      weight="fill"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="rounded-xl bg-sunken border-2 border-line p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Status Layanan</span>
                  <span
                    className={`font-poppins-semi ${
                      isGameUnavailable ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {isGameUnavailable ? "Tutup Sementara" : "Buka · 100% Manual"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Jumlah Paket</span>
                  <span className="font-price text-zinc-100">
                    {gameProducts.length} layanan
                  </span>
                </div>
                {minPrice > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Harga Mulai</span>
                    <span className="font-price text-brand">
                      {formatIDR(minPrice)}
                    </span>
                  </div>
                )}
                <div className="pt-1.5 border-t border-line flex flex-wrap gap-1.5">
                  {["QRIS Rp 0 admin", "Tanpa isi password", "Lacak real-time"].map(
                    (badge) => (
                      <span
                        key={badge}
                        className="sticker-chip normal-case tracking-normal text-[10px]"
                      >
                        {badge}
                      </span>
                    )
                  )}
                </div>
              </div>

              <a
                href={waAskUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-secondary h-10 w-full gap-2 text-xs sm:text-sm"
              >
                <WhatsappLogo className="w-4 h-4 text-emerald-400" weight="fill" />
                <span>Konsultasi Paket via WA</span>
              </a>
            </div>
          </div>

          {/* Switcher antar halaman game */}
          <div className="mt-5 pt-4 border-t-2 border-dashed border-line flex items-center gap-2 flex-wrap">
            <span className="text-[11px] uppercase tracking-[0.14em] text-zinc-500 font-poppins-semi mr-1">
              Game lain:
            </span>
            {GAME_LANDING_LIST.map((g) => {
              const isCurrent = g.slug === slug;
              return (
                <Link
                  key={g.slug}
                  href={`/joki/${g.slug}`}
                  className={`px-3 py-1 rounded-lg border-2 text-xs transition-colors ${
                    isCurrent
                      ? "ui-chip-active"
                      : "bg-raised border-line text-zinc-300 hover:border-brand/60 hover:text-fg font-poppins-medium"
                  }`}
                >
                  {g.displayName}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Peringatan jika game sedang tutup sementara (mis. HSR) */}
        {isGameUnavailable && (
          <div className="rounded-2xl bg-amber-500/10 border-2 border-amber-500/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <WarningCircle
                className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5"
                weight="fill"
              />
              <div className="space-y-1">
                <p className="text-sm font-poppins-semi text-amber-300">
                  Slot Layanan {config.displayName} Sedang Tutup Sementara
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Daftar paket di bawah tetap bisa Anda cek sebagai referensi
                  harga. Hubungi Admin WA untuk jadwal pembukaan slot atau lihat
                  layanan game lain yang sedang buka.
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="ui-btn-primary h-10 px-4 text-xs sm:text-sm flex-shrink-0 self-start sm:self-auto"
            >
              Lihat Katalog Aktif
            </Link>
          </div>
        )}

        {/* Filter Kategori & Pencarian Cepat */}
        <section className="space-y-3" aria-label={`Filter layanan ${config.displayName}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {availableCategories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl border-2 text-xs whitespace-nowrap transition-colors ${
                      active
                        ? "ui-chip-active"
                        : "bg-card border-line text-zinc-300 hover:border-line-strong hover:text-fg font-poppins-medium"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64 flex-shrink-0">
              <MagnifyingGlass className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                placeholder={`Cari paket ${config.shortName}...`}
                className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm rounded-xl bg-sunken border-2 border-line text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-brand transition-colors"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => dispatch(setSearchQuery(""))}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Grid Katalog Produk Per Kategori */}
        {totalFiltered === 0 ? (
          <div className="sticker-panel p-8 text-center space-y-3">
            <p className="text-sm text-zinc-400">
              Tidak ada layanan {config.displayName} yang cocok dengan filter
              atau kata kunci pencarian.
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
                      <span>
                        {categoryName} {config.shortName}
                      </span>
                      <span className="text-xs font-price text-zinc-500 font-normal">
                        ({items.length})
                      </span>
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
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

        {/* FAQ Khusus Game (Dirender SSR agar Google membaca semua kata kunci spesifik game) */}
        <section className="pt-4 space-y-4">
          <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
            <span className="w-1 h-5 rounded-full bg-brand" aria-hidden="true" />
            <span>Pertanyaan Umum Joki {config.displayName}</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {config.faqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border-2 transition-[border-color,box-shadow] duration-150 ${
                    isOpen
                      ? "bg-card border-brand/70 shadow-[0_4px_0_0_#1b7f9b]"
                      : "bg-card border-line hover:border-line-strong shadow-[0_3px_0_0_var(--shadow-hard)]"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                    >
                      <span className="text-sm font-poppins-semi text-fg leading-snug">
                        {item.q}
                      </span>
                      <span
                        className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? "bg-brand border-ink text-ink rotate-45"
                            : "bg-raised border-line-strong text-zinc-400"
                        }`}
                        aria-hidden="true"
                      >
                        <Plus className="w-3.5 h-3.5" weight="bold" />
                      </span>
                    </button>
                  </h3>
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-4 pb-4 text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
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
