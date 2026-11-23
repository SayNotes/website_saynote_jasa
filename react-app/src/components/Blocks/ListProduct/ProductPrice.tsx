import React from "react";

interface ProductPriceProps {
  children: number | string;
}

const ProductPrice: React.FC<ProductPriceProps> = ({ children }) => {
  const formatted = new Intl.NumberFormat("id-ID").format(Number(children) || 0);
  return (
    <p className="text-xs sm:text-sm font-poppins-semi text-zinc-100 tabular-nums tracking-tight">
      Rp {formatted}
    </p>
  );
};

export default ProductPrice;
