import React from "react";

interface LabelPriceProps {
  children: number | string;
  size?: "xs" | "sm" | "md";
  classname?: string;
}

const LabelPrice: React.FC<LabelPriceProps> = ({
  children,
  size = "sm",
  classname = "",
}) => {
  const numberFormatter = new Intl.NumberFormat("id-ID", {
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const sizeClasses: Record<string, string> = {
    xs: "text-xs sm:text-sm",
    sm: "text-sm sm:text-base",
    md: "text-base sm:text-lg",
  };

  return (
    <span
      className={`${
        sizeClasses[size] || "text-sm"
      } font-poppins-semi ${classname}`}
    >
      {numberFormatter.format(Number(children) || 0)}
    </span>
  );
};

export default LabelPrice;
