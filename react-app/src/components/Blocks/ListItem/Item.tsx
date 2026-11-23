"use client";

import React, { useState } from "react";
import ImageCart from "@/components/Elements/ImageCart";
import LabelName from "@/components/Elements/LabelName";
import ItemPrice from "./ItemPrice";
import Quantity from "@/components/Elements/Quantity";
import { Trash as Trash2 } from "@phosphor-icons/react/dist/ssr";

interface ItemProps {
  id: number;
  name: string;
  price: number;
  image?: string;
  initialQuantity?: number;
  onDelete: (id: number) => void;
  onQuantityChange: (val: number) => void;
}

const Item: React.FC<ItemProps> = ({
  id,
  name,
  price,
  image = "/test.jpg",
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
      className={`bg-[#121215] border border-zinc-800 hover:border-zinc-700 rounded-md p-3.5 sm:p-4 transition-all duration-150 ${
        isDeleting
          ? "opacity-0 translate-x-6 scale-95"
          : "opacity-100 translate-x-0"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0">
            <ImageCart images={image} />
          </div>
          <div className="flex flex-col min-w-0 flex-1 gap-1">
            <LabelName size="sm">{name}</LabelName>
            <ItemPrice>{price}</ItemPrice>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t border-zinc-800 sm:border-t-0">
          <Quantity
            initialQuantity={initialQuantity}
            min={1}
            onChange={onQuantityChange}
          />
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-md w-9 h-9 bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:border-rose-500 text-zinc-400 hover:text-white transition-colors flex items-center justify-center flex-shrink-0"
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
