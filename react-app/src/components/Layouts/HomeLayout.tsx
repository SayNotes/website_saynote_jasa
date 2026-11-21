import React from "react";
import Header from "@/components/Blocks/Header";
import ListCategory from "@/components/Blocks/ListCategory";
import ListProduct from "@/components/Blocks/ListProduct";
import ListBanner from "@/components/Blocks/ListBanner";
import ListOption from "@/components/Blocks/ListOption";

const HomeLayout: React.FC = () => {
  return (
    <>
      <Header linked="/cart" iconName="cart" />
      <ListBanner />
      <ListOption />
      <ListCategory />
      <ListProduct title="Top Up & Bundle Populer" />
      <ListProduct title="Rekomendasi Spesial" />
    </>
  );
};

export default HomeLayout;
