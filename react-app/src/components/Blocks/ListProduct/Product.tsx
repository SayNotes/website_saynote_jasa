"use client";

import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import ImageCart from "@/components/Elements/ImageCart";
import AppImage from "@/components/Elements/AppImage";
import ButtonFit from "@/components/Elements/ButtonFit";
import ProductPrice from "./ProductPrice";
import { useAppDispatch, addToCart, pushToast } from "@/store/ReduxProvider";
import type { ProductPricingMode, ProductVariant } from "@/data/products";
import {
  Check,
  Info,
  ShoppingBag,
  X,
  ListChecks,
  Calculator,
  MagnifyingGlass,
} from "@phosphor-icons/react/dist/ssr";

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
}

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

  return (
    <ul className="space-y-1.5 mt-2">
      {lines.map((line, i) => {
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
}) => {
  const dispatch = useAppDispatch();
  const [added, setAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!showModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showModal]);

  const hasVariants =
    (pricingMode === "variants" || pricingMode === "per_unit") &&
    variants.length > 0;
  const isPerUnit = pricingMode === "per_unit";

  // State pilihan varian di modal
  const [selectedVariantIds, setSelectedVariantIds] = useState<string[]>(() =>
    variants.length > 0 ? [variants[0].id] : []
  );
  const [unitQty, setUnitQty] = useState<number>(
    isPerUnit ? Math.max(minQty, 100) : Math.max(1, minQty)
  );
  const [variantSearch, setVariantSearch] = useState("");

  const isOutOfStock = hasSlot && typeof stock === "number" && stock <= 0;
  const isDisabledForOrder = isUnavailable || isOutOfStock;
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
    if (isDisabledForOrder) {
      if (isUnavailable && canOpenModal) openModal();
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
    if (isDisabledForOrder) return;

    if (!hasVariants) {
      handleDirectAdd();
      setShowModal(false);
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
        })
      );
      dispatch(
        pushToast({
          message: `${safeQty} ${uLabel} ${activeSingleVariant.label} ditambahkan ke keranjang`,
          type: "success",
        })
      );
      setShowModal(false);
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
    setShowModal(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  return (
    <>
      <div
        className={`flex flex-col bg-[#111114] border p-3.5 rounded-xl transition-colors duration-150 justify-between gap-3.5 ${
          isUnavailable
            ? "border-zinc-800/60 opacity-65"
            : "border-zinc-800/80 hover:border-zinc-700"
        } ${
          fullWidth ? "w-full" : "flex-shrink-0 w-48 sm:w-52 md:w-[224px]"
        }`}
      >
        <div
          className={`flex flex-col gap-2.5 ${
            canOpenModal ? "cursor-pointer" : ""
          }`}
          onClick={() => {
            if (canOpenModal) openModal();
          }}
        >
          <div className={`relative ${isUnavailable ? "grayscale" : ""}`}>
            <ImageCart images={image} />
            {(isUnavailable || isOutOfStock) && (
              <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px] rounded-md flex items-center justify-center">
                <span className="px-2.5 py-1 rounded bg-zinc-950/90 border border-zinc-700 text-xs font-poppins-semi text-zinc-200 uppercase tracking-wider">
                  {isUnavailable ? "Sedang Tutup" : "Slot Penuh"}
                </span>
              </div>
            )}
            {hasVariants && !isDisabledForOrder && (
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-zinc-950/90 border border-zinc-700/80 text-[10px] font-poppins-medium text-zinc-200 inline-flex items-center gap-1 backdrop-blur-sm">
                {isPerUnit ? (
                  <>
                    <Calculator className="w-3 h-3 text-emerald-400" />
                    <span>Per {unitLabel}</span>
                  </>
                ) : (
                  <>
                    <ListChecks className="w-3 h-3 text-zinc-300" />
                    <span>{variants.length} Opsi</span>
                  </>
                )}
              </span>
            )}
          </div>
          <div className="space-y-1 text-left">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-zinc-400 font-poppins-regular truncate">
                {game}
              </p>
              {hasEstimatedTime && estimatedTime && estimatedTime.trim() && (
                <span className="text-[11px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded flex-shrink-0">
                  {estimatedTime}
                </span>
              )}
            </div>
            <h3 className="text-sm font-poppins-medium text-zinc-100 truncate leading-snug">
              {children}
            </h3>
            <div className="pt-0.5 flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1 min-w-0">
                {hasVariants && (
                  <span className="text-[10px] text-zinc-500 font-poppins-regular flex-shrink-0">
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
              {hasSlot && typeof stock === "number" && stock > 0 && (
                <span className="text-[11px] text-emerald-400/90 tabular-nums flex-shrink-0">
                  {stock} slot
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ButtonFit
            onClick={handleDirectAdd}
            classname={`flex-1 h-10 text-xs sm:text-sm font-poppins-medium rounded-md border transition-colors flex items-center justify-center gap-1.5 ${
              isDisabledForOrder
                ? "bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-75"
                : added
                ? "bg-emerald-500 border-emerald-400 text-zinc-950 font-poppins-semi"
                : "bg-zinc-800/90 hover:bg-zinc-100 border-zinc-700 hover:border-zinc-100 text-zinc-100 hover:text-zinc-950"
            }`}
          >
            {isUnavailable ? (
              <span>Tidak Tersedia</span>
            ) : isOutOfStock ? (
              <span>Slot Penuh</span>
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

          {!hasVariants && canOpenModal && (
            <button
              type="button"
              onClick={openModal}
              className="h-10 w-10 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-100 transition-colors flex items-center justify-center flex-shrink-0"
              title="Informasi tambahan produk"
              aria-label={`Detail ${children}`}
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Modal Pemilih Varian / Kalkulator Per-Item / Detail Produk (Portal ke body agar bebas clipping) */}
      {showModal &&
        canOpenModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121215] border border-zinc-800 rounded-xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl text-left overflow-hidden"
          >
            {/* Header Modal */}
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 p-5 flex-none">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 flex items-center justify-center relative">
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
                  <p className="text-xs text-zinc-400 font-poppins-medium truncate">
                    {game}
                    {category ? ` / ${category}` : ""}
                  </p>
                  <h3 className="text-base sm:text-lg font-poppins-semi text-white leading-snug mt-0.5">
                    {children}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {hasEstimatedTime && estimatedTime && estimatedTime.trim() && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                        Est. {estimatedTime}
                      </span>
                    )}
                    {hasSlot && typeof stock === "number" && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded border tabular-nums ${
                          stock > 0
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                            : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                        }`}
                      >
                        {stock > 0 ? `Sisa ${stock} slot` : "Slot Penuh"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex-shrink-0"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Isi Scrollable */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {hasVariants && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-poppins-medium uppercase tracking-wider text-zinc-400">
                      {isPerUnit
                        ? `1. Pilih Material / Item (${variants.length} tersedia)`
                        : allowMultiSelect
                        ? `Pilih Paket (${selectedVariants.length} dipilih — bisa lebih dari 1)`
                        : "Pilih Paket Layanan"}
                    </p>
                    {allowMultiSelect && !isPerUnit && variants.length >= 3 && (
                      variants.length > 15 ? (
                        selectedVariantIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedVariantIds([])}
                            className="text-xs text-zinc-300 hover:text-white underline underline-offset-2"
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
                          className="text-xs text-zinc-300 hover:text-white underline underline-offset-2"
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
                          className={`w-full text-left rounded-lg border transition-colors ${
                            isPerUnit ? "p-2.5" : "p-3"
                          } ${
                            isSelected
                              ? "bg-zinc-900 border-zinc-200 text-white"
                              : "bg-zinc-950 border-zinc-800/90 text-zinc-300 hover:border-zinc-700"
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
                                  className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${
                                    isSelected
                                      ? "bg-zinc-100 border-zinc-100 text-zinc-950"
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
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-poppins-medium">
                                      {v.badge}
                                    </span>
                                  )}
                                </div>
                                {isPerUnit && (
                                  <p className="text-[11px] font-poppins-semi text-zinc-300 tabular-nums mt-0.5">
                                    {formatIDR(v.price)} / {uLabel}
                                  </p>
                                )}
                              </div>
                            </div>

                            {!isPerUnit && (
                              <span className="text-xs sm:text-sm font-poppins-semi text-zinc-100 tabular-nums flex-shrink-0">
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
                              <div className="mt-2 pt-2 border-t border-zinc-800/80">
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
                    <label className="text-xs font-poppins-medium uppercase tracking-wider text-zinc-400">
                      2. Jumlah {activeSingleVariant.unitLabel || unitLabel}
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
                        setUnitQty((q) => Math.max(minQty, (q || minQty) - 10))
                      }
                      className="h-10 w-10 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-200 font-poppins-semi"
                    >
                      -10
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
                      className="flex-1 h-10 px-3 rounded-md bg-[#121215] border border-zinc-800 text-center text-sm font-poppins-semi text-white tabular-nums focus:outline-none focus:border-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() => setUnitQty((q) => (q || 0) + 10)}
                      className="h-10 w-10 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-200 font-poppins-semi"
                    >
                      +10
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {[50, 100, 168, 250].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUnitQty(preset)}
                        className={`px-2.5 py-1 rounded text-xs border tabular-nums transition-colors ${
                          unitQty === preset
                            ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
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
                <div className="space-y-1.5">
                  <p className="text-xs font-poppins-medium uppercase tracking-wider text-zinc-400">
                    Keterangan Layanan
                  </p>
                  <div className="bg-zinc-950 border border-zinc-800/90 rounded-md p-3.5 text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                    {detailInfo}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Modal: Total Harga + Tombol Order */}
            <div className="p-4 sm:p-5 border-t border-zinc-800 bg-zinc-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-none">
              <div>
                <p className="text-[11px] text-zinc-400">
                  {isPerUnit && activeSingleVariant
                    ? `${Math.max(minQty, unitQty || minQty)} ${activeSingleVariant.unitLabel || unitLabel} × ${formatIDR(activeSingleVariant.price)}`
                    : hasVariants
                    ? `${selectedVariants.length} paket dipilih`
                    : "Total Harga"}
                </p>
                <p className="text-lg font-poppins-semi text-white tabular-nums">
                  {formatIDR(modalSubtotal)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isDisabledForOrder || (hasVariants && selectedVariants.length === 0)}
                  onClick={handleConfirmModalAdd}
                  className="flex-1 sm:flex-none h-10 px-5 rounded-md bg-zinc-100 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-sm font-poppins-semi inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {isUnavailable
                      ? "Layanan Sedang Tutup"
                      : isOutOfStock
                      ? "Slot Penuh"
                      : "Tambah ke Keranjang"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="h-10 px-3.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-sm font-poppins-medium transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default React.memo(Product);
