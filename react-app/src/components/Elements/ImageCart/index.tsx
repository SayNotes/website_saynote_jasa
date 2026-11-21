"use client";

import React, { useState } from "react";

interface ImageCartProps {
  images?: string;
}

const ImageCart: React.FC<ImageCartProps> = ({ images }) => {
  const [imgSrc, setImgSrc] = useState<string>(images || "/images/image.png");
  const [hasError, setHasError] = useState<boolean>(false);

  const handleError = () => {
    if (!hasError) {
      setImgSrc("/images/default.jpg");
      setHasError(true);
    }
  };

  return (
    <div className="w-full aspect-square overflow-hidden rounded-sm bg-zinc-950 border border-zinc-800 relative group">
      <img
        src={imgSrc}
        alt="Product"
        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
          hasError ? "opacity-40" : "opacity-100"
        }`}
        onError={handleError}
      />
    </div>
  );
};

export default ImageCart;
