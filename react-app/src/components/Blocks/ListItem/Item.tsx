"use client";

import React from "react";
import ImageCart from "@/components/Elements/ImageCart";
import ItemPrice from "./ItemPrice";
import Quantity from "@/components/Elements/Quantity";
import { Trash as Trash2 } from "@phosphor-icons/react/dist/ssr";

interface ItemProps {
  id: number;
  name: string;
  game?: string;
  price: number;
  unitLabel?: string;
  image?: string;
  initialQuantity?: number;
  minQty?: number;
  maxQty?: number;
  slotFull?: boolean;
  onDelete: (id: number) => void;
  onQuantityChange: (val: number) => void;
}

const Item: React.FC<ItemProps> = ({
  id,
  name,
  game,
  price,
  unitLabel,
  image = "/images/image.png",
  initialQuantity = 1,
  minQty = 1,
  maxQty,
  slotFull = false,
  onDelete,
  onQuantityChange,
}) => {
  const handleDelete = () => {
    onDelete(id);
  };

  return (
    <div className="sticker-card p-3 sm:p-4">
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <div className="w-[72px] h-[72px] sm:w-[76px] sm:h-[76px] flex-shrink-0 rounded-xl overflow-hidden">
          <ImageCart images={image} alt={name} />
        </div>
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div className="flex flex-col min-w-0 gap-0.5 text-left">
            <div className="flex items-center gap-1.5 flex-wrap">
              {game && (
                <span className="sticker-chip max-w-full truncate">
                  {game}
                </span>
              )}
              {slotFull && (
                <span className="inline-flex items-center rounded-md bg-amber-500/15 border border-amber-500/35 px-1.5 py-0.5 text-[10px] font-poppins-semi text-amber-300">
                  Slot Penuh
                </span>
              )}
            </div>
            <h3 className="mt-1 text-[13px] sm:text-base font-poppins-semi text-zinc-100 leading-snug line-clamp-2 sm:line-clamp-1">
              {name}
            </h3>
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <div className="flex items-baseline gap-1">
                <ItemPrice className="text-brand text-sm sm:text-base">{price}</ItemPrice>
                {unitLabel && (
                  <span className="text-xs text-zinc-400">/ {unitLabel}</span>
                )}
              </div>
              {initialQuantity > 1 && (
                <span className="font-price text-xs text-zinc-400">
                  = Rp {new Intl.NumberFormat("id-ID").format(price * initialQuantity)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 flex-shrink-0">
            <Quantity
              initialQuantity={initialQuantity}
              min={minQty}
              max={maxQty && maxQty > 0 ? maxQty : 10000}
              onChange={onQuantityChange}
            />
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-xl w-9 h-9 -mr-1.5 sm:mr-0 sm:bg-raised sm:border-2 sm:border-line-strong hover:bg-rose-500/15 sm:hover:border-rose-500/60 text-zinc-500 hover:text-rose-400 transition-colors flex items-center justify-center flex-shrink-0"
              aria-label="Hapus item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Item;
