"use client";

import React, { useState, useEffect } from "react";

interface ImageCartProps {
  images?: string;
}

const ImageCart: React.FC<ImageCartProps> = ({ images }) => {
  const [imgSrc, setImgSrc] = useState<string>(images || "/images/image.png");
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(images || "/images/image.png");
    setHasError(false);
  }, [images]);

  const handleError = () => {
    if (!hasError) {
      setImgSrc("/images/image.png");
      setHasError(true);
    }
  };

  const isMaterialIcon = imgSrc.includes("/images/materials/");

  return (
    <div className="w-full aspect-square overflow-hidden rounded-md bg-zinc-950 border border-zinc-800/80 relative flex items-center justify-center">
      <img
        src={imgSrc}
        alt="Product"
        className={`w-full h-full ${
          isMaterialIcon ? "object-contain p-4" : "object-cover"
        } ${hasError ? "opacity-60" : "opacity-100"}`}
        onError={handleError}
      />
    </div>
  );
};

export default ImageCart;
