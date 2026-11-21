import React from "react";
import Title from "@/components/Elements/Title";
import Category from "./Category";

const ListCategory: React.FC = () => {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
      <div className="gap-3.5 flex flex-col">
        <Title>Kategori Pilihan</Title>
        <Category />
      </div>
    </section>
  );
};

export default ListCategory;
