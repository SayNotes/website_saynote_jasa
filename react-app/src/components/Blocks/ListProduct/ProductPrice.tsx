import React from "react";

interface ProductPriceProps {
  children: number | string;
}

const ProductPrice: React.FC<ProductPriceProps> = ({ children }) => {
  const formatted = new Intl.NumberFormat("id-ID").format(Number(children) || 0);
  return (
    <p className="font-price text-[15px] sm:text-base text-brand">
      Rp {formatted}
    </p>
  );
};

export default ProductPrice;
