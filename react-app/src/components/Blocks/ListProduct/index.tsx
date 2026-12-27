"use client";

import React, { useMemo, useDeferredValue } from "react";
import Product from "./Product";
import ScrollX from "@/components/Elements/ScrollX";
import ProductLabel from "./ProductLabel";
import { gameCategoriesMap } from "@/data/products";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  resetFilters,
  defaultGameAvailability,
  defaultManagedProducts,
} from "@/store/ReduxProvider";
import { ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/dist/ssr";
import { useLang, translateCategory, matchesBilingualQuery } from "@/lib/i18n";

const PREFERRED_CATEGORY_ORDER = (gameCategoriesMap["Semua"] || []).filter(
  (c) => c !== "Semua Layanan" && c !== "Semua Item"
);

const ListProduct: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);
  const selectedCategory = useAppSelector((s) => s.filter.selectedCategory);
  const searchQuery = useAppSelector((s) => s.filter.searchQuery);
  const deferredSearch = useDeferredValue(searchQuery);
  const hydrated = useHydrated();
  const { lang, isEn } = useLang();

  const products = hydrated ? reduxProducts : defaultManagedProducts;
  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const { groupedByCategory, orderedCategories, totalFiltered } = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const map = new Map<string, typeof products>();
    let count = 0;

    for (const p of products) {
      if ("active" in p && p.active === false) continue;
      if ("availabilityMode" in p && p.availabilityMode === "hidden") continue;
      if ((gameAvailability[p.game] || "active") === "hidden") continue;
      if (selectedGame !== "Semua" && p.game !== selectedGame) continue;
      if (
        selectedCategory !== "Semua Layanan" &&
        selectedCategory !== "Semua Item" &&
        p.category !== selectedCategory
      ) {
        continue;
      }
      if (
        q &&
        !matchesBilingualQuery(p.name, q) &&
        !p.game.toLowerCase().includes(q) &&
        !matchesBilingualQuery(p.category, q) &&
        !(p.variants || []).some((v) => matchesBilingualQuery(v.label, q))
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

    const isProductUnavailable = (p: (typeof products)[number]) =>
      (gameAvailability[p.game] || "active") === "unavailable" ||
      ("availabilityMode" in p && p.availabilityMode === "unavailable");

    for (const bucket of map.values()) {
      bucket.sort(
        (a, b) => Number(isProductUnavailable(a)) - Number(isProductUnavailable(b))
      );
    }

    const present = Array.from(map.keys());
    const ordered = [
      ...PREFERRED_CATEGORY_ORDER.filter((c) => map.has(c)),
      ...present.filter((c) => !PREFERRED_CATEGORY_ORDER.includes(c)),
    ];

    return {
      groupedByCategory: map,
      orderedCategories: ordered,
      totalFiltered: count,
    };
  }, [products, gameAvailability, selectedGame, selectedCategory, deferredSearch]);

  if (totalFiltered === 0) {
    return (
      <section id="katalog-layanan" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
        <div className="bg-card border border-zinc-800 rounded-md p-8 text-center flex flex-col items-center gap-3">
          <p className="text-xs sm:text-sm text-zinc-400">
            {isEn
              ? "No services match your current filter or search."
              : "Tidak ada produk yang cocok dengan filter atau pencarian Anda."}
          </p>
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="ui-btn-secondary h-9 px-4 text-xs gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? "Reset Filters" : "Reset Filter"}</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="katalog-layanan" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12 space-y-7 sm:space-y-10">
      {orderedCategories.map((categoryName) => {
        const categoryProducts = groupedByCategory.get(categoryName) || [];

        return (
          <div key={categoryName} className="cv-auto flex flex-col gap-3 sm:gap-3.5 min-w-0">
            <ProductLabel
              categoryName={categoryName}
              count={categoryProducts.length}
              source={`/kategori?c=${encodeURIComponent(categoryName)}`}
              actionLabel={isEn ? "See all" : "Lihat semua"}
            >
              {translateCategory(categoryName, lang)}
            </ProductLabel>

            <div className="-mx-4 sm:mx-0 min-w-0">
            <ScrollX classname="gap-2.5 sm:gap-4 flex items-stretch w-full font-poppins-regular pt-2 pb-3 -my-1.5 px-4 sm:px-0 scroll-px-4 snap-x snap-mandatory sm:snap-none">
              {categoryProducts.map((product) => (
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
                    ("availabilityMode" in product &&
                      product.availabilityMode === "unavailable")
                  }
                >
                  {product.name}
                </Product>
              ))}
            </ScrollX>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default ListProduct;
