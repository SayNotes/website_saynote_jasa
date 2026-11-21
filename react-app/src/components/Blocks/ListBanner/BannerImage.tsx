import React from "react";

interface BannerImageProps {
  image: string;
}

const BannerImage: React.FC<BannerImageProps> = ({ image }) => {
  return (
    <div className="w-full aspect-video rounded-md border-2 border-black shadow-neo">
      <img
        src={image}
        alt="Banner"
        className="w-full h-full object-cover rounded-md"
      />
    </div>
  );
};

export default BannerImage;
