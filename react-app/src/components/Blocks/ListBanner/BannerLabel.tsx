import React from "react";
import {
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  Image,
} from "@phosphor-icons/react/dist/ssr";

interface BannerLabelProps {
  label: string;
}

const BannerLabel: React.FC<BannerLabelProps> = ({ label }) => {
  return (
    <div className="flex mt-2 justify-between w-full text-black gap-2">
      <ChevronLeft className="h-8 text-black bg-[#facc15] border-2 border-black shadow-neo-sm p-1.5 rounded-md" />

      <div className="flex gap-2 items-center bg-white border-2 border-black shadow-neo-sm w-full justify-center px-3 rounded-md">
        <Image className="h-4 text-black" />
        <p className="text-xs font-poppins-semi">{label}</p>
      </div>

      <ChevronRight className="h-8 text-black bg-[#facc15] border-2 border-black shadow-neo-sm p-1.5 rounded-md" />
    </div>
  );
};

export default BannerLabel;
