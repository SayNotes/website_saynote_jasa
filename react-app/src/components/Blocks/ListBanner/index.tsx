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
    () =>
      slides.length > 0
        ? [
            {
              ...slides[slides.length - 1],
              bannerId: slides[slides.length - 1].id,
              id: "last" as number | string,
            },
            ...slides.map((s) => ({ ...s, bannerId: s.id })),
            {
              ...slides[0],
              bannerId: slides[0].id,
              id: "first" as number | string,
            },
          ]
        : [],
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
      .getElementById("katalog-layanan")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAddFeaturedToCart = (
    slide: Omit<BannerSlide, "id"> & { bannerId: number }
  ) => {
    const product = slide.productId
      ? reduxProducts.find((p) => p.id === slide.productId)
      : undefined;
    // Banner non-produk: jika punya harga > 0 bisa langsung ditambah ke keranjang;
    // hanya banner tanpa harga (Rp 0) yang diarahkan ke katalog.
    if (!product) {
      if (slide.price > 0 && slide.bannerId > 0) {
        dispatch(
          addToCart({
            id: 9000000 + slide.bannerId,
            bannerId: slide.bannerId,
            name: slide.name,
            game: slide.game,
            price: slide.price,
            image: slide.productImage || slide.bannerImage || "/images/default.jpg",
          })
        );
        dispatch(
          pushToast({
            message: `${slide.name} ditambahkan ke keranjang`,
            type: "success",
          })
        );
        setAddedSlideId(slide.bannerId);
        setTimeout(() => setAddedSlideId(null), 1200);
        return;
      }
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
    setAddedSlideId(slide.bannerId);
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
            const isAdded = addedSlideId === slide.bannerId;
            const bgSrc = slide.bannerImage || slide.productImage;
            const isPrioritySlide = slideIdx === 1;
            // Hanya slide aktif & tetangganya yang dimuat segera; sisanya lazy
            const isNearActive = Math.abs(slideIdx - currentIndex) <= 1;
            const linkedProduct = hydrated
              ? reduxProducts.find((p) => p.id === slide.productId)
              : undefined;
            // Slide info-only: tidak tertaut produk DAN tidak punya harga (> 0 bisa masuk keranjang)
            const isEventSlide =
              (!slide.productId || (hydrated && !linkedProduct)) &&
              slide.price <= 0;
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
                  loading={isPrioritySlide || isNearActive ? "eager" : "lazy"}
                  sizes="(max-width: 1024px) 100vw, 75vw"
                  quality={82}
                  placeholder="blur"
                  blurDataURL={DARK_BLUR_DATA_URL}
                  className={`object-cover object-center ${
                    isSlideUnavailable ? "saturate-[0.35] brightness-75" : ""
                  }`}
                />

                {/* Scrim: gelap halus di kiri-bawah agar teks terbaca, sisa gambar tetap terang */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: [
                      "linear-gradient(0deg, rgba(5,10,13,0.94) 0%, rgba(5,10,13,0.6) 32%, rgba(5,10,13,0) 64%)",
                      "linear-gradient(90deg, rgba(5,10,13,0.7) 0%, rgba(5,10,13,0.25) 45%, rgba(5,10,13,0) 70%)",
                    ].join(", "),
                  }}
                />

                {/* Label kiri-atas */}
                <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-6 z-10 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#f3cf6a] border-2 border-[#06222c] text-[10px] sm:text-[11px] font-poppins-semi text-[#06222c] -rotate-2 shadow-[0_2px_0_0_#06222c]">
                    <span aria-hidden="true" className="inline-block w-2 h-2 rotate-45 rounded-[1px] bg-[#06222c]" />
                    {slide.tag}
                  </span>
                  {isSlideUnavailable && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-600 border-2 border-[#06222c] text-[10px] sm:text-[11px] font-poppins-semi text-white shadow-[0_2px_0_0_#06222c]">
                      <LockSimple className="w-3 h-3" weight="bold" />
                      Sedang tutup
                    </span>
                  )}
                </div>

                {/* Teks langsung di atas gambar, kiri-bawah */}
                <div className="absolute left-4 right-4 bottom-4 sm:left-6 sm:right-auto sm:bottom-6 lg:left-8 lg:bottom-8 z-10 sm:max-w-[60%] text-left">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 border border-white/15 pl-1.5 pr-2.5 py-0.5 text-[10px] sm:text-[11px] font-poppins-medium text-white/85">
                    <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#7ddcf3]" />
                    {slide.game}
                  </span>
                  <h2
                    className="mt-2 text-base sm:text-2xl lg:text-[26px] font-poppins-semi text-white tracking-tight leading-[1.2] line-clamp-2"
                    style={{ textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}
                  >
                    {slide.name}
                  </h2>
                  {slide.subtitle && (
                    <p className="max-sm:!hidden mt-1.5 text-xs lg:text-[13px] text-white/70 leading-relaxed line-clamp-2 max-w-md">
                      {slide.subtitle}
                    </p>
                  )}

                  <div className="mt-3 sm:mt-4 flex items-center gap-3.5 sm:gap-4">
                    <button
                      type="button"
                      disabled={isSlideUnavailable}
                      onClick={() => {
                        if (!isSlideUnavailable) handleAddFeaturedToCart(slide);
                      }}
                      className={`h-9 sm:h-10 px-3.5 sm:px-4 text-xs sm:text-[13px] inline-flex items-center gap-1.5 flex-shrink-0 ${
                        isSlideUnavailable
                          ? "rounded-xl border-2 border-white/20 bg-black/30 text-white/60 cursor-not-allowed font-poppins-medium"
                          : isAdded
                          ? "rounded-xl border-2 border-[#06222c] bg-[#f3cf6a] text-[#06222c] font-poppins-semi"
                          : "ui-btn-primary !h-9 sm:!h-10"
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
                    {showPrice && (
                      <p className="leading-tight">
                        <span className="block text-[10px] text-white/60">
                          {slideNeedsChoice ? "Mulai dari" : "Harga"}
                        </span>
                        <span
                          className="font-price text-sm sm:text-lg text-white"
                          style={{ textShadow: "0 1px 10px rgba(0,0,0,0.6)" }}
                        >
                          {formatIDR(slideMinPrice)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {pickerProduct && (
        <Product
          key={pickerProduct.id}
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

      {/* Bar slide minimal: garis tipis per slide (terisi saat diputar) + kontrol kecil */}
      <div className="flex-none mt-2.5 flex items-center gap-3">
        <div
          role="tablist"
          aria-label="Pilih slide banner"
          className="flex-1 min-w-0 flex items-center gap-1.5"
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
                title={s.name}
                onClick={() => goToSlide(index)}
                className="group flex-1 py-2"
              >
                <span
                  aria-hidden="true"
                  className={`block h-[3px] rounded-full overflow-hidden transition-colors ${
                    active ? "bg-zinc-700" : "bg-zinc-800 group-hover:bg-zinc-600"
                  }`}
                >
                  {active && (
                    <span
                      key={`${index}-${activeDotIndex}-${running ? "run" : "hold"}`}
                      className={`block h-full rounded-full bg-brand ${
                        // Saat dijeda, garis aktif tampil penuh agar slide aktif tetap jelas
                        running ? "banner-progress" : "w-full"
                      }`}
                      style={running ? { animationDuration: `${DelaySlide}ms` } : undefined}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-0.5 text-zinc-500">
          <span className="font-price text-[11px] tabular-nums mr-1.5" aria-live="polite">
            {String(activeDotIndex + 1).padStart(2, "0")}
            <span className="text-zinc-700"> / {String(slides.length).padStart(2, "0")}</span>
          </span>
          <button
            type="button"
            onClick={prevSlide}
            className="w-7 h-7 rounded-lg hover:bg-zinc-900 hover:text-fg transition-colors flex items-center justify-center"
            aria-label="Slide sebelumnya"
          >
            <ChevronLeft className="h-3.5 w-3.5" weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className="w-7 h-7 rounded-lg hover:bg-zinc-900 hover:text-fg transition-colors flex items-center justify-center"
            aria-label={isAutoPlaying ? "Jeda putar otomatis" : "Lanjutkan putar otomatis"}
          >
            {isAutoPlaying ? (
              <Pause className="h-3.5 w-3.5" weight="fill" />
            ) : (
              <Play className="h-3.5 w-3.5" weight="fill" />
            )}
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="w-7 h-7 rounded-lg hover:bg-zinc-900 hover:text-fg transition-colors flex items-center justify-center"
            aria-label="Slide berikutnya"
          >
            <ChevronRight className="h-3.5 w-3.5" weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ListBanner;
