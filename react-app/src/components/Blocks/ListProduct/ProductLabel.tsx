import React from "react";
import { ArrowRight } from "lucide-react";
import { InstantLink as Link } from "@/context/InstantNav";


interface ProductLabelProps {
  children: React.ReactNode;
  source?: string;
}

const ProductLabel: React.FC<ProductLabelProps> = ({ children, source = "/" }) => {
  return (
    <div className="w-full flex items-center justify-between font-poppins-regular text-zinc-100 bg-[#121215] border border-zinc-800 rounded-md px-4 py-2.5">
      <div className="flex items-center gap-2.5">
        <span className="w-1 h-4 bg-blue-500 rounded-sm" />
        <h2 className="text-sm sm:text-base font-poppins-semi tracking-tight">
          {children}
        </h2>
      </div>
      <Link
        href={source}
        className="text-xs py-1.5 px-3 text-zinc-300 bg-zinc-900 border border-zinc-800 whitespace-nowrap rounded-sm hover:bg-zinc-800 hover:text-white hover:border-zinc-700 transition-colors flex items-center gap-1.5 font-poppins-medium"
      >
        <span>Ke Keranjang</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
};

export default ProductLabel;
