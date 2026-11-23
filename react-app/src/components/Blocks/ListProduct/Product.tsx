"use client";

import React, { useState } from "react";
import ImageCart from "@/components/Elements/ImageCart";
import ButtonFit from "@/components/Elements/ButtonFit";
import ProductPrice from "./ProductPrice";
import { useAppDispatch, addToCart, pushToast } from "@/store/ReduxProvider";
import { Check, Info, ShoppingBag, X } from "@phosphor-icons/react/dist/ssr";

interface ProductProps {
  id: number;
  game: string;
  category?: string;
  children: string;
  image: string;
  price: number;
  estimatedTime?: string;
  hasSlot?: boolean;
  stock?: number;
  hasDetail?: boolean;
  detailInfo?: string;
  fullWidth?: boolean;
}

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const Product: React.FC<ProductProps> = ({
  id,
  game,
  category,
  children,
  image,
  price,
  estimatedTime,
  hasSlot = false,
  stock,
  hasDetail = false,
  detailInfo,
  fullWidth = false,
}) => {
  const dispatch = useAppDispatch();
  const [added, setAdded] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const isOutOfStock = hasSlot && typeof stock === "number" && stock <= 0;
  const canShowDetail = Boolean(hasDetail && detailInfo && detailInfo.trim());

  const handleAdd = () => {
    if (isOutOfStock) return;
    dispatch(
      addToCart({
        id,
        name: children,
        game,
        price,
        image,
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

  return (
    <>
      <div
        className={`flex flex-col bg-[#111114] border border-zinc-800/80 hover:border-zinc-700 p-3.5 rounded-xl transition-colors duration-150 justify-between gap-3.5 ${
          fullWidth ? "w-full" : "flex-shrink-0 w-48 sm:w-52 md:w-[224px]"
        }`}
      >
        <div
          className={`flex flex-col gap-2.5 ${
            canShowDetail ? "cursor-pointer" : ""
          }`}
          onClick={() => {
            if (canShowDetail) setShowDetailModal(true);
          }}
        >
          <div className="relative">
            <ImageCart images={image} />
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px] rounded-md flex items-center justify-center">
                <span className="px-2.5 py-1 rounded bg-zinc-950/90 border border-zinc-700 text-xs font-poppins-semi text-zinc-200 uppercase tracking-wider">
                  Slot Penuh
                </span>
              </div>
            )}
          </div>
          <div className="space-y-1 text-left">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-zinc-400 font-poppins-regular truncate">
                {game}
              </p>
              {estimatedTime && (
                <span className="text-[11px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded flex-shrink-0">
                  {estimatedTime}
                </span>
              )}
            </div>
            <h3 className="text-sm font-poppins-medium text-zinc-100 truncate leading-snug">
              {children}
            </h3>
            <div className="pt-0.5 flex items-center justify-between gap-2">
              <ProductPrice>{price}</ProductPrice>
              {hasSlot && typeof stock === "number" && stock > 0 && (
                <span className="text-[11px] text-emerald-400/90 tabular-nums">
                  {stock} slot
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ButtonFit
            onClick={handleAdd}
            classname={`flex-1 h-10 text-xs sm:text-sm font-poppins-medium rounded-md border transition-colors flex items-center justify-center gap-1.5 ${
              isOutOfStock
                ? "bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-70"
                : added
                ? "bg-emerald-500 border-emerald-400 text-zinc-950 font-poppins-semi"
                : "bg-zinc-800/90 hover:bg-zinc-100 border-zinc-700 hover:border-zinc-100 text-zinc-100 hover:text-zinc-950"
            }`}
          >
            {isOutOfStock ? (
              <span>Slot Penuh</span>
            ) : added ? (
              <>
                <Check className="w-4 h-4" weight="bold" />
                <span>Ditambahkan</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Order Joki</span>
              </>
            )}
          </ButtonFit>

          {canShowDetail && (
            <button
              type="button"
              onClick={() => setShowDetailModal(true)}
              className="h-10 w-10 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-100 transition-colors flex items-center justify-center flex-shrink-0"
              title="Informasi tambahan produk"
              aria-label={`Detail ${children}`}
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Modal Informasi Tambahan Produk */}
      {showDetailModal && canShowDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowDetailModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121215] border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left"
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                  <img
                    src={image || "/images/image.png"}
                    alt={children}
                    className="w-full h-full object-cover"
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
                  <p className="text-sm sm:text-base font-poppins-semi text-zinc-100 mt-0.5 tabular-nums">
                    {formatIDR(price)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex-shrink-0"
                aria-label="Tutup detail"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-poppins-medium uppercase tracking-wider text-zinc-400">
                Informasi Produk
              </p>
              <div className="bg-zinc-950 border border-zinc-800/90 rounded-md p-4 text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                {detailInfo}
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  handleAdd();
                  setShowDetailModal(false);
                }}
                className="flex-1 h-10 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-poppins-semi inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Tambah ke Keranjang</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="h-10 px-4 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-sm font-poppins-medium transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Product;
