import React from "react";
import dynamic from "next/dynamic";
import Header from "@/components/Blocks/Header";
import ListCategory from "@/components/Blocks/ListCategory";
import ListProduct from "@/components/Blocks/ListProduct";
import ListBanner from "@/components/Blocks/ListBanner";
import ListOption from "@/components/Blocks/ListOption";
import Footer from "@/components/Blocks/Footer";
import FaqSection from "@/components/Blocks/FaqSection";
import GameBitmapBackground from "@/components/Elements/GameBitmapBackground";
import AnnouncementBar from "@/components/Elements/AnnouncementBar";

// Testimoni di bawah katalog tetap di-lazy-load; FAQ dirender SSR agar terbaca Google
const Testimonials = dynamic(() => import("@/components/Blocks/Testimonials"), {
  loading: () => <div className="h-[480px] w-full" aria-hidden="true" />,
});

const HomeLayout: React.FC = () => {
  return (
    <>
      <Header linked="/cart" iconName="cart" />
      {/* Hero Section dengan Background Pixelated Bitmap & Proporsi Kiri-Kanan Seimbang */}
      <div className="relative overflow-hidden">
        <GameBitmapBackground />
        <section className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[72px] sm:pt-[84px] pb-7 sm:pb-9">
          <h1 className="sr-only">
            Jasa Joki Genshin Impact, Wuthering Waves, Honkai: Star Rail &amp; Arknights: Endfield 100% Manual — SayNote Jasa
          </h1>
          <AnnouncementBar />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
            <div className="lg:col-span-3 order-2 lg:order-1 lg:h-[468px] xl:h-[488px]">
              <ListOption />
            </div>
            <div className="lg:col-span-9 order-1 lg:order-2 lg:h-[468px] xl:h-[488px]">
              <ListBanner />
            </div>
          </div>
        </section>
      </div>

      {/* Tujuan tombol "Lihat Katalog" pada slide event di banner */}
      <div id="katalog" className="scroll-mt-20">
        <ListCategory />
        <ListProduct />
      </div>
      <Testimonials />
      <FaqSection />
      <Footer />
    </>
  );
};

export default HomeLayout;
