"use client";

import React, { useState, useEffect } from "react";
import Product from "./Product";
import ScrollX from "@/components/Elements/ScrollX";
import ProductLabel from "./ProductLabel";
import { storeProducts, gameCategoriesMap } from "@/data/products";
import {
  useAppDispatch,
  useAppSelector,
  resetFilters,
} from "@/store/ReduxProvider";
import { ArrowCounterClockwise as RotateCcw } from "@phosphor-icons/react/dist/ssr";

const ListProduct: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const { selectedGame, selectedCategory, searchQuery } = useAppSelector(
    (s) => s.filter
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = mounted ? reduxProducts : storeProducts;

  const filteredProducts = products.filter((p) => {
    const matchGame = selectedGame === "Semua" || p.game === selectedGame;
    const matchCategory =
      selectedCategory === "Semua Layanan" ||
      selectedCategory === "Semua Item" ||
      p.category === selectedCategory;
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchGame && matchCategory && matchSearch;
  });

  // Kelompokkan layanan per kategori secara berurutan ke bawah
  const preferredOrder = (gameCategoriesMap["Semua"] || []).filter(
    (c) => c !== "Semua Layanan" && c !== "Semua Item"
  );
  const presentCategories = Array.from(
    new Set(filteredProducts.map((p) => p.category))
  );
  const orderedCategories = [
    ...preferredOrder.filter((c) => presentCategories.includes(c)),
    ...presentCategories.filter((c) => !preferredOrder.includes(c)),
  ];

  if (filteredProducts.length === 0) {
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
      {orderedCategories.map((categoryName) => {
        const categoryProducts = filteredProducts.filter(
          (p) => p.category === categoryName
        );
        const labelTitle = categoryName;

        return (
          <div key={categoryName} className="flex flex-col gap-3.5">
            <ProductLabel
              categoryName={categoryName}
              count={categoryProducts.length}
              source={`/kategori?c=${encodeURIComponent(categoryName)}`}
              actionLabel="Lihat semua"
            >
              {labelTitle}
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
