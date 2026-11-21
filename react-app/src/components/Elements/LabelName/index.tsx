import React from "react";

interface LabelNameProps {
  children: React.ReactNode;
  size?: "xs" | "sm" | "md" | "lg";
  classname?: string;
}

const LabelName: React.FC<LabelNameProps> = ({
  children,
  size = "sm",
  classname = "",
}) => {
  const sizeClasses: Record<string, string> = {
    xs: "text-xs sm:text-sm",
    sm: "text-sm sm:text-base",
    md: "text-base sm:text-lg",
    lg: "text-lg sm:text-xl",
  };

  return (
    <h3
      className={`${
        sizeClasses[size] || "text-sm"
      } font-poppins-medium my-1 text-left truncate text-zinc-100 ${classname}`}
    >
      {children}
    </h3>
  );
};

export default LabelName;
