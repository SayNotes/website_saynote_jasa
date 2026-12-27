"use client";

import React, { useMemo } from "react";
import ButtonFit from "@/components/Elements/ButtonFit";
import ScrollX from "@/components/Elements/ScrollX";
import { gameCategoriesMap } from "@/data/products";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  setSelectedCategory,
} from "@/store/ReduxProvider";
import { useLang, translateCategory } from "@/lib/i18n";

const Category: React.FC = () => {
  const dispatch = useAppDispatch();
  const { lang } = useLang();
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);
  const activeCategory = useAppSelector((s) => s.filter.selectedCategory);
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const hydrated = useHydrated();

  const categories = useMemo(() => {
    const base = gameCategoriesMap[selectedGame] || gameCategoriesMap["Semua"];
    if (!hydrated) return base;

    const seen = new Set(base);
    const extra: string[] = [];

    for (const p of reduxProducts) {
      if (p.active === false || p.availabilityMode === "hidden") continue;
      if (selectedGame !== "Semua" && p.game !== selectedGame) continue;
      if (p.category && !seen.has(p.category)) {
        seen.add(p.category);
        extra.push(p.category);
      }
    }

    return extra.length > 0 ? [...base, ...extra] : base;
  }, [selectedGame, reduxProducts, hydrated]);

  return (
    <ScrollX
      wheelToHorizontal
      classname="gap-2 flex items-center w-full font-poppins-regular py-0.5"
    >
      {categories.map((cat) => {
        const isActive = activeCategory === cat;
        return (
          <ButtonFit
            key={cat}
            onClick={() => dispatch(setSelectedCategory(cat))}
            classname={`flex-shrink-0 select-none px-3.5 sm:px-4 h-9 sm:h-10 text-[13px] sm:text-sm whitespace-nowrap rounded-lg border font-poppins-medium transition-colors duration-150 flex items-center justify-center ${
              isActive
                ? "ui-chip-active"
                : "bg-card border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-fg"
            }`}
          >
            {translateCategory(cat, lang)}
          </ButtonFit>
        );
      })}
    </ScrollX>
  );
};

export default Category;
