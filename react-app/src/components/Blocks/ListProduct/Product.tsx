"use client";

import React, { useState } from "react";
import ImageCart from "@/components/Elements/ImageCart";
import LabelName from "@/components/Elements/LabelName";
import ButtonFit from "@/components/Elements/ButtonFit";
import ProductPrice from "./ProductPrice";
import { useAppDispatch, addToCart } from "@/store/ReduxProvider";
import { Check } from "lucide-react";

interface ProductProps {
  id: number;
  game: string;
  children: string;
  image: string;
  price: number;
}

const Product: React.FC<ProductProps> = ({
  id,
  game,
  children,
  image,
  price,
}) => {
  const dispatch = useAppDispatch();
  const [added, setAdded] = useState(false);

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
    <div className="flex flex-col flex-shrink-0 w-40 sm:w-48 md:w-52 bg-[#121215] border border-zinc-800 hover:border-zinc-600 p-3 rounded-md transition-colors duration-150 justify-between gap-2.5">
      <div className="flex flex-col gap-1">
        <ImageCart images={image} />
        <span className="text-[10px] text-blue-400 font-poppins-medium mt-1 truncate">
          {game}
        </span>
        <LabelName size="xs" classname="my-0">
          {children}
        </LabelName>
        <ProductPrice>{price}</ProductPrice>
      </div>
      <ButtonFit
        onClick={handleAdd}
        classname={`mt-1 w-full h-9 text-xs font-poppins-medium rounded-md border transition-colors flex items-center justify-center gap-1 ${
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
          <span>Tambahkan</span>
        )}
      </ButtonFit>
    </div>
  );
};

export default Product;
