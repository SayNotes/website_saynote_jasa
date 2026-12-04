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
  onDelete,
  onQuantityChange,
}) => {
  const handleDelete = () => {
    onDelete(id);
  };

  return (
    <div className="bg-[#0f1418] border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-3 sm:p-4 transition-colors duration-150">
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <div className="w-[72px] h-[72px] sm:w-[76px] sm:h-[76px] flex-shrink-0">
          <ImageCart images={image} />
        </div>
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div className="flex flex-col min-w-0 gap-0.5 text-left">
            {game && (
              <span className="text-xs text-zinc-400 font-poppins-regular truncate">
                {game}
              </span>
            )}
            <h3 className="text-[13px] sm:text-base font-poppins-medium text-zinc-100 leading-snug line-clamp-2 sm:line-clamp-1">
              {name}
            </h3>
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <div className="flex items-baseline gap-1">
                <ItemPrice className="text-white text-sm sm:text-base">{price}</ItemPrice>
                {unitLabel && (
                  <span className="text-xs text-zinc-400">/ {unitLabel}</span>
                )}
              </div>
              {initialQuantity > 1 && (
                <span className="text-xs text-zinc-500 tabular-nums">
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
              className="rounded-md w-9 h-9 -mr-1.5 sm:mr-0 sm:bg-zinc-900 sm:border sm:border-zinc-800 hover:bg-rose-500/15 sm:hover:border-rose-500/50 text-zinc-500 hover:text-rose-400 transition-colors flex items-center justify-center flex-shrink-0"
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
