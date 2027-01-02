"use client";

import React, { useMemo, useState, useDeferredValue } from "react";
import Link from "next/link";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Product from "@/components/Blocks/ListProduct/Product";
import AppImage from "@/components/Elements/AppImage";
import ButtonFit from "@/components/Elements/ButtonFit";
import ScrollX from "@/components/Elements/ScrollX";
import GameBitmapBackground from "@/components/Elements/GameBitmapBackground";
import FloatingCartBar from "@/components/Elements/FloatingCartBar";
import FloatingWhatsApp from "@/components/Elements/FloatingWhatsApp";
import ToastContainer from "@/components/Elements/ToastContainer";
import { gameCategoriesMap, type GameTitle } from "@/data/products";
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
  Check,
  GameController as Gamepad2,
  MagnifyingGlass,
  Plus,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react/dist/ssr";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const GAME_THEME: Record<
  GameTitle,
  {
    tag: string;
    activeClass: string;
    baseGradient: string;
    glowGradient: string;
  }
> = {
  "Wuthering Waves": {
    tag: "Action RPG",
    activeClass:
      "border-sky-400/55 text-white shadow-[0_6px_20px_rgba(56,189,248,0.22)]",
    baseGradient:
      "linear-gradient(115deg, #0b0e14 0%, #151e30 38%, #1f3564 60%, #2f559e 78%, #7aa7e8 91%, #e2ecfb 100%)",
    glowGradient:
      "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(226, 236, 251, 0.88) 0%, rgba(122, 167, 232, 0.50) 38%, transparent 72%), radial-gradient(ellipse 46% 90% at 74% 0%, rgba(56, 189, 248, 0.32) 0%, transparent 62%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(30, 58, 138, 0.36) 0%, transparent 65%)",
  },
  "Genshin Impact": {
    tag: "RPG",
    activeClass:
      "border-indigo-400/55 text-white shadow-[0_6px_20px_rgba(79,107,219,0.24)]",
    baseGradient:
      "linear-gradient(115deg, #0b0d17 0%, #131830 38%, #22306b 60%, #3b55b8 78%, #6488ea 91%, #dbeafe 100%)",
    glowGradient:
      "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(219, 234, 254, 0.85) 0%, rgba(99, 134, 240, 0.55) 38%, transparent 72%), radial-gradient(ellipse 46% 90% at 74% 0%, rgba(250, 204, 21, 0.28) 0%, transparent 62%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(67, 94, 196, 0.36) 0%, transparent 65%)",
  },
  "Honkai Star Rail": {
    tag: "Turn-Based",
    activeClass:
      "border-pink-400/55 text-white shadow-[0_6px_20px_rgba(236,72,153,0.24)]",
    baseGradient:
      "linear-gradient(115deg, #120c14 0%, #231326 38%, #5b1d4e 60%, #b82d7a 78%, #f472b6 91%, #fce7f3 100%)",
    glowGradient:
      "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(252, 231, 243, 0.85) 0%, rgba(244, 114, 182, 0.55) 38%, transparent 72%), radial-gradient(ellipse 50% 95% at 72% 4%, rgba(56, 189, 248, 0.48) 0%, transparent 66%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(219, 39, 119, 0.34) 0%, transparent 65%)",
  },
  "Arknights: Endfield": {
    tag: "3D Action",
    activeClass:
      "border-yellow-400/55 text-white shadow-[0_6px_20px_rgba(234,179,8,0.22)]",
    baseGradient:
      "linear-gradient(115deg, #11110d 0%, #222010 38%, #4d430d 60%, #9a840c 78%, #e2c914 91%, #fef08a 100%)",
    glowGradient:
      "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(254, 249, 195, 0.88) 0%, rgba(234, 208, 22, 0.55) 38%, transparent 72%), radial-gradient(ellipse 46% 90% at 72% 0%, rgba(202, 178, 12, 0.50) 0%, transparent 64%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(161, 138, 0, 0.32) 0%, transparent 65%)",
  },
};

const SectionTitle: React.FC<{
  children: React.ReactNode;
  aside?: React.ReactNode;
}> = ({ children, aside }) => (
  <div className="flex items-center justify-between gap-3 mb-4">
    <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
      <span className="w-1 h-5 rounded-full bg-brand" aria-hidden="true" />
      {children}
    </h2>
    {aside}
  </div>
);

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

  const serviceCounts = useMemo(() => {
    const counts: Partial<Record<GameTitle, number>> = {};
    products.forEach((p) => {
      if (p.active === false || p.availabilityMode === "hidden") return;
      counts[p.game] = (counts[p.game] || 0) + 1;
    });
    return counts;
  }, [products]);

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
    `Halo Admin SAYNOTE JOKI, saya ingin tanya layanan joki ${config.displayName}.`
  )}`;

  const switcherGames = useMemo(
    () =>
      [...GAME_LANDING_LIST]
        .filter((g) => (gameAvailability[g.game] || "active") !== "hidden")
        .sort(
          (a, b) =>
            Number((gameAvailability[a.game] || "active") === "unavailable") -
            Number((gameAvailability[b.game] || "active") === "unavailable")
        ),
    [gameAvailability]
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-page text-zinc-100">
      <Header linked="/cart" iconName="cart" />

      <main className="flex-1 text-left">
        {/* Hero Section: Selaras dengan Beranda (Bitmap Background + Pilih Game + Banner Widescreen) */}
        <div className="relative overflow-hidden">
          <GameBitmapBackground game={config.game} />
          <section className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[72px] sm:pt-[84px] pb-6 sm:pb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
              {/* Kiri (3/12): Kartu Pilih Game identik dengan ListOption di beranda */}
              <div className="lg:col-span-3 order-2 lg:order-1">
                <div className="bg-card/95 border border-zinc-800/90 rounded-xl p-3 flex flex-col gap-3 h-full justify-between">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="inline-flex items-center gap-1.5 text-sm font-poppins-semi text-zinc-100 tracking-tight">
                      <Gamepad2 className="w-4 h-4 text-zinc-400" />
                      <span>Pilih Game</span>
                    </span>
                    <Link
                      href="/"
                      className="px-2.5 py-0.5 rounded-md text-xs bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-fg hover:border-zinc-700 font-poppins-medium transition-colors"
                    >
                      Semua
                    </Link>
                  </div>

                  <ul className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 font-poppins-regular">
                    {switcherGames.map((g) => {
                      const mode = gameAvailability[g.game] || "active";
                      const isUnavail = mode === "unavailable";
                      const isActive = g.slug === slug;
                      const theme = GAME_THEME[g.game];
                      return (
                        <li key={g.slug} className="w-full">
                          <Link
                            href={`/joki/${g.slug}`}
                            aria-current={isActive ? "page" : undefined}
                            className={`relative overflow-hidden w-full h-full px-2 py-2 sm:px-3 sm:py-2 rounded-lg border flex items-center gap-2 sm:gap-2.5 transition-colors duration-200 text-left ${
                              isActive
                                ? theme.activeClass
                                : isUnavail
                                ? "bg-transparent border-zinc-800/50 opacity-60 hover:opacity-85 hover:border-zinc-700"
                                : "bg-zinc-950/50 border-zinc-800/60 hover:bg-zinc-900/60 hover:border-zinc-700"
                            }`}
                          >
                            {isActive && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="block absolute inset-0 pointer-events-none opacity-75"
                                  style={{ background: theme.baseGradient }}
                                />
                                <span
                                  aria-hidden="true"
                                  className="block absolute inset-0 pointer-events-none opacity-40"
                                  style={{ background: theme.glowGradient }}
                                />
                              </>
                            )}
                            <AppImage
                              src={g.icon}
                              alt={g.displayName}
                              width={32}
                              height={32}
                              sizes="32px"
                              className={`relative z-10 h-8 w-8 rounded-md object-cover flex-shrink-0 ${
                                isUnavail && !isActive
                                  ? "grayscale"
                                  : isActive
                                  ? "ring-1 ring-white/30"
                                  : ""
                              }`}
                            />
                            <div className="relative z-10 min-w-0 flex-1">
                              <span
                                className={`block text-[12px] sm:text-[13px] font-poppins-semi truncate leading-tight ${
                                  isActive
                                    ? "text-white"
                                    : isUnavail
                                    ? "text-zinc-400"
                                    : "text-zinc-200"
                                }`}
                              >
                                {g.game}
                              </span>
                              <span
                                className={`text-[11px] truncate leading-tight mt-0.5 ${
                                  isUnavail ? "block" : "hidden sm:block"
                                } ${isActive ? "text-white/75" : "text-zinc-400"}`}
                              >
                                {isUnavail
                                  ? "Sedang tutup"
                                  : hydrated && serviceCounts[g.game]
                                  ? `${serviceCounts[g.game]} layanan`
                                  : theme.tag}
                              </span>
                            </div>
                            {isActive && (
                              <span
                                className="relative z-10 h-1.5 w-1.5 rounded-full bg-white flex-shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Kanan (9/12): Banner Widescreen Game (Selaras dengan ListBanner di beranda) */}
              <div className="lg:col-span-9 order-1 lg:order-2">
                <div className="relative w-full h-full min-h-[215px] sm:min-h-[255px] lg:min-h-[272px] rounded-2xl overflow-hidden border-2 border-line bg-sunken shadow-[0_5px_0_0_var(--shadow-hard)] flex flex-col justify-between">
                  <AppImage
                    src={config.bannerImage}
                    alt={`Banner ${config.h1}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 900px"
                    quality={82}
                    className={`object-cover object-center ${
                      isGameUnavailable ? "grayscale-[45%] brightness-75" : ""
                    }`}
                  />
                  {/* Scrim gelap agar teks tetap kontras di mode terang maupun gelap */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#060a0d]/95 via-[#060a0d]/55 to-[#060a0d]/30"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#060a0d]/75 via-[#060a0d]/20 to-transparent"
                  />

                  {/* Baris Atas Banner: Breadcrumb + Status */}
                  <div className="relative z-10 flex items-center justify-between gap-2 p-4 sm:p-5">
                    <Link
                      href="/"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-[11px] sm:text-xs text-white/85 hover:text-white hover:bg-black/65 backdrop-blur-sm font-poppins-medium transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Beranda</span>
                    </Link>

                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] sm:text-xs font-poppins-semi backdrop-blur-sm ${
                        isGameUnavailable
                          ? "bg-amber-950/75 border-amber-400/40 text-amber-300"
                          : "bg-black/55 border-white/15 text-emerald-300"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isGameUnavailable ? "bg-amber-400" : "bg-emerald-400"
                        }`}
                        aria-hidden="true"
                      />
                      {isGameUnavailable ? "Slot Tutup Sementara" : "100% Manual · Buka"}
                    </span>
                  </div>

                  {/* Baris Bawah Banner: Ikon + H1 + Ringkasan Singkat + CTA */}
                  <div className="relative z-10 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border-2 border-white/25 bg-black/40 flex-shrink-0 shadow-lg">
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
                        <h1 className="text-lg sm:text-2xl lg:text-[26px] font-poppins-semi text-white tracking-tight leading-snug">
                          {config.h1}
                        </h1>
                        <p className="text-xs sm:text-[13px] text-white/75 mt-1 leading-snug">
                          {isGameUnavailable ? (
                            <>
                              Slot sedang tutup sementara · Daftar paket tetap bisa dicek sebagai referensi harga
                            </>
                          ) : (
                            <>
                              <span className="font-price text-white">{gameProducts.length}</span> layanan
                              {minPrice > 0 && (
                                <>
                                  {" · "}Mulai{" "}
                                  <span className="font-price text-[#7ddcf3]">
                                    {formatIDR(minPrice)}
                                  </span>
                                </>
                              )}
                              {" · "}QRIS Rp 0 admin
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isGameUnavailable ? (
                        <>
                          <Link
                            href="/"
                            className="ui-btn-primary h-9 sm:h-10 px-4 text-xs sm:text-sm"
                          >
                            Lihat Katalog Aktif
                          </Link>
                          <a
                            href={waAskUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-9 sm:h-10 px-3.5 rounded-xl border border-white/20 bg-black/55 hover:bg-black/75 text-white text-xs sm:text-sm font-poppins-medium inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors"
                          >
                            <WhatsappLogo className="w-4 h-4 text-emerald-400" weight="fill" />
                            <span>Tanya WA</span>
                          </a>
                        </>
                      ) : (
                        <a
                          href={waAskUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 sm:h-10 px-3.5 rounded-xl border border-white/20 bg-black/55 hover:bg-black/75 text-white text-xs sm:text-sm font-poppins-medium inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors"
                        >
                          <WhatsappLogo className="w-4 h-4 text-emerald-400" weight="fill" />
                          <span>Konsultasi WA</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Strip Kategori: Identik dengan ListCategory di Beranda */}
        <section
          id="katalog-layanan"
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8 scroll-mt-20"
        >
          <div className="flex flex-col gap-3 sm:gap-3.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 tracking-tight flex items-baseline gap-2.5">
                <span>Kategori</span>
                <span className="text-sm font-poppins-regular text-zinc-400">
                  {config.displayName}
                </span>
              </h2>

              {globalSearch.trim() && (
                <button
                  type="button"
                  onClick={() => dispatch(setSearchQuery(""))}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-zinc-800 text-xs text-zinc-300 hover:text-fg hover:border-zinc-700 transition-colors"
                >
                  <span>Cari: &ldquo;{globalSearch.trim()}&rdquo;</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <ScrollX
              wheelToHorizontal
              classname="gap-2 flex items-center w-full font-poppins-regular py-0.5"
            >
              {availableCategories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <ButtonFit
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    classname={`flex-shrink-0 select-none px-3.5 sm:px-4 h-9 sm:h-10 text-[13px] sm:text-sm whitespace-nowrap rounded-lg border font-poppins-medium transition-colors duration-150 flex items-center justify-center ${
                      isActive
                        ? "ui-chip-active"
                        : "bg-card border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-fg"
                    }`}
                  >
                    {cat}
                  </ButtonFit>
                );
              })}
            </ScrollX>
          </div>
        </section>

        {/* Grid Katalog Produk Per Kategori */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12 space-y-7 sm:space-y-10">
          {totalFiltered === 0 ? (
            <div className="bg-card border border-zinc-800 rounded-md p-8 text-center flex flex-col items-center gap-3">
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
                className="ui-btn-secondary h-9 px-4 text-xs"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            orderedCategories.map((categoryName) => {
              const items = groupedByCategory.get(categoryName) || [];
              return (
                <div key={categoryName} className="space-y-3 sm:space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
                      <span
                        className="w-1 h-5 rounded-full bg-brand"
                        aria-hidden="true"
                      />
                      <span>{categoryName}</span>
                      <span className="text-xs font-price text-zinc-500 font-normal">
                        {items.length}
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
                </div>
              );
            })
          )}
        </section>

        {/* Tentang Layanan & FAQ Khusus Game: Identik dengan FaqSection di Beranda */}
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 text-left">
            <div className="lg:col-span-5">
              <SectionTitle>Tentang joki {config.shortName}</SectionTitle>

              <div className="sticker-card p-4 sm:p-5 space-y-4">
                <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                  {config.intro}
                </p>
                <ul className="space-y-2 pt-3 border-t border-line">
                  {config.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-zinc-200 leading-snug"
                    >
                      <Check
                        className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5"
                        weight="bold"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/cek-order"
                className="ui-btn-secondary mt-4 w-full h-11 justify-between gap-2 group"
              >
                <span className="flex items-center gap-2">
                  <MagnifyingGlass className="w-4 h-4" />
                  Sudah order? Lacak pesananmu
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <SectionTitle>Pertanyaan umum</SectionTitle>

              <div className="flex flex-col gap-2.5">
                {config.faqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  const panelId = `game-faq-panel-${idx}`;
                  const buttonId = `game-faq-button-${idx}`;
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
