"use client";

import React from "react";
import ButtonFit from "@/components/Elements/ButtonFit";
import ScrollX from "@/components/Elements/ScrollX";
import { gameCategoriesMap } from "@/data/products";
import {
  useAppDispatch,
  useAppSelector,
  setSelectedCategory,
} from "@/store/ReduxProvider";

const Category: React.FC = () => {
  const dispatch = useAppDispatch();
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);
  const activeCategory = useAppSelector((s) => s.filter.selectedCategory);

  const categories =
    gameCategoriesMap[selectedGame] || gameCategoriesMap["Semua"];

  return (
    <ScrollX classname="gap-2 flex items-center w-full font-poppins-regular py-0.5">
      {categories.map((cat, idx) => {
        const isActive = activeCategory === cat;
        return (
          <ButtonFit
            key={idx}
            onClick={() => dispatch(setSelectedCategory(cat))}
            classname={`px-3.5 h-9 text-xs whitespace-nowrap rounded-md border font-poppins-medium transition-colors duration-150 flex items-center justify-center ${
              isActive
                ? "bg-zinc-100 text-zinc-950 border-zinc-100 font-poppins-semi"
                : "bg-[#121215] border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-white"
            }`}
          >
            {cat}
          </ButtonFit>
        );
      })}
    </ScrollX>
  );
};

export default Category;
