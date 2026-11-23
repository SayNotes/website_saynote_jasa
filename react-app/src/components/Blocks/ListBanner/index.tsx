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
  game: string;
  price: number;
  url: string;
  productImage: string;
  tag: string;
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
        productId: 101,
        name: "Bundle Khusus Astral Express (6480 + Supply Pass)",
        game: "Honkai Star Rail",
        price: 1520000,
        url: "https://picsum.photos/1280/720?random=1",
        productImage: "/images/e52da5a31de788599378924f0e639557.webp",
        tag: "Produk Khusus • HSR",
      },
      {
        id: 2,
        productId: 102,
        name: "Talos-II Founder Special Pack (3280 + Pioneer Pass)",
        game: "Arknights: Endfield",
        price: 799000,
        url: "https://picsum.photos/1280/720?random=3",
        productImage: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
        tag: "Produk Khusus • Endfield",
      },
      {
        id: 3,
        productId: 103,
        name: "Teyvat Archon Bundle (3280 Crystal + Welkin)",
        game: "Genshin Impact",
        price: 795000,
        url: "https://picsum.photos/1280/720?random=7",
        productImage: "/images/54795ec619ebda94c86d00184861c96f.webp",
        tag: "Produk Khusus • Genshin",
      },
      {
        id: 4,
        productId: 104,
        name: "VIP All-Pass Combo (HSR + Genshin + Endfield)",
        game: "Honkai Star Rail",
        price: 215000,
        url: "https://picsum.photos/1280/720?random=8",
        productImage: "/images/image.png",
        tag: "Promo Spesial",
      },
    ],
    []
  );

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
      <div className="relative w-full aspect-video overflow-hidden rounded-md border border-zinc-800 bg-zinc-900 group">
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
                className="flex-shrink-0 w-full h-full relative"
              >
                <img
                  src={slide.url}
                  alt={slide.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-transparent" />

                <div className="absolute bottom-7 left-4 right-14 sm:left-6 sm:right-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
                  <div className="flex flex-col items-start gap-1 min-w-0">
                    <span className="px-2 py-0.5 rounded-sm text-[10px] sm:text-xs font-poppins-medium bg-blue-600 text-white">
                      {slide.tag}
                    </span>
                    <h2 className="text-xs sm:text-lg md:text-xl font-poppins-semi text-white truncate max-w-full">
                      {slide.name}
                    </h2>
                    <span className="text-xs sm:text-sm font-poppins-semi text-blue-400">
                      {formatIDR(slide.price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddFeaturedToCart(slide)}
                    className={`px-3 sm:px-4 h-8 sm:h-9 rounded-md border text-[11px] sm:text-xs font-poppins-semi flex items-center gap-1.5 flex-shrink-0 w-fit transition-colors ${
                      isAdded
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "bg-blue-600 hover:bg-blue-500 border-blue-500 text-white"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Ditambahkan</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>+ Keranjang</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Prev & Next Buttons */}
        <button
          type="button"
          onClick={prevSlide}
          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 bg-zinc-950/80 hover:bg-blue-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-blue-500 rounded-md p-2 transition-colors"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 bg-zinc-950/80 hover:bg-blue-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-blue-500 rounded-md p-2 transition-colors"
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Navigation Dots */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 items-center">
          {slides.map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-sm transition-all duration-300 ${
                activeDotIndex === index
                  ? "bg-blue-500 w-6"
                  : "bg-zinc-500/60 hover:bg-zinc-300 w-2"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 w-full">
          <div className="w-full h-1 bg-zinc-900 overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all"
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
          className="absolute bottom-3.5 right-3.5 bg-zinc-950/80 hover:bg-blue-600 text-zinc-200 hover:text-white border border-zinc-700 rounded-md p-2 transition-colors"
          aria-label="Toggle autoplay"
        >
          {isAutoPlaying ? (
            <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          ) : (
            <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          )}
        </button>
      </div>
    </div>
  );
};

export default ListBanner;
