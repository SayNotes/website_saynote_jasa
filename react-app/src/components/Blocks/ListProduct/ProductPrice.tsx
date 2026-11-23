import React from "react";

interface ProductPriceProps {
  children: number | string;
}

const ProductPrice: React.FC<ProductPriceProps> = ({ children }) => {
  const formatted = new Intl.NumberFormat("id-ID").format(Number(children) || 0);
  return (
    <p className="text-sm sm:text-[15px] font-poppins-semi text-white tabular-nums tracking-tight">
      Rp {formatted}
    </p>
  );
};

export default ProductPrice;
