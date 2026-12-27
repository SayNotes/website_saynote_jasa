"use client";

import React from "react";
import Category from "./Category";
import { useAppSelector } from "@/store/ReduxProvider";
import { useLang } from "@/lib/i18n";

const ListCategory: React.FC = () => {
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);
  const { isEn } = useLang();

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8">
      <div className="flex flex-col gap-3 sm:gap-3.5 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 tracking-tight flex items-baseline gap-2.5">
            <span>
              {selectedGame === "Semua"
                ? isEn
                  ? "Featured Categories"
                  : "Kategori Pilihan"
                : isEn
                ? "Categories"
                : "Kategori"}
            </span>
            {selectedGame !== "Semua" && (
              <span className="text-sm font-poppins-regular text-zinc-400">
                {selectedGame}
              </span>
            )}
          </h2>
        </div>
        <Category />
      </div>
    </section>
  );
};

export default ListCategory;
