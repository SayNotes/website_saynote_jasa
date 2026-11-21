import React from "react";
import ImageCart from "@/components/Elements/ImageCart";
import LabelName from "@/components/Elements/LabelName";
import ButtonFit from "@/components/Elements/ButtonFit";
import ProductPrice from "./ProductPrice";

interface ProductProps {
  children: React.ReactNode;
  image: string;
  price: number;
}

const Product: React.FC<ProductProps> = ({ children, image, price }) => {
  return (
    <div className="flex flex-col flex-shrink-0 w-40 sm:w-48 md:w-52 bg-[#121215] border border-zinc-800 hover:border-zinc-600 p-3 rounded-md transition-colors duration-150 justify-between gap-2.5">
      <div className="flex flex-col gap-1.5">
        <ImageCart images={image} />
        <LabelName size="xs" classname="mt-1">
          {children}
        </LabelName>
        <ProductPrice>{price}</ProductPrice>
      </div>
      <ButtonFit classname="ui-btn-primary mt-1 w-full">Tambahkan</ButtonFit>
    </div>
  );
};

export default Product;
