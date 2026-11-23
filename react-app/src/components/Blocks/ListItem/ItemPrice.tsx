import React from "react";

interface ItemPriceProps {
  children: number | string;
  negative?: boolean;
  className?: string;
}

const ItemPrice: React.FC<ItemPriceProps> = ({
  children,
  negative = false,
  className = "text-zinc-100",
}) => {
  const formatted = new Intl.NumberFormat("id-ID").format(Number(children) || 0);
  return (
    <span className={`text-xs sm:text-sm font-poppins-semi tabular-nums ${className}`}>
      {negative ? "-" : ""}Rp {formatted}
    </span>
  );
};

export default ItemPrice;
