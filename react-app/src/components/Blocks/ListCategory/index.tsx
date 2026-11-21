"use client";

import React from "react";
import Title from "@/components/Elements/Title";
import Category from "./Category";
import { useAppSelector } from "@/store/ReduxProvider";

const ListCategory: React.FC = () => {
  const selectedGame = useAppSelector((s) => s.filter.selectedGame);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
      <div className="gap-3.5 flex flex-col">
        <Title>
          {selectedGame === "Semua"
            ? "Kategori Pilihan"
            : `Kategori • ${selectedGame}`}
        </Title>
        <Category />
      </div>
    </section>
  );
};

export default ListCategory;
