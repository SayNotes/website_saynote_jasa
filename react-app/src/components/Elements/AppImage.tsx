"use client";

import React, { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";

/** Subtle dark blur placeholder (1x1 #121215) to prevent white flash & CLS */
export const DARK_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iOSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iIzEyMTIxNSIvPjwvc3ZnPg==";

export function isDynamicOrExternalSrc(src: string): boolean {
  return (
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  );
}

interface AppImageProps extends Omit<ImageProps, "src"> {
  src?: string;
  fallbackSrc?: string;
}

const AppImage: React.FC<AppImageProps> = ({
  src,
  fallbackSrc = "/images/image.png",
  unoptimized,
  onError,
  alt,
  ...rest
}) => {
  const safeInitial = src && src.trim() ? src : fallbackSrc;
  const [imgSrc, setImgSrc] = useState(safeInitial);

  useEffect(() => {
    setImgSrc(src && src.trim() ? src : fallbackSrc);
  }, [src, fallbackSrc]);

  const shouldBypassOptimizer =
    unoptimized ?? isDynamicOrExternalSrc(imgSrc);

  return (
    <Image
      {...rest}
      src={imgSrc}
      alt={alt}
      unoptimized={shouldBypassOptimizer}
      onError={(e) => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
        onError?.(e);
      }}
    />
  );
};

export default AppImage;
