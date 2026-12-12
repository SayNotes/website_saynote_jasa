"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Play,
  Pause,
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  ShoppingCart,
  Check,
  ListChecks,
  SquaresFour,
  LockSimple,
} from "@phosphor-icons/react/dist/ssr";
import Product from "@/components/Blocks/ListProduct/Product";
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

const GAME_SHORT: Record<string, string> = {
  "Wuthering Waves": "WuWa",
  "Genshin Impact": "Genshin",
  "Honkai Star Rail": "HSR",
  "Arknights: Endfield": "Endfield",
};

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(num);

const ListBanner: React.FC = () => {
  const dispatch = useAppDispatch();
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

  // Produk banner yang punya pilihan paket: modal pilih paket dibuka langsung di sini
  const [pickerProductId, setPickerProductId] = useState<number | null>(null);
  const pickerProduct = useMemo(
    () =>
      pickerProductId === null
        ? undefined
        : reduxProducts.find((p) => p.id === pickerProductId),
    [pickerProductId, reduxProducts]
  );

  // Slide event/info (tanpa produk): arahkan ke katalog di bawah banner
  const scrollToCatalog = () => {
    document
      .getElementById("katalog")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddFeaturedToCart = (slide: Omit<BannerSlide, "id">) => {
    const product = slide.productId
      ? reduxProducts.find((p) => p.id === slide.productId)
      : undefined;
    // Jangan pernah memasukkan item "palsu" ke keranjang: tanpa produk = slide event
    if (!product) {
      scrollToCatalog();
      return;
    }
    const needsChoice =
      product &&
      (product.pricingMode === "variants" || product.pricingMode === "per_unit") &&
      (product.variants?.length || 0) > 0;
    if (product && product.hasSlot && product.stock <= 0) {
      dispatch(pushToast({ message: `${product.name} sedang penuh`, type: "info" }));
      return;
    }
    if (product && needsChoice) {
      setIsAutoPlaying(false); // jangan geser slide saat pengguna memilih paket
      setPickerProductId(product.id);
      return;
    }
    dispatch(
      addToCart({
        id: product.id,
        productId: product.id,
        name: product.name,
        game: product.game,
        price: product.price,
        image: product.image,
        maxQty: product.hasSlot && product.stock > 0 ? product.stock : undefined,
      })
    );
    dispatch(
      pushToast({
        message: `${product.name} ditambahkan ke keranjang`,
        type: "success",
      })
    );
    setAddedSlideId(slide.productId);
    setTimeout(() => setAddedSlideId(null), 1200);
  };

  // Timer dimulai ulang tiap slide berganti (termasuk klik manual),
  // sehingga bar progres di bawah selalu sinkron dengan pergantian slide.
  useEffect(() => {
    if (!isAutoPlaying || !isTabVisible) return;
    const timer = setTimeout(nextSlide, DelaySlide);
    return () => clearTimeout(timer);
  }, [isAutoPlaying, isTabVisible, nextSlide, activeDotIndex]);

  if (slides.length === 0) return null;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="relative w-full flex-1 min-h-[268px] aspect-[16/10] sm:aspect-video lg:aspect-auto overflow-hidden rounded-2xl border-2 border-line bg-sunken group shadow-[0_5px_0_0_var(--shadow-hard)]">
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
            // Slide event: tidak tertaut produk (atau produknya sudah dihapus)
            const isEventSlide =
              !slide.productId || (hydrated && !linkedProduct);
            const slideNeedsChoice =
              !!linkedProduct &&
              (linkedProduct.pricingMode === "variants" ||
                linkedProduct.pricingMode === "per_unit") &&
              (linkedProduct.variants?.length || 0) > 0;
            // Harga selalu dari produk terkini; harga di banner hanya cadangan
            const variantPrices = (linkedProduct?.variants || [])
              .map((v) => v.price)
              .filter((pr) => pr > 0);
            const slideMinPrice = linkedProduct
              ? slideNeedsChoice && variantPrices.length > 0
                ? Math.min(...variantPrices)
                : linkedProduct.price
              : slide.price;
            const showPrice = slideMinPrice > 0;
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
                    isSlideUnavailable ? "saturate-[0.35] brightness-75" : ""
                  }`}
                />

                {/* Scrim lembut: gambar tetap hidup, area teks di kiri-bawah tetap terbaca */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: [
                      "linear-gradient(0deg, rgba(6,14,18,0.92) 0%, rgba(6,14,18,0.55) 30%, rgba(6,14,18,0) 58%)",
                      "linear-gradient(90deg, rgba(6,14,18,0.55) 0%, rgba(6,14,18,0) 55%)",
                    ].join(", "),
                  }}
                />

                {/* Label kiri-atas */}
                <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 z-10 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f3cf6a] border-2 border-[#06222c] text-[11px] sm:text-xs font-poppins-semi text-[#06222c] -rotate-2 shadow-[0_2px_0_0_#06222c]">
                    <span aria-hidden="true" className="inline-block w-2 h-2 rotate-45 rounded-[1px] bg-[#06222c]" />
                    {slide.tag}
                  </span>
                  {isSlideUnavailable && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-600 border-2 border-[#06222c] text-[11px] sm:text-xs font-poppins-semi text-white shadow-[0_2px_0_0_#06222c]">
                      <LockSimple className="w-3 h-3" weight="bold" />
                      Sedang tutup
                    </span>
                  )}
                </div>

                {/* Kartu info kiri-bawah */}
                <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-5 sm:bottom-5 z-10 sm:max-w-[min(560px,62%)]">
                  <div className="rounded-2xl border-2 border-white/10 bg-[#06141a]/75 backdrop-blur-md p-3.5 sm:p-5 text-left shadow-[0_6px_0_0_rgba(0,0,0,0.35)]">
                    <p className="text-[10px] sm:text-[11px] font-poppins-semi uppercase tracking-[0.18em] text-[#7ddcf3]/90">
                      {slide.game}
                    </p>
                    <h2 className="mt-1 text-base sm:text-2xl lg:text-[28px] font-poppins-semi text-white tracking-tight leading-[1.2] line-clamp-2">
                      {slide.name}
                    </h2>
                    {slide.subtitle && (
                      <p className="max-sm:!hidden mt-1.5 text-sm text-white/75 leading-relaxed line-clamp-2">
                        {slide.subtitle}
                      </p>
                    )}

                    <div className="mt-3 sm:mt-4 flex items-center justify-between sm:justify-start gap-3">
                      {showPrice && (
                        <div className="leading-tight">
                          <p className="text-[10px] sm:text-[11px] text-white/55 font-poppins-medium">
                            {slideNeedsChoice ? "Mulai dari" : "Harga"}
                          </p>
                          <p className="font-price text-lg sm:text-2xl text-[#7ddcf3]">
                            {formatIDR(slideMinPrice)}
                          </p>
                        </div>
                      )}
                      {showPrice && (
                        <span aria-hidden="true" className="hidden sm:block self-stretch w-px bg-white/10" />
                      )}
                      <button
                        type="button"
                        disabled={isSlideUnavailable}
                        onClick={() => {
                          if (!isSlideUnavailable) handleAddFeaturedToCart(slide);
                        }}
                        className={`h-10 sm:h-11 px-4 sm:px-5 text-xs sm:text-sm inline-flex items-center gap-1.5 sm:gap-2 flex-shrink-0 ${
                          isSlideUnavailable
                            ? "rounded-xl border-2 border-white/15 bg-white/5 text-white/55 cursor-not-allowed font-poppins-medium"
                            : isAdded
                            ? "rounded-xl border-2 border-[#06222c] bg-[#f3cf6a] text-[#06222c] font-poppins-semi"
                            : "ui-btn-primary !h-10 sm:!h-11"
                        }`}
                      >
                        {isSlideUnavailable ? (
                          <>
                            <LockSimple className="w-4 h-4" />
                            <span>Belum bisa dipesan</span>
                          </>
                        ) : isEventSlide ? (
                          <>
                            <SquaresFour className="w-4 h-4" />
                            <span>Lihat Katalog</span>
                          </>
                        ) : isAdded ? (
                          <>
                            <Check className="w-4 h-4" weight="bold" />
                            <span>Ditambahkan</span>
                          </>
                        ) : slideNeedsChoice ? (
                          <>
                            <ListChecks className="w-4 h-4" />
                            <span>Pilih Paket</span>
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

      </div>

      {pickerProduct && (
        <Product
          modalOnly
          open
          onClose={() => setPickerProductId(null)}
          id={pickerProduct.id}
          game={pickerProduct.game}
          category={pickerProduct.category}
          image={pickerProduct.image}
          price={pickerProduct.price}
          pricingMode={pickerProduct.pricingMode}
          allowMultiSelect={pickerProduct.allowMultiSelect}
          unitLabel={pickerProduct.unitLabel}
          minQty={pickerProduct.minQty}
          variants={pickerProduct.variants}
          hasEstimatedTime={
            typeof pickerProduct.hasEstimatedTime === "boolean"
              ? pickerProduct.hasEstimatedTime
              : true
          }
          estimatedTime={pickerProduct.estimatedTime}
          hasSlot={pickerProduct.hasSlot}
          stock={pickerProduct.stock}
          hasDetail={pickerProduct.hasDetail}
          detailInfo={pickerProduct.detailInfo}
        >
          {pickerProduct.name}
        </Product>
      )}

      {/* Bar slide: tab per slide dengan progres putar otomatis + kontrol */}
      <div className="flex-none mt-3 flex items-stretch gap-2">
        <div
          role="tablist"
          aria-label="Pilih slide banner"
          className="flex-1 min-w-0 grid gap-1.5 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }}
        >
          {slides.map((s, index) => {
            const active = activeDotIndex === index;
            const running = isAutoPlaying && isTabVisible && !isTransitioning;
            return (
              <button
                type="button"
                role="tab"
                key={s.id}
                aria-selected={active}
                aria-label={`Slide ${index + 1}: ${s.name}`}
                onClick={() => goToSlide(index)}
                className={`group relative min-w-0 text-left transition-[border-color,background-color] duration-150 max-sm:py-2.5 sm:rounded-xl sm:border-2 sm:px-3 sm:pt-2 sm:pb-3 ${
                  active
                    ? "sm:border-brand/70 sm:bg-card sm:shadow-[0_3px_0_0_#1b7f9b]"
                    : "sm:border-line sm:bg-card/60 sm:hover:border-line-strong"
                }`}
              >
                <span className="hidden sm:block text-[10px] font-poppins-semi uppercase tracking-[0.14em] text-zinc-500 truncate">
                  {GAME_SHORT[s.game] || s.game}
                </span>
                <span
                  className={`hidden sm:block text-xs font-poppins-semi truncate ${
                    active ? "text-fg" : "text-zinc-400 group-hover:text-zinc-200"
                  }`}
                >
                  {s.tag || s.name}
                </span>
                {/* Track progres */}
                <span
                  aria-hidden="true"
                  className="block sm:absolute sm:left-3 sm:right-3 sm:bottom-1.5 h-1 rounded-full bg-zinc-800 overflow-hidden"
                >
                  {active && (
                    <span
                      key={`${index}-${activeDotIndex}`}
                      className="block h-full rounded-full bg-brand banner-progress"
                      style={{
                        animationDuration: `${DelaySlide}ms`,
                        animationPlayState: running ? "running" : "paused",
                      }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={prevSlide}
            className="nav-icon-btn w-9"
            aria-label="Slide sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="nav-icon-btn w-9"
            aria-label={isAutoPlaying ? "Jeda putar otomatis" : "Lanjutkan putar otomatis"}
          >
            {isAutoPlaying ? (
              <Pause className="h-4 w-4" weight="fill" />
            ) : (
              <Play className="h-4 w-4" weight="fill" />
            )}
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="nav-icon-btn w-9"
            aria-label="Slide berikutnya"
          >
            <ChevronRight className="h-4 w-4" weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ListBanner;
