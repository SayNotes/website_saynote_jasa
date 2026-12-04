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
  useHydrated,
  addToCart,
  pushToast,
  defaultBanners,
  defaultGameAvailability,
  BannerSlide,
} from "@/store/ReduxProvider";
import AppImage, { DARK_BLUR_DATA_URL } from "@/components/Elements/AppImage";
import { useInstantNav } from "@/context/InstantNav";

const PIXEL_BAR_COUNT = 20;

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(num);

const ListBanner: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();
  const reduxBanners = useAppSelector((s) => s.catalog.banners);
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const hydrated = useHydrated();
  const DelaySlide = 5000;

  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const slides: BannerSlide[] = useMemo(() => {
    const base =
      hydrated && reduxBanners.length > 0 ? reduxBanners : defaultBanners;
    const visible = base.filter(
      (b) => (gameAvailability[b.game] || "active") !== "hidden"
    );
    return visible;
  }, [hydrated, reduxBanners, gameAvailability]);

  // Infinite seamless loop (clone slide terakhir di depan & slide pertama di belakang)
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
    const product = reduxProducts.find((p) => p.id === slide.productId);
    const needsChoice =
      product &&
      (product.pricingMode === "variants" || product.pricingMode === "per_unit") &&
      (product.variants?.length || 0) > 0;
    if (product && (needsChoice || (product.hasSlot && product.stock <= 0))) {
      dispatch(
        pushToast({
          message: product.hasSlot && product.stock <= 0
            ? `${product.name} sedang penuh`
            : `Pilih paket ${product.name} di katalog`,
          type: "info",
        })
      );
      if (needsChoice) navigate(`/kategori?c=${encodeURIComponent(product.category)}`);
      return;
    }
    dispatch(
      addToCart({
        id: product?.id ?? slide.productId,
        productId: product?.id ?? slide.productId,
        name: product?.name ?? slide.name,
        game: product?.game ?? slide.game,
        price: product?.price ?? slide.price,
        image: product?.image ?? slide.productImage,
        maxQty: product?.hasSlot && product.stock > 0 ? product.stock : undefined,
      })
    );
    dispatch(
      pushToast({
        message: `${product?.name ?? slide.name} ditambahkan ke keranjang`,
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

  if (slides.length === 0) return null;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="relative w-full flex-1 min-h-[268px] aspect-[16/10] sm:aspect-video lg:aspect-auto overflow-hidden rounded-xl border border-zinc-800/90 bg-[#0a0e12] group">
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
            const linkedProduct = hydrated
              ? reduxProducts.find((p) => p.id === slide.productId)
              : undefined;
            const isSlideUnavailable =
              (gameAvailability[slide.game] || "active") !== "active" ||
              linkedProduct?.availabilityMode === "unavailable" ||
              linkedProduct?.availabilityMode === "hidden" ||
              linkedProduct?.active === false;

            return (
              <div
                key={slide.id}
                className="flex-shrink-0 w-full h-full relative overflow-hidden"
              >
                <AppImage
                  src={bgSrc}
                  alt={slide.name}
                  fill
                  priority={isPrioritySlide}
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 75vw"
                  quality={82}
                  placeholder="blur"
                  blurDataURL={DARK_BLUR_DATA_URL}
                  className={`object-cover object-center ${
                    isSlideUnavailable ? "grayscale opacity-60" : ""
                  }`}
                />

                {/* Scrim sinematik kiri & kiri-bawah agar teks selalu terbaca tajam di atas banner terang sekalipun */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: [
                      "radial-gradient(95% 90% at 0% 100%, rgba(9,9,11,0.96) 0%, rgba(9,9,11,0.82) 44%, rgba(9,9,11,0.32) 72%, rgba(9,9,11,0) 100%)",
                      "linear-gradient(90deg, rgba(9,9,11,0.88) 0%, rgba(9,9,11,0.58) 42%, rgba(9,9,11,0.12) 72%, rgba(9,9,11,0) 100%)",
                      "linear-gradient(0deg, rgba(9,9,11,0.90) 0%, rgba(9,9,11,0.42) 34%, rgba(9,9,11,0) 62%)",
                    ].join(", "),
                  }}
                />

                {/* Konten Kiri Bawah dengan Ruang Aman dari Kontrol Kanan Bawah */}
                <div className="relative z-10 h-full flex flex-col justify-between p-4 sm:p-7 lg:p-9 sm:pb-8 max-w-full sm:max-w-[64%]">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-black/45 backdrop-blur-sm text-[11px] sm:text-xs font-poppins-medium text-white/90">
                      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-brand" />
                      {slide.tag}
                    </span>
                  </div>

                  <div className="space-y-2.5 sm:space-y-3.5 text-left">
                    <div className="space-y-1.5">
                      <h2
                        className="text-lg sm:text-2xl md:text-3xl lg:text-[32px] font-poppins-semi text-white tracking-tight leading-[1.2] line-clamp-2"
                        style={{
                          textShadow: "0 2px 14px rgba(0,0,0,0.9)",
                        }}
                      >
                        {slide.name}
                      </h2>
                      <p
                        className="max-sm:!hidden text-sm text-zinc-200 leading-relaxed line-clamp-2 max-w-md font-poppins-regular"
                        style={{
                          textShadow: "0 1px 8px rgba(0,0,0,0.95)",
                        }}
                      >
                        {slide.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 sm:pt-0.5">
                      <span
                        className="text-[15px] sm:text-xl font-poppins-semi text-white tabular-nums tracking-tight"
                        style={{
                          textShadow: "0 2px 10px rgba(0,0,0,0.9)",
                        }}
                      >
                        {formatIDR(slide.price)}
                      </span>
                      <button
                        type="button"
                        disabled={isSlideUnavailable}
                        onClick={() => {
                          if (!isSlideUnavailable) handleAddFeaturedToCart(slide);
                        }}
                        className={`h-8 sm:h-10 px-3.5 sm:px-5 rounded-lg text-xs sm:text-sm font-poppins-semi inline-flex items-center gap-1.5 sm:gap-2 transition-colors shadow-md ${
                          isSlideUnavailable
                            ? "bg-zinc-900/90 border border-zinc-700 text-zinc-400 cursor-not-allowed"
                            : isAdded
                            ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 backdrop-blur-sm"
                            : "ui-btn-primary !h-8 sm:!h-10"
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
                            <span className="sm:hidden">Tambah</span>
                            <span className="hidden sm:inline">Tambah ke Keranjang</span>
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

        {/* Kapsul Kontrol Terpadu di Pojok Kanan Bawah */}
        <div className="absolute bottom-[26px] right-4 sm:bottom-5 sm:right-5 z-20 flex items-center gap-2 sm:rounded-lg sm:bg-black/55 sm:backdrop-blur-md sm:border sm:border-white/15 sm:px-2.5 sm:py-1.5">
          <div className="flex items-center gap-1.5 sm:pr-1">
            {slides.map((_, index) => (
              <button
                type="button"
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeDotIndex === index
                    ? "bg-brand w-5"
                    : "bg-white/35 hover:bg-white/70 w-1.5"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <span aria-hidden="true" className="hidden sm:block h-3.5 w-px bg-white/15" />

          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={prevSlide}
              className="w-6 h-6 rounded-md hover:bg-brand/20 text-zinc-200 hover:text-brand-light transition-colors flex items-center justify-center"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="w-6 h-6 rounded-md hover:bg-brand/20 text-zinc-200 hover:text-brand-light transition-colors flex items-center justify-center"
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
              className="w-6 h-6 rounded-md hover:bg-brand/20 text-zinc-200 hover:text-brand-light transition-colors flex items-center justify-center"
              aria-label="Next slide"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Loading Bar Tipis Terpisah di Bawah Carousel (20 Blok Fade In–Out Tanpa Glow) */}
      <div
        aria-hidden="true"
        className="w-full flex-none mt-2.5 hidden sm:grid gap-1.5 sm:gap-2 pointer-events-none"
        style={{
          gridTemplateColumns: `repeat(${PIXEL_BAR_COUNT}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: PIXEL_BAR_COUNT }).map((_, idx) => {
          const startMs = Math.round((idx / PIXEL_BAR_COUNT) * (DelaySlide * 0.84));
          const durMs = Math.max(450, DelaySlide - startMs);
          return (
            <span
              key={`${activeDotIndex}-${idx}`}
              className={`h-[3.5px] rounded-[1px] bg-brand ${
                isTabVisible ? "banner-pixel-segment" : "opacity-15"
              }`}
              style={
                isTabVisible
                  ? {
                      animationDelay: `${startMs}ms`,
                      animationDuration: `${durMs}ms`,
                      animationPlayState:
                        !isAutoPlaying || isTransitioning ? "paused" : "running",
                    }
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
};

export default ListBanner;
