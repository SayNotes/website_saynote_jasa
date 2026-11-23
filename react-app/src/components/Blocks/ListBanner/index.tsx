"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Play,
  Pause,
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  ShoppingCart,
  Check,
} from "@phosphor-icons/react/dist/ssr";
import { useAppDispatch, addToCart } from "@/store/ReduxProvider";

interface FeaturedBannerProduct {
  id: number | string;
  productId: number;
  name: string;
  subtitle: string;
  game: string;
  price: number;
  productImage: string;
  tag: string;
  accentGlow: string;
}

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(num);

const ListBanner: React.FC = () => {
  const dispatch = useAppDispatch();
  const DelaySlide = 5000;

  const slides: FeaturedBannerProduct[] = useMemo(
    () => [
      {
        id: 1,
        productId: 103,
        name: "Teyvat Archon Bundle",
        subtitle: "3280 + 600 Genesis Crystal & Blessing of the Welkin Moon",
        game: "Genshin Impact",
        price: 795000,
        productImage: "/images/54795ec619ebda94c86d00184861c96f.webp",
        tag: "Bundle Genshin Impact",
        accentGlow:
          "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(129, 140, 248, 0.32) 0%, rgba(59, 130, 246, 0.12) 45%, transparent 78%)",
      },
      {
        id: 2,
        productId: 101,
        name: "Astral Express Special Pack",
        subtitle: "6480 + 1600 Oneiric Shard & Express Supply Pass",
        game: "Honkai Star Rail",
        price: 1520000,
        productImage: "/images/e52da5a31de788599378924f0e639557.webp",
        tag: "Sultan Pack HSR",
        accentGlow:
          "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(192, 132, 252, 0.32) 0%, rgba(244, 114, 182, 0.12) 45%, transparent 78%)",
      },
      {
        id: 3,
        productId: 102,
        name: "Talos-II Founder Bundle",
        subtitle: "3280 Originium Prime & Talos-II Pioneer Pass",
        game: "Arknights: Endfield",
        price: 799000,
        productImage: "/images/endfield-icon.jpg",
        tag: "Launch Pack Endfield",
        accentGlow:
          "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(250, 204, 21, 0.24) 0%, rgba(161, 161, 170, 0.1) 45%, transparent 78%)",
      },
      {
        id: 4,
        productId: 104,
        name: "VIP All-Pass Combo",
        subtitle: "Supply Pass + Welkin Moon + Pioneer Pass dalam 1 paket hemat",
        game: "Honkai Star Rail",
        price: 215000,
        productImage: "/images/image.png",
        tag: "Promo Spesial",
        accentGlow:
          "radial-gradient(ellipse 65% 85% at 85% 25%, rgba(161, 161, 170, 0.26) 0%, rgba(113, 113, 122, 0.1) 45%, transparent 78%)",
      },
    ],
    []
  );

  // Mekanisme infinite seamless loop asli (clone slide terakhir di depan & slide pertama di belakang)
  const extendedSlides = useMemo(
    () => [
      { ...slides[slides.length - 1], id: "last" },
      ...slides,
      { ...slides[0], id: "first" },
    ],
    [slides]
  );

  const [currentIndex, setCurrentIndex] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeDotIndex, setActiveDotIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [addedSlideId, setAddedSlideId] = useState<number | null>(null);

  const updateDotPosition = useCallback(
    (index: number) => {
      let dotIndex: number;
      if (index === 0) {
        dotIndex = slides.length - 1;
      } else if (index === slides.length + 1) {
        dotIndex = 0;
      } else {
        dotIndex = index - 1;
      }
      setActiveDotIndex(dotIndex);
    },
    [slides.length]
  );

  const handleSlideChange = useCallback(
    (newIndex: number) => {
      setIsTransitioning(true);
      setCurrentIndex(newIndex);
      updateDotPosition(newIndex);
    },
    [updateDotPosition]
  );

  const handleTransitionEnd = useCallback(() => {
    if (!isTransitioning) return;

    setIsTransitioning(false);
    if (currentIndex === 0) {
      setCurrentIndex(slides.length);
    } else if (currentIndex === slides.length + 1) {
      setCurrentIndex(1);
    }
  }, [currentIndex, isTransitioning, slides.length]);

  const nextSlide = useCallback(() => {
    if (!isTransitioning) {
      handleSlideChange(currentIndex + 1);
    }
  }, [currentIndex, isTransitioning, handleSlideChange]);

  const prevSlide = useCallback(() => {
    if (!isTransitioning) {
      handleSlideChange(currentIndex - 1);
    }
  }, [currentIndex, isTransitioning, handleSlideChange]);

  const goToSlide = useCallback(
    (index: number) => {
      if (!isTransitioning) {
        handleSlideChange(index + 1);
      }
    },
    [isTransitioning, handleSlideChange]
  );

  const handleAddFeaturedToCart = (slide: FeaturedBannerProduct) => {
    dispatch(
      addToCart({
        id: slide.productId,
        name: slide.name,
        game: slide.game,
        price: slide.price,
        image: slide.productImage,
      })
    );
    setAddedSlideId(slide.productId);
    setTimeout(() => setAddedSlideId(null), 1200);
  };

  useEffect(() => {
    let progressInterval: ReturnType<typeof setInterval>;
    if (isAutoPlaying && !isTransitioning) {
      const startTime = Date.now();
      progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = (elapsed / DelaySlide) * 100;
        if (newProgress >= 100) {
          setProgress(0);
          clearInterval(progressInterval);
        } else {
          setProgress(newProgress);
        }
      }, 16);
    }
    return () => clearInterval(progressInterval);
  }, [isAutoPlaying, currentIndex, isTransitioning]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isAutoPlaying) {
      interval = setInterval(nextSlide, DelaySlide);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, nextSlide]);

  return (
    <div className="w-full">
      <div className="relative w-full aspect-[16/10] sm:aspect-video overflow-hidden rounded-lg border border-zinc-800/90 bg-[#0d0e12] group">
        <div
          className="flex h-full will-change-transform"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
            transition: isTransitioning
              ? "transform 500ms cubic-bezier(0.4, 0, 0.2, 1)"
              : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {extendedSlides.map((slide) => {
            const isAdded = addedSlideId === slide.productId;
            return (
              <div
                key={slide.id}
                className="flex-shrink-0 w-full h-full relative overflow-hidden"
              >
                <div
                  className="absolute inset-0"
                  style={{ background: slide.accentGlow }}
                />

                <div
                  className="absolute inset-y-0 right-0 w-[68%] sm:w-[58%] pointer-events-none"
                  style={{
                    maskImage:
                      "linear-gradient(to left, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.45) 58%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to left, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.45) 58%, transparent 100%)",
                  }}
                >
                  <img
                    src={slide.productImage}
                    alt={slide.name}
                    className="w-full h-full object-cover object-center opacity-85"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/25 to-transparent" />

                <div className="relative z-10 h-full flex flex-col justify-between px-12 sm:px-16 md:px-20 pt-5 sm:pt-7 pb-12 sm:pb-12 max-w-full sm:max-w-[78%]">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-zinc-900/85 backdrop-blur-sm border border-zinc-700/80 text-[10px] sm:text-[11px] font-poppins-medium text-zinc-200 tracking-wide">
                      {slide.tag}
                    </span>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-2xl md:text-[28px] font-poppins-semi text-white tracking-tight leading-tight">
                        {slide.name}
                      </h2>
                      <p className="text-[11px] sm:text-xs md:text-sm text-zinc-300/90 leading-relaxed line-clamp-2 max-w-md">
                        {slide.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-0.5">
                      <span className="text-sm sm:text-lg font-poppins-semi text-white tabular-nums">
                        {formatIDR(slide.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddFeaturedToCart(slide)}
                        className={`h-9 px-4 rounded-md text-xs font-poppins-semi inline-flex items-center gap-1.5 transition-colors ${
                          isAdded
                            ? "bg-emerald-500 text-zinc-950"
                            : "bg-zinc-100 hover:bg-white text-zinc-950"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" weight="bold" />
                            <span>Ditambahkan</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>Tambah ke Keranjang</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Prev & Next Buttons */}
        <button
          type="button"
          onClick={prevSlide}
          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 bg-zinc-950/75 backdrop-blur-sm hover:bg-zinc-100 text-zinc-200 hover:text-zinc-950 border border-zinc-800 hover:border-zinc-100 rounded-md p-2 transition-colors opacity-80 group-hover:opacity-100"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 bg-zinc-950/75 backdrop-blur-sm hover:bg-zinc-100 text-zinc-200 hover:text-zinc-950 border border-zinc-800 hover:border-zinc-100 rounded-md p-2 transition-colors opacity-80 group-hover:opacity-100"
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Navigation Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 items-center z-20">
          {slides.map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeDotIndex === index
                  ? "bg-zinc-100 w-6"
                  : "bg-zinc-600 hover:bg-zinc-400 w-1.5"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 w-full z-20">
          <div className="w-full h-[2px] bg-zinc-900 overflow-hidden">
            <div
              className="h-full bg-zinc-200 transition-all"
              style={{
                width: `${progress}%`,
                transition: isAutoPlaying ? "width 16ms linear" : "none",
              }}
            />
          </div>
        </div>

        {/* Autoplay Toggle */}
        <button
          type="button"
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="absolute bottom-3 right-3.5 z-20 bg-zinc-950/75 backdrop-blur-sm hover:bg-zinc-100 text-zinc-200 hover:text-zinc-950 border border-zinc-800 hover:border-zinc-100 rounded-md p-2 transition-colors"
          aria-label="Toggle autoplay"
        >
          {isAutoPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};

export default ListBanner;
