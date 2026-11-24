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
import {
  useAppDispatch,
  useAppSelector,
  addToCart,
  pushToast,
  defaultBanners,
  defaultGameAvailability,
  BannerSlide,
} from "@/store/ReduxProvider";
import AppImage, { DARK_BLUR_DATA_URL } from "@/components/Elements/AppImage";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(num);

const ListBanner: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxBanners = useAppSelector((s) => s.catalog.banners);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const [mounted, setMounted] = useState(false);
  const DelaySlide = 5000;

  useEffect(() => {
    setMounted(true);
  }, []);

  const gameAvailability = mounted
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const slides: BannerSlide[] = useMemo(() => {
    const base =
      mounted && reduxBanners.length > 0 ? reduxBanners : defaultBanners;
    const visible = base.filter(
      (b) => (gameAvailability[b.game] || "active") !== "hidden"
    );
    return visible.length > 0 ? visible : base;
  }, [mounted, reduxBanners, gameAvailability]);

  // Mekanisme infinite seamless loop asli (clone slide terakhir di depan & slide pertama di belakang)
  const extendedSlides = useMemo(
    () => [
      { ...slides[slides.length - 1], id: "last" as number | string },
      ...slides,
      { ...slides[0], id: "first" as number | string },
    ],
    [slides]
  );

  const [currentIndex, setCurrentIndex] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [activeDotIndex, setActiveDotIndex] = useState(0);
  const [addedSlideId, setAddedSlideId] = useState<number | null>(null);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    setIsTransitioning(false);
    setCurrentIndex(1);
    setActiveDotIndex(0);
  }, [slides.length]);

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

  const handleAddFeaturedToCart = (slide: Omit<BannerSlide, "id">) => {
    dispatch(
      addToCart({
        id: slide.productId,
        name: slide.name,
        game: slide.game,
        price: slide.price,
        image: slide.productImage,
      })
    );
    dispatch(
      pushToast({
        message: `${slide.name} ditambahkan ke keranjang`,
        type: "success",
      })
    );
    setAddedSlideId(slide.productId);
    setTimeout(() => setAddedSlideId(null), 1200);
  };

  useEffect(() => {
    if (!isAutoPlaying || !isTabVisible) return;
    const interval = setInterval(nextSlide, DelaySlide);
    return () => clearInterval(interval);
  }, [isAutoPlaying, isTabVisible, nextSlide]);

  return (
    <div className="w-full">
      <div className="relative w-full aspect-[16/10] sm:aspect-video overflow-hidden rounded-lg border border-zinc-800/90 bg-[#0b0c10] group">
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
          {extendedSlides.map((slide, slideIdx) => {
            const isAdded = addedSlideId === slide.productId;
            const bgSrc = slide.bannerImage || slide.productImage;
            const isPrioritySlide = slideIdx === 1;
            const isSlideUnavailable =
              (gameAvailability[slide.game] || "active") === "unavailable";

            return (
              <div
                key={slide.id}
                className="flex-shrink-0 w-full h-full relative overflow-hidden"
              >
                {/* Artwork 16:9 Full-Bleed via next/image (AVIF/WebP + LCP Priority) */}
                <AppImage
                  src={bgSrc}
                  alt={slide.name}
                  fill
                  priority={isPrioritySlide}
                  sizes="(max-width: 1024px) 100vw, 75vw"
                  quality={82}
                  placeholder="blur"
                  blurDataURL={DARK_BLUR_DATA_URL}
                  className={`object-cover object-center ${
                    isSlideUnavailable ? "grayscale opacity-60" : ""
                  }`}
                />

                {/* Scrim kiri & bawah yang lembut agar artwork kanan tetap bersinar penuh */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/90 via-[#09090b]/45 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/85 via-transparent to-transparent" />

                {/* Konten Kiri Bawah yang Rapi & Tidak Tertimpa Panah */}
                <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-8 md:p-10 pb-12 sm:pb-14 max-w-[90%] sm:max-w-[62%]">
                  <div>
                    <span className="inline-flex items-center px-3 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/15 text-xs font-poppins-medium text-zinc-100 tracking-wide">
                      {slide.tag}
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <h2 className="text-2xl sm:text-3xl md:text-[34px] font-poppins-semi text-white tracking-tight leading-[1.12] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                        {slide.name}
                      </h2>
                      <p className="text-xs sm:text-sm md:text-[15px] text-zinc-200/90 leading-relaxed line-clamp-2 max-w-lg drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                        {slide.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3.5 pt-1">
                      <span className="text-lg sm:text-xl font-poppins-semi text-white tabular-nums tracking-tight drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                        {formatIDR(slide.price)}
                      </span>
                      <button
                        type="button"
                        disabled={isSlideUnavailable}
                        onClick={() => {
                          if (!isSlideUnavailable) handleAddFeaturedToCart(slide);
                        }}
                        className={`h-10 px-4 sm:px-5 rounded-md text-xs sm:text-sm font-poppins-semi inline-flex items-center gap-2 transition-colors shadow-md ${
                          isSlideUnavailable
                            ? "bg-zinc-900/90 border border-zinc-700 text-zinc-400 cursor-not-allowed"
                            : isAdded
                            ? "bg-emerald-500 text-zinc-950"
                            : "bg-zinc-100 hover:bg-white text-zinc-950"
                        }`}
                      >
                        {isSlideUnavailable ? (
                          <span>Layanan Tutup</span>
                        ) : isAdded ? (
                          <>
                            <Check className="w-4 h-4" weight="bold" />
                            <span>Ditambahkan</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4" />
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

        {/* Bar Kontrol Kompak di Pojok Kanan Bawah (Prev, Play/Pause, Next) */}
        <div className="absolute bottom-3.5 right-4 sm:bottom-4 sm:right-5 z-20 flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 mr-2">
            {slides.map((_, index) => (
              <button
                type="button"
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeDotIndex === index
                    ? "bg-white w-6"
                    : "bg-white/35 hover:bg-white/70 w-1.5"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={prevSlide}
            className="w-8 h-8 rounded-md bg-black/55 backdrop-blur-md hover:bg-white text-zinc-200 hover:text-zinc-950 border border-white/15 transition-colors flex items-center justify-center"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="w-8 h-8 rounded-md bg-black/55 backdrop-blur-md hover:bg-white text-zinc-200 hover:text-zinc-950 border border-white/15 transition-colors flex items-center justify-center"
            aria-label="Toggle autoplay"
          >
            {isAutoPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="w-8 h-8 rounded-md bg-black/55 backdrop-blur-md hover:bg-white text-zinc-200 hover:text-zinc-950 border border-white/15 transition-colors flex items-center justify-center"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Bar Tipis di Bawah (Pure GPU CSS Transform, 0 Re-render) */}
        <div className="absolute bottom-0 left-0 w-full z-20">
          <div className="w-full h-[2px] bg-white/10 overflow-hidden">
            {isAutoPlaying && isTabVisible && (
              <div
                key={`prog-${activeDotIndex}-${currentIndex}`}
                className="h-full w-full bg-white/90 banner-progress-bar"
                style={{
                  animationDuration: `${DelaySlide}ms`,
                  animationPlayState: isTransitioning ? "paused" : "running",
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListBanner;
