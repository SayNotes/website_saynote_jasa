"use client";

import React, { useState } from "react";
import ImageCart from "@/components/Elements/ImageCart";
import LabelName from "@/components/Elements/LabelName";
import ButtonFit from "@/components/Elements/ButtonFit";
import ProductPrice from "./ProductPrice";
import { useAppDispatch, addToCart } from "@/store/ReduxProvider";
import {
  Check,
  Info,
  ShoppingBag,
  X,
  GameController as Gamepad2,
  Tag,
} from "@phosphor-icons/react/dist/ssr";

interface ProductProps {
  id: number;
  game: string;
  category?: string;
  children: string;
  image: string;
  price: number;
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
  hasDetail = false,
  detailInfo,
  fullWidth = false,
}) => {
  const dispatch = useAppDispatch();
  const [added, setAdded] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const canShowDetail = Boolean(hasDetail && detailInfo && detailInfo.trim());

  const handleAdd = () => {
    dispatch(
      addToCart({
        id,
        name: children,
        game,
        price,
        image,
      })
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  return (
    <>
      <div
        className={`flex flex-col bg-[#121215] border border-zinc-800 hover:border-zinc-600 p-3 rounded-md transition-colors duration-150 justify-between gap-2.5 ${
          fullWidth ? "w-full" : "flex-shrink-0 w-44 sm:w-48 md:w-52"
        }`}
      >
        <div
          className={`flex flex-col gap-1 ${
            canShowDetail ? "cursor-pointer" : ""
          }`}
          onClick={() => {
            if (canShowDetail) setShowDetailModal(true);
          }}
        >
          <div className="relative">
            <ImageCart images={image} />
            {canShowDetail && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDetailModal(true);
                }}
                title="Lihat detail produk"
                aria-label={`Detail ${children}`}
                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-sm bg-[#09090b]/85 backdrop-blur-sm border border-zinc-700 hover:border-blue-500 text-zinc-200 hover:text-blue-400 flex items-center justify-center transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] text-blue-400 font-poppins-medium mt-1 truncate">
            <Gamepad2 className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{game}</span>
          </span>
          <LabelName size="xs" classname="my-0">
            {children}
          </LabelName>
          <ProductPrice>{price}</ProductPrice>
        </div>

        <div className="flex items-center gap-1.5 mt-1">
          <ButtonFit
            onClick={handleAdd}
            classname={`flex-1 h-9 text-xs font-poppins-medium rounded-md border transition-colors flex items-center justify-center gap-1.5 ${
              added
                ? "bg-emerald-600 border-emerald-500 text-white"
                : "bg-blue-600 hover:bg-blue-500 border-blue-500 text-white"
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Ditambahkan</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Tambahkan</span>
              </>
            )}
          </ButtonFit>

          {canShowDetail && (
            <button
              type="button"
              onClick={() => setShowDetailModal(true)}
              className="h-9 px-2.5 rounded-md bg-zinc-900 border border-zinc-800 hover:border-blue-500 text-zinc-300 hover:text-white transition-colors flex items-center justify-center flex-shrink-0"
              title="Informasi tambahan produk"
              aria-label="Informasi tambahan produk"
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Modal Informasi Tambahan Produk (hanya tampil jika diaktifkan di Dashboard) */}
      {showDetailModal && canShowDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowDetailModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121215] border border-zinc-800 rounded-md max-w-md w-full p-5 space-y-4 shadow-2xl text-left"
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-sm overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0">
                  <img
                    src={image || "/images/image.png"}
                    alt={children}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-blue-600/15 border border-blue-500/30 text-[10px] text-blue-300 font-poppins-medium">
                      <Gamepad2 className="w-3 h-3" />
                      {game}
                    </span>
                    {category && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 font-poppins-medium">
                        <Tag className="w-2.5 h-2.5" />
                        {category}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-poppins-semi text-white leading-snug">
                    {children}
                  </h3>
                  <p className="text-xs sm:text-sm font-poppins-semi text-blue-400 mt-0.5">
                    {formatIDR(price)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex-shrink-0"
                aria-label="Tutup detail"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-poppins-semi uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-400" />
                <span>Informasi Produk</span>
              </p>
              <div className="bg-zinc-950 border border-zinc-800 rounded-md p-3.5 text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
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
                className="flex-1 ui-btn-primary h-9 text-xs gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Tambah ke Keranjang</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                className="ui-btn-secondary h-9 px-4 text-xs"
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
