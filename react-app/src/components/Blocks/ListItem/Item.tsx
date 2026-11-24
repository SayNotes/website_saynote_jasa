"use client";

import React, { useState } from "react";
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
  onDelete,
  onQuantityChange,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => onDelete(id), 150);
  };

  return (
    <div
      className={`bg-[#111114] border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-4 transition-all duration-150 ${
        isDeleting
          ? "opacity-0 translate-x-6 scale-95"
          : "opacity-100 translate-x-0"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 sm:w-[76px] sm:h-[76px] flex-shrink-0">
            <ImageCart images={image} />
          </div>
          <div className="flex flex-col min-w-0 flex-1 gap-0.5 text-left">
            {game && (
              <span className="text-xs text-zinc-400 font-poppins-regular truncate">
                {game}
              </span>
            )}
            <h3 className="text-sm sm:text-base font-poppins-medium text-zinc-100 truncate">
              {name}
            </h3>
            <div className="flex items-center flex-wrap gap-2 pt-1">
              <div className="flex items-baseline gap-1">
                <ItemPrice className="text-white text-sm sm:text-base">{price}</ItemPrice>
                {unitLabel && (
                  <span className="text-xs text-zinc-400">/ {unitLabel}</span>
                )}
              </div>
              {initialQuantity > 1 && (
                <span className="text-xs text-zinc-400 tabular-nums">
                  ({initialQuantity}{unitLabel ? ` ${unitLabel}` : "x"} = Rp{" "}
                  {new Intl.NumberFormat("id-ID").format(
                    price * initialQuantity
                  )}
                  )
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-3 sm:pt-0 border-t border-zinc-800/80 sm:border-t-0 flex-shrink-0">
          <Quantity
            initialQuantity={initialQuantity}
            min={1}
            onChange={onQuantityChange}
          />
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-md w-9 h-9 bg-zinc-900 border border-zinc-800 hover:bg-rose-500/15 hover:border-rose-500/50 text-zinc-400 hover:text-rose-400 transition-colors flex items-center justify-center flex-shrink-0"
            aria-label="Hapus item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Item;
