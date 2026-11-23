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
  stock,
  hasDetail = false,
  detailInfo,
  fullWidth = false,
}) => {
  const dispatch = useAppDispatch();
  const [added, setAdded] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const isOutOfStock = typeof stock === "number" && stock <= 0;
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
        className={`flex flex-col bg-[#111114] border border-zinc-800/80 hover:border-zinc-700 p-3 rounded-lg transition-colors duration-150 justify-between gap-3 ${
          fullWidth ? "w-full" : "flex-shrink-0 w-44 sm:w-48 md:w-[212px]"
        }`}
      >
        <div
          className={`flex flex-col gap-2 ${
            canShowDetail ? "cursor-pointer" : ""
          }`}
          onClick={() => {
            if (canShowDetail) setShowDetailModal(true);
          }}
        >
          <div className="relative">
            <ImageCart images={image} />
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px] rounded-sm flex items-center justify-center">
                <span className="px-2 py-0.5 rounded-sm bg-zinc-950/90 border border-zinc-700 text-[10px] font-poppins-semi text-zinc-200 uppercase tracking-wider">
                  Stok Habis
                </span>
              </div>
            )}
          </div>
          <div className="space-y-0.5 text-left">
            <p className="text-[11px] text-zinc-500 font-poppins-regular truncate">
              {game}
            </p>
            <h3 className="text-xs sm:text-[13px] font-poppins-medium text-zinc-100 truncate">
              {children}
            </h3>
            <div className="pt-0.5">
              <ProductPrice>{price}</ProductPrice>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ButtonFit
            onClick={handleAdd}
            classname={`flex-1 h-9 text-xs font-poppins-medium rounded-md border transition-colors flex items-center justify-center gap-1.5 ${
              isOutOfStock
                ? "bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-70"
                : added
                ? "bg-emerald-500 border-emerald-400 text-zinc-950 font-poppins-semi"
                : "bg-zinc-800/90 hover:bg-zinc-100 border-zinc-700 hover:border-zinc-100 text-zinc-100 hover:text-zinc-950"
            }`}
          >
            {isOutOfStock ? (
              <span>Stok Habis</span>
            ) : added ? (
              <>
                <Check className="w-3.5 h-3.5" weight="bold" />
                <span>Ditambahkan</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </>
            )}
          </ButtonFit>

          {canShowDetail && (
            <button
              type="button"
              onClick={() => setShowDetailModal(true)}
              className="h-8 sm:h-9 w-8 sm:w-9 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-100 transition-colors flex items-center justify-center flex-shrink-0"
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
            className="bg-[#121215] border border-zinc-800 rounded-lg max-w-md w-full p-5 space-y-4 shadow-2xl text-left"
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-md overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                  <img
                    src={image || "/images/image.png"}
                    alt={children}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-zinc-400 font-poppins-medium truncate">
                    {game}
                    {category ? ` / ${category}` : ""}
                  </p>
                  <h3 className="text-sm sm:text-base font-poppins-semi text-white leading-snug mt-0.5">
                    {children}
                  </h3>
                  <p className="text-xs sm:text-sm font-poppins-semi text-zinc-200 mt-0.5 tabular-nums">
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
              <p className="text-[11px] font-poppins-medium uppercase tracking-wider text-zinc-500">
                Informasi Produk
              </p>
              <div className="bg-zinc-950 border border-zinc-800/90 rounded-md p-3.5 text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                {detailInfo}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  handleAdd();
                  setShowDetailModal(false);
                }}
                className="flex-1 h-9 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-poppins-semi inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Tambah ke Keranjang</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="h-9 px-4 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-poppins-medium transition-colors"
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
