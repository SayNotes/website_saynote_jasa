"use client";

import React, { useState, useEffect, useMemo, useDeferredValue } from "react";
import Product from "./Product";
import ScrollX from "@/components/Elements/ScrollX";
import ProductLabel from "./ProductLabel";
import { storeProducts, gameCategoriesMap } from "@/data/products";
import {
  useAppDispatch,
  useAppSelector,
  resetFilters,
  defaultGameAvailability,
} from "@/store/ReduxProvider";
import { ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/dist/ssr";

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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = mounted ? reduxProducts : storeProducts;
  const gameAvailability = mounted
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const { groupedByCategory, orderedCategories, totalFiltered } = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const map = new Map<string, typeof products>();
    let count = 0;

    for (const p of products) {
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
        !p.name.toLowerCase().includes(q) &&
        !p.game.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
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
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
        <div className="bg-[#121215] border border-zinc-800 rounded-md p-8 text-center flex flex-col items-center gap-3">
          <p className="text-xs sm:text-sm text-zinc-400">
            Tidak ada produk yang cocok dengan filter atau pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="ui-btn-secondary h-9 px-4 text-xs gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filter</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-10">
      {orderedCategories.map((categoryName, rowIdx) => {
        const categoryProducts = groupedByCategory.get(categoryName) || [];

        return (
          <div
            key={categoryName}
            className={`flex flex-col gap-3.5 ${rowIdx > 0 ? "cv-auto" : ""}`}
          >
            <ProductLabel
              categoryName={categoryName}
              count={categoryProducts.length}
              source={`/kategori?c=${encodeURIComponent(categoryName)}`}
              actionLabel="Lihat semua"
            >
              {categoryName}
            </ProductLabel>

            <ScrollX classname="gap-3 sm:gap-4 flex items-stretch w-full font-poppins-regular py-0.5">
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
                    (gameAvailability[product.game] || "active") === "unavailable"
                  }
                >
                  {product.name}
                </Product>
              ))}
            </ScrollX>
          </div>
        );
      })}
    </section>
  );
};

export default ListProduct;
