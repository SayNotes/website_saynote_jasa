"use client";

import React from "react";
import AppImage from "@/components/Elements/AppImage";

interface ImageCartProps {
  images?: string;
}

const ImageCart: React.FC<ImageCartProps> = ({ images }) => {
  const imgSrc = images || "/images/sn-mark.png";
  const isMaterialIcon =
    imgSrc.includes("/images/materials/") ||
    imgSrc.includes("/images/emblems") ||
    imgSrc.includes("/images/items") ||
    imgSrc.includes("/images/sn-mark.png");

  return (
    <div
      className={`w-full aspect-square overflow-hidden rounded-md relative flex items-center justify-center border ${
        // Ikon putih (emblem/material) butuh latar gelap di kedua tema
        isMaterialIcon ? "bg-[#121a20] border-[#232b31]" : "bg-zinc-950 border-zinc-800/80"
      }`}
    >
      <AppImage
        src={imgSrc}
        alt="Layanan Joki"
        fill
        sizes="(max-width: 640px) 41vw, (max-width: 1024px) 224px, 224px"
        quality={75}
        className={isMaterialIcon ? "object-contain p-[12%]" : "object-cover"}
      />
    </div>
  );
};

export default React.memo(ImageCart);
