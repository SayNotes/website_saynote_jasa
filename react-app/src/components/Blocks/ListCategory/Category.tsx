"use client";

import React, { useState } from "react";
import ButtonFit from "@/components/Elements/ButtonFit";
import ScrollX from "@/components/Elements/ScrollX";

const categories = [
  "Semua Item",
  "Stellar Jade",
  "Originium Prime",
  "Express Supply Pass",
  "Light Cone",
  "Genesis Crystal",
  "Talos-II Pass",
  "Special Promo",
];

const Category: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>("Semua Item");

  return (
    <ScrollX classname="gap-2 flex items-center w-full font-poppins-regular py-1">
      {categories.map((cat, idx) => {
        const isActive = activeCategory === cat;
        return (
          <ButtonFit
            key={idx}
            onClick={() => setActiveCategory(cat)}
            classname={`px-3.5 h-9 text-xs sm:text-sm whitespace-nowrap rounded-md border font-poppins-medium transition-colors duration-150 flex items-center justify-center ${
              isActive
                ? "bg-blue-600 text-white border-blue-500"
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
