"use client";

import React, { useState, useEffect, useMemo } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Product from "@/components/Blocks/ListProduct/Product";
import ScrollX from "@/components/Elements/ScrollX";
import { gameCategoriesMap } from "@/data/products";
import {
  ArrowLeft,
  MagnifyingGlass as Search,
  X,
  ArrowsDownUp,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import {
  useAppSelector,
  useHydrated,
  defaultGameAvailability,
  defaultManagedProducts,
} from "@/store/ReduxProvider";
import { useLang, translateCategory, matchesBilingualQuery } from "@/lib/i18n";

type SortMode = "default" | "price_asc" | "price_desc" | "name_asc";

const CategoryPage: React.FC = () => {
  const { query } = useInstantNav();
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const hydrated = useHydrated();
  const { lang, isEn } = useLang();
  const [gameFilter, setGameFilter] = useState("Semua");
  const [localSearch, setLocalSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("default");

  const products = hydrated ? reduxProducts : defaultManagedProducts;

  const params = new URLSearchParams(query);
  const categoryName = params.get("c") || "Rawat Akun";

  useEffect(() => {
    setGameFilter("Semua");
    setLocalSearch("");
    setSortBy("default");
  }, [categoryName]);

  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const categoryProducts = products.filter(
    (p) =>
      p.active !== false &&
      p.availabilityMode !== "hidden" &&
      p.category === categoryName &&
      (gameAvailability[p.game] || "active") !== "hidden"
  );

  const isProductUnavailable = (p: (typeof products)[number]) =>
    (gameAvailability[p.game] || "active") === "unavailable" ||
    ("availabilityMode" in p && p.availabilityMode === "unavailable");

  const availableGames = Array.from(
    new Set(categoryProducts.map((p) => p.game))
  ).sort(
    (a, b) =>
      Number((gameAvailability[a] || "active") === "unavailable") -
      Number((gameAvailability[b] || "active") === "unavailable")
  );

  const allCategories = useMemo(() => {
    const base = (gameCategoriesMap["Semua"] || []).filter(
      (c) => c !== "Semua Layanan" && c !== "Semua Item"
    );
    const visibleCategories = new Set<string>();
    for (const p of products) {
      if (
        p.active !== false &&
        p.availabilityMode !== "hidden" &&
        (gameAvailability[p.game] || "active") !== "hidden"
      ) {
        visibleCategories.add(p.category);
      }
    }

    const ordered = base.filter(
      (c) => visibleCategories.has(c) || c === categoryName
    );
    const seen = new Set(ordered);
    for (const c of visibleCategories) {
      if (!seen.has(c)) {
        seen.add(c);
        ordered.push(c);
      }
    }
    if (categoryName && !seen.has(categoryName)) {
      ordered.push(categoryName);
    }
    return ordered;
  }, [products, gameAvailability, categoryName]);

  const filtered = categoryProducts
    .filter((p) => {
      const matchGame = gameFilter === "Semua" || p.game === gameFilter;
      const q = localSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        matchesBilingualQuery(p.name, q) ||
        p.game.toLowerCase().includes(q) ||
        (p.variants || []).some((v) => matchesBilingualQuery(v.label, q));
      return matchGame && matchSearch;
    })
    .sort((a, b) => {
      const availDiff =
        Number(isProductUnavailable(a)) - Number(isProductUnavailable(b));
      if (availDiff !== 0) return availDiff;
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "name_asc") return a.name.localeCompare(b.name);
      return 0;
    });

  return (
    <div className="min-h-screen bg-page text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        {/* Header Khusus Kategori */}
        <div>
          <Link href="/home" className="inline-flex items-center gap-1 mb-2 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"><ArrowLeft className="w-3.5 h-3.5" /><span>{isEn ? "Home" : "Beranda"}</span></Link>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-poppins-semi text-fg truncate tracking-tight">
                {translateCategory(categoryName, lang)}
              </h1>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-poppins-medium tabular-nums">
              {categoryProducts.length} {isEn ? "services" : "produk"}
            </span>
          </div>

        </div>

        {/* Strip Kategori Horizontal Scrollable */}
        {allCategories.length > 1 && (
          <div className="min-w-0">
            <ScrollX
              wheelToHorizontal
              classname="flex items-center gap-2 pt-0.5 pb-1.5"
            >
              {allCategories.map((cat) => {
                const isActive = cat === categoryName;
                return (
                  <Link
                    key={cat}
                    href={`/kategori?c=${encodeURIComponent(cat)}`}
                    className={`flex-shrink-0 select-none h-9 px-3.5 rounded-lg text-xs sm:text-sm border font-poppins-medium inline-flex items-center whitespace-nowrap transition-colors ${
                      isActive
                        ? "ui-chip-active"
                        : "bg-card border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-fg"
                    }`}
                  >
                    {translateCategory(cat, lang)}
                  </Link>
                );
              })}
            </ScrollX>
          </div>
        )}

        {/* Filter Pencarian, Sorting Harga & Game */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={
                  isEn
                    ? `Search in ${translateCategory(categoryName, lang)}...`
                    : `Cari di kategori ${categoryName}...`
                }
                className="w-full h-10 pl-10 pr-8 text-sm rounded-md bg-card border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch("")}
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
                <option value="default">{isEn ? "Sort: Default" : "Urutkan: Default"}</option>
                <option value="price_asc">{isEn ? "Lowest Price" : "Harga Termurah"}</option>
                <option value="price_desc">{isEn ? "Highest Price" : "Harga Termahal"}</option>
                <option value="name_asc">{isEn ? "Name A–Z" : "Nama A–Z"}</option>
              </select>
            </div>
          </div>

          {availableGames.length > 1 && (
            <div className="min-w-0 max-w-full md:max-w-md">
              <ScrollX
                wheelToHorizontal
                classname="flex items-center gap-2 pt-0.5 pb-1.5"
              >
                {["Semua", ...availableGames].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGameFilter(g)}
                    className={`flex-shrink-0 select-none whitespace-nowrap px-3.5 h-9 sm:h-10 rounded-md text-[13px] sm:text-sm border font-poppins-medium transition-colors ${
                      gameFilter === g
                        ? "ui-chip-active"
                        : "bg-card border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-fg"
                    }`}
                  >
                    {g === "Semua" ? (isEn ? "All" : "Semua") : g}
                  </button>
                ))}
              </ScrollX>
            </div>
          )}
        </div>

        {/* Grid Penuh Produk Khusus Kategori Ini */}
        {filtered.length === 0 ? (
          <div className="bg-card border border-zinc-800 rounded-md p-10 text-center space-y-3">
            <p className="text-xs sm:text-sm text-zinc-400">
              {isEn ? "No matching services in " : "Belum ada produk yang cocok di kategori "}
              <span className="text-fg font-poppins-medium">
                {translateCategory(categoryName, lang)}
              </span>
              .
            </p>
            <Link href="/home" className="ui-btn-primary h-9 px-4 text-xs">
              {isEn ? "Browse Other Categories" : "Lihat Kategori Lain"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {filtered.map((product) => (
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
                  "hasEstimatedTime" in product &&
                  typeof product.hasEstimatedTime === "boolean"
                    ? product.hasEstimatedTime
                    : true
                }
                estimatedTime={product.estimatedTime}
                hasSlot={
                  "hasSlot" in product && typeof product.hasSlot === "boolean"
                    ? product.hasSlot
                    : product.category === "Rawat Akun" ||
                      product.estimatedTime.toLowerCase().includes("30 hari")
                }
                stock={
                  "stock" in product && typeof product.stock === "number"
                    ? product.stock
                    : undefined
                }
                hasDetail={product.hasDetail}
                detailInfo={product.detailInfo}
                isUnavailable={
                  (gameAvailability[product.game] || "active") === "unavailable" ||
                  product.availabilityMode === "unavailable"
                }
                fullWidth
              >
                {product.name}
              </Product>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;
