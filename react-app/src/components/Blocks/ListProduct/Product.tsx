"use client";

import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import ImageCart from "@/components/Elements/ImageCart";
import AppImage from "@/components/Elements/AppImage";
import ButtonFit from "@/components/Elements/ButtonFit";
import ProductPrice from "./ProductPrice";
import DetailInfoView from "./DetailInfoView";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  addToCart,
  pushToast,
  defaultGameAvailability,
  defaultManagedProducts,
} from "@/store/ReduxProvider";
import type { ProductPricingMode, ProductVariant } from "@/data/products";
import type { PrerequisiteOpenTarget } from "@/data/prerequisiteLinks";
import {
  ArrowLeft,
  Check,
  Info,
  ShoppingBag,
  WarningCircle,
  X,
  ListChecks,
  Calculator,
  MagnifyingGlass,
} from "@phosphor-icons/react/dist/ssr";

const SLOT_FULL_MESSAGE =
  "Maaf slot penuh, silakan kembali lagi, good luck kak!";

interface ProductProps {
  id: number;
  game: string;
  category?: string;
  children: string;
  image: string;
  price: number;
  pricingMode?: ProductPricingMode;
  allowMultiSelect?: boolean;
  unitLabel?: string;
  minQty?: number;
  variants?: ProductVariant[];
  hasEstimatedTime?: boolean;
  estimatedTime?: string;
  hasSlot?: boolean;
  stock?: number;
  hasDetail?: boolean;
  detailInfo?: string;
  isUnavailable?: boolean;
  fullWidth?: boolean;
  /** Hanya tampilkan modal pilih paket (tanpa kartu), dikendalikan dari luar — dipakai banner. */
  modalOnly?: boolean;
  open?: boolean;
  onClose?: () => void;
  /** Dipakai saat modal dibuka dari tautan prasyarat produk lain. */
  initialVariantIds?: string[];
  initialSearch?: string;
  backLabel?: string;
  onBack?: () => void;
}

const GAME_SHORT: Record<string, string> = {
  "Wuthering Waves": "WuWa",
  "Genshin Impact": "Genshin",
  "Honkai Star Rail": "HSR",
  "Arknights: Endfield": "Endfield",
};

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const renderChecklistOrText = (text: string) => {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasChecklist = lines.some((l) => l.startsWith("✔️") || l.startsWith("❌"));

  if (!hasChecklist) {
    return (
      <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-line">
        {text}
      </p>
    );
  }

  const excluded = lines
    .filter((l) => l.startsWith("❌"))
    .map((l) => l.replace(/^❌\s*/, ""));
  return (
    <div className="mt-1">
    <ul className="space-y-1.5">
      {lines.filter((l) => !l.startsWith("❌")).map((line, i) => {
        const isYes = line.startsWith("✔️");
        const isNo = line.startsWith("❌");
        const clean = line.replace(/^(✔️|❌)\s*/, "");
        return (
          <li
            key={i}
            className={`flex items-start gap-2 text-xs leading-snug ${
              isNo ? "text-zinc-500 line-through decoration-zinc-700" : "text-zinc-200"
            }`}
          >
            {isYes ? (
              <Check
                className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5"
                weight="bold"
              />
            ) : isNo ? (
              <X
                className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0 mt-0.5"
                weight="bold"
              />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 mt-1.5 flex-shrink-0" />
            )}
            <span>{clean}</span>
          </li>
        );
      })}
    </ul>
    {excluded.length > 0 && (
      <p className="mt-2 text-[11px] text-zinc-500 leading-relaxed">
        Tidak termasuk: {excluded.join(", ")}
      </p>
    )}
    </div>
  );
};

const Product: React.FC<ProductProps> = ({
  id,
  game,
  category,
  children,
  image,
  price,
  pricingMode = "fixed",
  allowMultiSelect = false,
  unitLabel = "Item",
  minQty = 1,
  variants = [],
  hasEstimatedTime = true,
  estimatedTime,
  hasSlot = false,
  stock,
  hasDetail = false,
  detailInfo,
  isUnavailable = false,
  fullWidth = false,
  modalOnly = false,
  open = false,
  onClose,
  initialVariantIds,
  initialSearch,
  backLabel,
  onBack,
}) => {
  const dispatch = useAppDispatch();
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const hydrated = useHydrated();
  const [added, setAdded] = useState(false);
  const [internalShowModal, setInternalShowModal] = useState(false);
  const [linkedTarget, setLinkedTarget] =
    useState<PrerequisiteOpenTarget | null>(null);
  // Mode modalOnly: tampil/tutup dikendalikan induk lewat open & onClose
  const showModal = modalOnly ? open : internalShowModal;
  const setShowModal = (next: boolean) => {
    if (!next) setLinkedTarget(null);
    if (modalOnly) {
      if (!next) onClose?.();
    } else {
      setInternalShowModal(next);
    }
  };

  const catalogProducts = hydrated ? reduxProducts : defaultManagedProducts;
  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  const linkedProduct = useMemo(() => {
    if (!linkedTarget) return null;
    return catalogProducts.find((p) => p.id === linkedTarget.productId) || null;
  }, [linkedTarget, catalogProducts]);

  const linkedIsUnavailable = useMemo(() => {
    if (!linkedProduct) return false;
    return (
      (gameAvailability[linkedProduct.game] || "active") === "unavailable" ||
      linkedProduct.availabilityMode === "unavailable"
    );
  }, [linkedProduct, gameAvailability]);

  // Kunci scroll body hanya pada modal akar (bukan modal anak bertumpuk)
  useEffect(() => {
    if (!showModal || onBack) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showModal, onBack]);

  // Escape menutup modal paling atas (atau kembali ke produk sebelumnya jika modal anak)
  useEffect(() => {
    if (!showModal || linkedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (onBack) {
          onBack();
        } else {
          setShowModal(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showModal, linkedProduct, onBack]);

  const hasVariants =
    (pricingMode === "variants" || pricingMode === "per_unit") &&
    variants.length > 0;
  const isPerUnit = pricingMode === "per_unit";

  // State pilihan varian di modal
  const [selectedVariantIds, setSelectedVariantIds] = useState<string[]>(() => {
    if (initialVariantIds && initialVariantIds.length > 0) {
      const valid = initialVariantIds.filter((vid) =>
        variants.some((v) => v.id === vid)
      );
      if (valid.length > 0) return valid;
    }
    return variants.length > 0 ? [variants[0].id] : [];
  });
  const [unitQty, setUnitQty] = useState<number>(
    isPerUnit ? Math.max(minQty, price >= 500 ? 5 : 100) : Math.max(1, minQty)
  );
  const [variantSearch, setVariantSearch] = useState(initialSearch || "");

  const isOutOfStock = hasSlot && typeof stock === "number" && stock <= 0;
  const canOpenModal =
    hasVariants || Boolean(hasDetail && detailInfo && detailInfo.trim());

  const displayMinPrice = useMemo(() => {
    if (hasVariants) {
      const prices = variants.map((v) => v.price).filter((p) => p > 0);
      return prices.length > 0 ? Math.min(...prices) : price;
    }
    return price;
  }, [hasVariants, variants, price]);

  const activeSingleVariant = useMemo(() => {
    if (!variants.length) return null;
    return (
      variants.find((v) => v.id === selectedVariantIds[0]) || variants[0]
    );
  }, [variants, selectedVariantIds]);

  const isSmallStepUnit = isPerUnit && (activeSingleVariant?.price ?? price) >= 500;
  const unitStep = isSmallStepUnit ? 1 : 10;
  const unitPresets = isSmallStepUnit ? [1, 5, 10, 20, 50] : [50, 100, 168, 250];

  const selectedVariants = useMemo(() => {
    if (!hasVariants) return [];
    if (allowMultiSelect && !isPerUnit) {
      return variants.filter((v) => selectedVariantIds.includes(v.id));
    }
    return activeSingleVariant ? [activeSingleVariant] : [];
  }, [hasVariants, allowMultiSelect, isPerUnit, variants, selectedVariantIds, activeSingleVariant]);

  const modalSubtotal = useMemo(() => {
    if (isPerUnit && activeSingleVariant) {
      return activeSingleVariant.price * Math.max(minQty, unitQty || minQty);
    }
    if (hasVariants) {
      return selectedVariants.reduce((sum, v) => sum + v.price, 0);
    }
    return price;
  }, [isPerUnit, activeSingleVariant, unitQty, minQty, hasVariants, selectedVariants, price]);

  const openModal = () => {
    if (variants.length > 0 && selectedVariantIds.length === 0) {
      setSelectedVariantIds([variants[0].id]);
    }
    setVariantSearch("");
    setShowModal(true);
  };

  const toggleVariantSelection = (variantId: string) => {
    if (allowMultiSelect && !isPerUnit) {
      setSelectedVariantIds((prev) =>
        prev.includes(variantId)
          ? prev.filter((item) => item !== variantId)
          : [...prev, variantId]
      );
    } else {
      setSelectedVariantIds([variantId]);
    }
  };

  const handleDirectAdd = () => {
    if (isUnavailable) {
      if (canOpenModal) openModal();
      return;
    }
    if (isOutOfStock) {
      if (canOpenModal) {
        openModal();
      } else {
        dispatch(pushToast({ message: SLOT_FULL_MESSAGE, type: "info" }));
      }
      return;
    }
    if (hasVariants) {
      openModal();
      return;
    }
    dispatch(
      addToCart({
        id,
        productId: id,
        name: children,
        game,
        price,
        image,
        qty: 1,
        maxQty: hasSlot && typeof stock === "number" && stock > 0 ? stock : undefined,
      })
    );
    dispatch(
      pushToast({
        message: `${children} ditambahkan ke keranjang`,
        type: "success",
      })
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  const handleConfirmModalAdd = () => {
    if (isUnavailable) return;
    if (isOutOfStock) {
      dispatch(pushToast({ message: SLOT_FULL_MESSAGE, type: "info" }));
      return;
    }

    if (!hasVariants) {
      handleDirectAdd();
      if (onBack) {
        onBack();
      } else {
        setShowModal(false);
      }
      return;
    }

    if (isPerUnit && activeSingleVariant) {
      const safeQty = Math.max(minQty, Number(unitQty) || minQty);
      const variantIdx = variants.findIndex((v) => v.id === activeSingleVariant.id);
      const cartLineId = id * 1000 + (variantIdx >= 0 ? variantIdx + 1 : 1);
      const uLabel = activeSingleVariant.unitLabel || unitLabel || "Item";
      dispatch(
        addToCart({
          id: cartLineId,
          productId: id,
          variantId: activeSingleVariant.id,
          name: `${children} — ${activeSingleVariant.label}`,
          game,
          price: activeSingleVariant.price,
          image: activeSingleVariant.image || image,
          qty: safeQty,
          unitLabel: uLabel,
          minQty: minQty > 1 ? minQty : undefined,
          maxQty: hasSlot && typeof stock === "number" && stock > 0 ? stock : undefined,
        })
      );
      dispatch(
        pushToast({
          message: `${safeQty} ${uLabel} ${activeSingleVariant.label} ditambahkan ke keranjang`,
          type: "success",
        })
      );
      if (onBack) {
        onBack();
      } else {
        setShowModal(false);
      }
      setAdded(true);
      setTimeout(() => setAdded(false), 1100);
      return;
    }

    if (selectedVariants.length === 0) {
      dispatch(
        pushToast({ message: "Pilih minimal 1 paket terlebih dahulu", type: "error" })
      );
      return;
    }

    selectedVariants.forEach((v) => {
      const variantIdx = variants.findIndex((item) => item.id === v.id);
      const cartLineId = id * 1000 + (variantIdx >= 0 ? variantIdx + 1 : 1);
      dispatch(
        addToCart({
          id: cartLineId,
          productId: id,
          variantId: v.id,
          name: `${children} — ${v.label}`,
          game,
          price: v.price,
          image: v.image || image,
          qty: 1,
          maxQty: hasSlot && typeof stock === "number" && stock > 0 ? stock : undefined,
        })
      );
    });

    dispatch(
      pushToast({
        message:
          selectedVariants.length > 1
            ? `${selectedVariants.length} varian ${children} ditambahkan ke keranjang`
            : `${children} (${selectedVariants[0].label}) ditambahkan ke keranjang`,
        type: "success",
      })
    );
    if (onBack) {
      onBack();
    } else {
      setShowModal(false);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  return (
    <>
      {!modalOnly && (
      <div
        className={`sticker-card flex flex-col p-2 sm:p-3 justify-between gap-2.5 sm:gap-3 ${
          isUnavailable ? "opacity-60" : "sticker-card-hover"
        } ${
          fullWidth ? "w-full" : "flex-shrink-0 snap-start w-[41vw] max-w-[180px] sm:w-52 sm:max-w-none md:w-[224px]"
        }`}
      >
        <div
          className={`flex flex-col gap-2 sm:gap-2.5 ${
            canOpenModal ? "cursor-pointer" : ""
          }`}
          onClick={() => {
            if (canOpenModal) openModal();
          }}
        >
          <div className={`relative rounded-xl overflow-hidden ${isUnavailable ? "grayscale" : ""}`}>
            <ImageCart images={image} alt={`${children} — ${game}`} />
            {hasSlot && typeof stock === "number" && (
              stock > 0 ? (
                <span className="absolute top-1.5 right-1.5 rounded-md bg-ink/85 px-1.5 py-0.5 font-price text-[10px] text-[#f3cf6a]">
                  {stock} slot
                </span>
              ) : !isUnavailable ? (
                <span className="absolute top-1.5 right-1.5 rounded-md bg-ink/90 border border-amber-400/50 px-1.5 py-0.5 font-price text-[10px] text-amber-300">
                  Slot Penuh
                </span>
              ) : null
            )}
            {isUnavailable && (
              <div className="absolute inset-0 bg-black/55 rounded-md" />
            )}
          </div>
          <div className="space-y-1.5 text-left">
            <div className="flex items-center gap-1.5 min-w-0" title={game}>
              <span className="sticker-chip truncate">{GAME_SHORT[game] || game}</span>
              {hasEstimatedTime && estimatedTime && estimatedTime.trim() && (
                <span className="text-[10px] sm:text-[11px] text-zinc-500 truncate">{estimatedTime}</span>
              )}
            </div>
            <h3 className="text-[13px] sm:text-sm font-poppins-semi text-zinc-100 leading-snug line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem]" title={children}>
              {children}
            </h3>
            <div className="pt-0.5 flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1 min-w-0 flex-wrap">
                {hasVariants && (
                  <span className="text-[10px] text-zinc-400 font-poppins-regular flex-shrink-0">
                    Mulai
                  </span>
                )}
                <ProductPrice>{displayMinPrice}</ProductPrice>
                {isPerUnit && (
                  <span className="text-[10px] text-zinc-400 flex-shrink-0">
                    /{unitLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ButtonFit
            onClick={handleDirectAdd}
            classname={`flex-1 h-9 sm:h-10 text-[12px] sm:text-sm flex items-center justify-center gap-1.5 ${
              isUnavailable
                ? "rounded-xl border-2 border-dashed border-zinc-800 text-zinc-500 cursor-not-allowed font-poppins-medium"
                : isOutOfStock
                ? "rounded-xl border-2 border-amber-500/45 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 hover:border-amber-400/70 font-poppins-semi cursor-pointer transition-colors"
                : added
                ? "rounded-xl border-2 border-ink bg-spark text-ink font-poppins-semi"
                : "ui-btn-tonal"
            }`}
          >
            {isUnavailable ? (
              <span>Sedang Tutup</span>
            ) : isOutOfStock ? (
              <>
                <WarningCircle className="w-4 h-4 flex-shrink-0" weight="fill" />
                <span>Slot Penuh</span>
              </>
            ) : added ? (
              <>
                <Check className="w-4 h-4" weight="bold" />
                <span>Ditambahkan</span>
              </>
            ) : hasVariants ? (
              <>
                {isPerUnit ? (
                  <Calculator className="w-4 h-4" />
                ) : (
                  <ListChecks className="w-4 h-4" />
                )}
                <span>{isPerUnit ? "Hitung Harga" : "Pilih Paket"}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Order Joki</span>
              </>
            )}
          </ButtonFit>

          {!hasVariants && canOpenModal && !isUnavailable && (
            <button
              type="button"
              onClick={openModal}
              className="ui-btn-secondary !px-0 h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0 text-zinc-400"
              title="Informasi tambahan produk"
              aria-label={`Detail ${children}`}
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      )}

      {/* Modal Pemilih Varian / Kalkulator Per-Item / Detail Produk (Portal ke body agar bebas clipping) */}
      {showModal &&
        !linkedProduct &&
        canOpenModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => setShowModal(false)}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={children}
            className="bg-card border-2 border-line-strong rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[90dvh] sm:max-h-[88vh] flex flex-col shadow-2xl text-left overflow-hidden animate-sheet-up sm:animate-none"
          >
            <div className="sm:hidden flex justify-center pt-2.5 flex-none" aria-hidden="true">
              <span className="w-10 h-1 rounded-full bg-zinc-700" />
            </div>
            {backLabel && onBack && (
              <div className="px-4 pt-2.5 sm:px-5 sm:pt-3 flex-none">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 text-xs font-poppins-medium text-zinc-400 hover:text-brand transition-colors max-w-full"
                >
                  <ArrowLeft className="w-3.5 h-3.5 flex-shrink-0" weight="bold" />
                  <span className="truncate">Kembali ke {backLabel}</span>
                </button>
              </div>
            )}
            {/* Header Modal */}
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800/70 px-4 pb-3.5 pt-2 sm:p-5 flex-none">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 flex items-center justify-center relative">
                  <AppImage
                    src={(isPerUnit && activeSingleVariant?.image) || image || "/images/sn-mark.png"}
                    alt={children}
                    fill
                    sizes="56px"
                    className={
                      (((isPerUnit && activeSingleVariant?.image) || image || "").includes(
                        "/images/materials/"
                      ) ||
                       ((isPerUnit && activeSingleVariant?.image) || image || "").includes(
                        "/images/emblems"
                      ) ||
                       ((isPerUnit && activeSingleVariant?.image) || image || "").includes(
                        "/images/items"
                      ) ||
                       ((isPerUnit && activeSingleVariant?.image) || image || "").includes(
                        "/images/sn-mark.png"
                      ))
                        ? "object-contain p-1.5"
                        : "object-cover"
                    }
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500 font-poppins-medium truncate">
                    {game}
                    {category ? ` / ${category}` : ""}
                  </p>
                  <h3 className="text-[15px] sm:text-lg font-poppins-semi text-fg leading-snug mt-0.5 line-clamp-2">
                    {children}
                  </h3>
                  {((hasEstimatedTime && estimatedTime && estimatedTime.trim()) || (hasSlot && typeof stock === "number")) && (
                    <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                      {hasEstimatedTime && estimatedTime && estimatedTime.trim() && <span>Est. {estimatedTime}</span>}
                      {hasEstimatedTime && estimatedTime && estimatedTime.trim() && hasSlot && typeof stock === "number" && <span className="text-zinc-600"> · </span>}
                      {hasSlot && typeof stock === "number" && (
                        <span className={stock > 0 ? "text-emerald-400" : "text-amber-400"}>
                          {stock > 0 ? `Sisa ${stock} slot` : "Slot penuh"}
                        </span>
                      )}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 -mr-1.5 rounded-md text-zinc-400 hover:text-fg hover:bg-zinc-900 flex items-center justify-center flex-shrink-0 transition-colors"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Isi Scrollable */}
            <div className="p-4 sm:p-5 overflow-y-auto overscroll-contain space-y-5 flex-1">
              {hasVariants && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-poppins-semi text-zinc-100">
                      {isPerUnit ? "Pilih item" : "Pilih paket"}
                      {allowMultiSelect && !isPerUnit && (
                        <span className="ml-1.5 text-xs font-poppins-regular text-zinc-500">bisa lebih dari 1</span>
                      )}
                    </p>
                    {allowMultiSelect && !isPerUnit && variants.length >= 3 && (
                      variants.length > 15 ? (
                        selectedVariantIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedVariantIds([])}
                            className="text-xs text-zinc-300 hover:text-fg underline underline-offset-2"
                          >
                            Reset ({selectedVariantIds.length})
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedVariantIds(
                              selectedVariantIds.length === variants.length
                                ? []
                                : variants.map((v) => v.id)
                            )
                          }
                          className="text-xs text-zinc-300 hover:text-fg underline underline-offset-2"
                        >
                          {selectedVariantIds.length === variants.length
                            ? "Reset"
                            : "Pilih Semua"}
                        </button>
                      )
                    )}
                  </div>

                  {!isPerUnit && variants.length >= 12 && (
                    <div className="relative">
                      <MagnifyingGlass className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={variantSearch}
                        onChange={(e) => setVariantSearch(e.target.value)}
                        placeholder="Cari nama karakter atau quest..."
                        className="w-full h-9 pl-8 pr-8 text-xs rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
                      />
                      {variantSearch && (
                        <button
                          type="button"
                          onClick={() => setVariantSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                          aria-label="Hapus pencarian varian"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Daftar Varian */}
                  <div
                    className={
                      isPerUnit
                        ? "grid grid-cols-2 sm:grid-cols-3 gap-2"
                        : "space-y-2"
                    }
                  >
                    {variants
                      .filter(
                        (v) =>
                          isPerUnit ||
                          !variantSearch.trim() ||
                          v.label
                            .toLowerCase()
                            .includes(variantSearch.trim().toLowerCase())
                      )
                      .map((v) => {
                      const isSelected = selectedVariantIds.includes(v.id);
                      const uLabel = v.unitLabel || unitLabel || "Item";

                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => toggleVariantSelection(v.id)}
                          className={`w-full text-left rounded-xl border-2 transition-[border-color,background-color,box-shadow] duration-100 ${
                            isPerUnit ? "p-2.5" : "px-3 py-2.5 sm:p-3"
                          } ${
                            isSelected
                              ? "bg-brand/[0.08] border-brand text-fg shadow-[0_3px_0_0_#1b7f9b]"
                              : "bg-zinc-950 border-line text-zinc-300 hover:border-zinc-600"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2.5">
                            <div
                              className={`flex items-center gap-2.5 min-w-0 ${
                                isPerUnit && v.image ? "flex-col text-center w-full gap-1.5" : ""
                              }`}
                            >
                              {!isPerUnit && (
                                <span
                                  className={`w-4 h-4 ${allowMultiSelect ? "rounded" : "rounded-full"} flex items-center justify-center flex-shrink-0 border transition-colors ${
                                    isSelected
                                      ? "bg-brand border-brand text-ink"
                                      : "border-zinc-600 bg-transparent"
                                  }`}
                                >
                                  {isSelected && (
                                    <Check className="w-3 h-3" weight="bold" />
                                  )}
                                </span>
                              )}
                              {v.image && (
                                <div
                                  className={`rounded-md bg-zinc-900/90 border border-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0 relative ${
                                    isPerUnit ? "w-12 h-12 p-1" : "w-9 h-9 p-0.5"
                                  }`}
                                >
                                  <AppImage
                                    src={v.image}
                                    alt={v.label}
                                    fill
                                    sizes={isPerUnit ? "48px" : "36px"}
                                    className="object-contain p-1"
                                  />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div
                                  className={`flex items-center gap-1.5 flex-wrap ${
                                    isPerUnit && v.image ? "justify-center" : ""
                                  }`}
                                >
                                  <span className="text-xs sm:text-sm font-poppins-medium leading-snug">
                                    {v.label}
                                  </span>
                                  {v.badge && (
                                    <span className="text-[10px] px-1.5 py-px rounded bg-spark/10 text-spark-soft font-poppins-medium">
                                      {v.badge}
                                    </span>
                                  )}
                                </div>
                                {isPerUnit && (
                                  <p className="font-price text-[11px] text-zinc-300 mt-0.5">
                                    {formatIDR(v.price)} / {uLabel}
                                  </p>
                                )}
                              </div>
                            </div>

                            {!isPerUnit && (
                              <span className={`font-price text-xs sm:text-sm flex-shrink-0 ${isSelected ? "text-brand" : "text-zinc-100"}`}>
                                {v.maxPrice && v.maxPrice > v.price
                                  ? `${formatIDR(v.price)} – ${formatIDR(v.maxPrice)}`
                                  : formatIDR(v.price)}
                              </span>
                            )}
                          </div>

                          {/* Deskripsi / Checklist Benefit khusus varian terpilih atau single-line */}
                          {!isPerUnit &&
                            v.description &&
                            (isSelected || !v.description.includes("\n")) && (
                              <div className="mt-2.5 pt-2.5 border-t border-zinc-800/70 pl-6">
                                {renderChecklistOrText(v.description)}
                              </div>
                            )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Kalkulator Qty untuk Mode Per-Item */}
              {isPerUnit && activeSingleVariant && (
                <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-poppins-semi text-zinc-100">
                      Jumlah {activeSingleVariant.unitLabel || unitLabel}
                    </label>
                    {minQty > 1 && (
                      <span className="text-xs text-zinc-400 tabular-nums">
                        Min. {minQty} {activeSingleVariant.unitLabel || unitLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setUnitQty((q) => Math.max(minQty, (q || minQty) - unitStep))
                      }
                      className="h-9 w-9 sm:h-10 sm:w-10 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-200 font-poppins-semi"
                    >
                      -{unitStep}
                    </button>
                    <input
                      type="number"
                      min={minQty}
                      value={unitQty === 0 ? "" : unitQty}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === "") {
                          setUnitQty(0);
                          return;
                        }
                        setUnitQty(Math.max(1, Number(raw) || 1));
                      }}
                      onBlur={() => {
                        if (!unitQty || unitQty < minQty) setUnitQty(minQty);
                      }}
                      className="flex-1 h-10 px-3 rounded-md bg-card border border-zinc-800 text-center text-sm font-poppins-semi text-fg tabular-nums focus:outline-none focus:border-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() => setUnitQty((q) => (q || 0) + unitStep)}
                      className="h-9 w-9 sm:h-10 sm:w-10 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-200 font-poppins-semi"
                    >
                      +{unitStep}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {unitPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUnitQty(preset)}
                        className={`px-2.5 py-1 rounded text-xs border tabular-nums transition-colors ${
                          unitQty === preset
                            ? "ui-chip-active"
                            : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600"
                        }`}
                      >
                        {preset} {activeSingleVariant.unitLabel || unitLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Informasi Detail Layanan */}
              {detailInfo && detailInfo.trim() && (
                <DetailInfoView
                  text={detailInfo}
                  productId={id}
                  onOpenProduct={(target) => setLinkedTarget(target)}
                />
              )}
            </div>

            {/* Peringatan Ramah Saat Slot Penuh (0) */}
            {isOutOfStock && !isUnavailable && (
              <div className="px-4 py-2.5 sm:px-5 border-t border-amber-500/25 bg-amber-500/10 flex items-start gap-2 text-xs text-amber-300 flex-none">
                <WarningCircle
                  className="w-4 h-4 flex-shrink-0 mt-0.5"
                  weight="fill"
                />
                <span className="font-poppins-medium leading-snug">
                  {SLOT_FULL_MESSAGE}
                </span>
              </div>
            )}

            {/* Footer Modal: Total Harga + Tombol Order */}
            <div className="px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5 border-t border-zinc-800/70 bg-sunken flex items-center justify-between gap-3 flex-none">
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400">
                  {isPerUnit && activeSingleVariant
                    ? `${Math.max(minQty, unitQty || minQty)} ${activeSingleVariant.unitLabel || unitLabel} × ${formatIDR(activeSingleVariant.price)}`
                    : hasVariants
                    ? `${selectedVariants.length} paket dipilih`
                    : "Total Harga"}
                </p>
                <p className="font-price text-xl text-brand">
                  {formatIDR(modalSubtotal)}
                </p>
              </div>

              <button
                type="button"
                disabled={isUnavailable || (!isOutOfStock && hasVariants && selectedVariants.length === 0)}
                onClick={handleConfirmModalAdd}
                className={
                  isOutOfStock && !isUnavailable
                    ? "h-11 sm:h-10 px-5 rounded-xl border-2 border-amber-500/45 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 font-poppins-semi text-sm flex items-center justify-center gap-2 flex-shrink-0 transition-colors"
                    : "ui-btn-primary h-11 sm:h-10 px-5 gap-2 flex-shrink-0"
                }
              >
                {isOutOfStock && !isUnavailable ? (
                  <WarningCircle className="w-4 h-4" weight="fill" />
                ) : (
                  <ShoppingBag className="w-4 h-4" />
                )}
                <span>
                  {isUnavailable
                    ? "Layanan Sedang Tutup"
                    : isOutOfStock
                    ? "Slot Penuh"
                    : <><span className="sm:hidden">Tambah</span><span className="hidden sm:inline">Tambah ke Keranjang</span></>}
                </span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal Produk Tujuan saat pelanggan klik tautan prasyarat */}
      {showModal && linkedProduct && linkedTarget && (
        <Product
          key={`${linkedProduct.id}-${(linkedTarget.variantIds || []).join(",")}`}
          id={linkedProduct.id}
          game={linkedProduct.game}
          category={linkedProduct.category}
          image={linkedProduct.image}
          price={linkedProduct.price}
          pricingMode={linkedProduct.pricingMode}
          allowMultiSelect={linkedProduct.allowMultiSelect}
          unitLabel={linkedProduct.unitLabel}
          minQty={linkedProduct.minQty}
          variants={linkedProduct.variants}
          hasEstimatedTime={linkedProduct.hasEstimatedTime}
          estimatedTime={linkedProduct.estimatedTime}
          hasSlot={linkedProduct.hasSlot}
          stock={linkedProduct.stock}
          hasDetail={linkedProduct.hasDetail}
          detailInfo={linkedProduct.detailInfo}
          isUnavailable={linkedIsUnavailable}
          modalOnly
          open={true}
          initialVariantIds={linkedTarget.variantIds}
          initialSearch={linkedTarget.search}
          backLabel={children}
          onBack={() => setLinkedTarget(null)}
          onClose={() => {
            setLinkedTarget(null);
            setShowModal(false);
          }}
        >
          {linkedProduct.name}
        </Product>
      )}
    </>
  );
};

export default React.memo(Product);
