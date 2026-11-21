import React from "react";
import LabelPrice from "@/components/Elements/LabelPrice";

interface ProductPriceProps {
  children: number | string;
}

const ProductPrice: React.FC<ProductPriceProps> = ({ children }) => {
  return (
    <div className="flex items-center gap-1.5">
      <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-sm px-1.5 py-0.5 text-[10px] sm:text-xs font-poppins-semi">
        Rp
      </span>
      <LabelPrice size="xs" classname="text-zinc-200">
        {children}
      </LabelPrice>
    </div>
  );
};

export default ProductPrice;
