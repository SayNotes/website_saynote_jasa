import React from "react";
import AppImage from "@/components/Elements/AppImage";

interface BannerImageProps {
  image: string;
}

const BannerImage: React.FC<BannerImageProps> = ({ image }) => {
  return (
    <div className="relative w-full h-full">
      <AppImage
        src={image}
        alt="Banner Promo"
        fill
        sizes="(max-width: 1024px) 100vw, 75vw"
        className="object-cover rounded-lg"
      />
    </div>
  );
};

export default BannerImage;
