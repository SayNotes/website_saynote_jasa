"use client";

import React, { useState, useEffect } from "react";
import Product from "./Product";
import ScrollX from "@/components/Elements/ScrollX";
import ProductLabel from "./ProductLabel";
import { storeProducts } from "@/data/products";
import {
  useAppDispatch,
  useAppSelector,
  resetFilters,
} from "@/store/ReduxProvider";

interface ListProductProps {
  title?: string;
  onlyPopular?: boolean;
}

const ListProduct: React.FC<ListProductProps> = ({
  title = "Produk Populer",
  onlyPopular = false,
}) => {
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
    if (onlyPopular && !p.popular) return false;
    const matchGame =
      selectedGame === "Semua" || p.game === selectedGame;
    const matchCategory =
      selectedCategory === "Semua Item" || p.category === selectedCategory;
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchGame && matchCategory && matchSearch;
  });

  const displayTitle =
    selectedGame !== "Semua" ? `${title} • ${selectedGame}` : title;

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
      <div className="flex flex-col gap-3.5">
        <ProductLabel source="/cart">{displayTitle}</ProductLabel>

        {filteredProducts.length === 0 ? (
          <div className="bg-[#121215] border border-zinc-800 rounded-md p-8 text-center flex flex-col items-center gap-3">
            <p className="text-xs sm:text-sm text-zinc-400">
              Tidak ada produk yang cocok dengan filter atau pencarian Anda.
            </p>
            <button
              type="button"
              onClick={() => dispatch(resetFilters())}
              className="ui-btn-secondary h-8 px-4 text-xs"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <ScrollX classname="gap-3 sm:gap-4 flex items-stretch w-full font-poppins-regular py-1">
            {filteredProducts.map((product) => (
              <Product
                key={product.id}
                id={product.id}
                game={product.game}
                image={product.image}
                price={product.price}
              >
                {product.name}
              </Product>
            ))}
          </ScrollX>
        )}
      </div>
    </section>
  );
};

export default ListProduct;
