import React from "react";
import BannerImage from "./BannerImage";
import BannerLabel from "./BannerLabel";

interface BannerProps {
  image: string;
  label: string;
}

const Banner: React.FC<BannerProps> = ({ image, label }) => {
  return (
    <>
      <BannerImage image={image} />
      <BannerLabel label={label} />
    </>
  );
};

export default Banner;
