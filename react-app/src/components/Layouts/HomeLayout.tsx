import React from "react";
import Header from "@/components/Blocks/Header";
import ListCategory from "@/components/Blocks/ListCategory";
import ListProduct from "@/components/Blocks/ListProduct";
import ListBanner from "@/components/Blocks/ListBanner";
import ListOption from "@/components/Blocks/ListOption";
import Footer from "@/components/Blocks/Footer";

const HomeLayout: React.FC = () => {
  return (
    <>
      <Header linked="/cart" iconName="cart" />
      <ListBanner />
      <ListOption />
      <ListCategory />
      <ListProduct title="Top Up & Bundle Populer" onlyPopular={true} />
      <ListProduct title="Semua Katalog Item" />
      <Footer />
    </>
  );
};

export default HomeLayout;
