import React from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Blocks/Header";
import ListCategory from "@/components/Blocks/ListCategory";
import ListProduct from "@/components/Blocks/ListProduct";
import ListBanner from "@/components/Blocks/ListBanner";
import ListOption from "@/components/Blocks/ListOption";
import Footer from "@/components/Blocks/Footer";
import GameBitmapBackground from "@/components/Elements/GameBitmapBackground";
import AnnouncementBar from "@/components/Elements/AnnouncementBar";

// Below-the-fold FAQ di-lazy-load agar hydration hero & katalog lebih cepat
const FaqSection = dynamic(() => import("@/components/Blocks/FaqSection"), {
  loading: () => <div className="h-64 w-full" aria-hidden="true" />,
});

const HomeLayout: React.FC = () => {
  return (
    <>
      <Header linked="/cart" iconName="cart" />
      {/* Hero Section dengan Background Pixelated Bitmap & Gradasi Atas Saja (tidak fixed, tidak sampai ke produk) */}
      <div className="relative overflow-hidden">
        <GameBitmapBackground />
        <section className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-8 sm:pb-10">
          <AnnouncementBar />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-3 order-2 lg:order-1 relative">
              <div className="lg:absolute lg:inset-0 flex flex-col">
                <ListOption />
              </div>
            </div>
            <div className="lg:col-span-9 order-1 lg:order-2">
              <ListBanner />
            </div>
          </div>
        </section>
      </div>

      <ListCategory />
      <ListProduct />
      <div className="cv-auto">
        <FaqSection />
      </div>
      <Footer />
    </>
  );
};

export default HomeLayout;
