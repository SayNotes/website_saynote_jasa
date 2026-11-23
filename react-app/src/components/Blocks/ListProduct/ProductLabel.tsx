import React from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";

interface ProductLabelProps {
  children: React.ReactNode;
  categoryName?: string;
  count?: number;
  source?: string;
  actionLabel?: string;
}

const ProductLabel: React.FC<ProductLabelProps> = ({
  children,
  count,
  source = "/kategori",
  actionLabel = "Lihat semua",
}) => {
  return (
    <div className="w-full flex items-center justify-between gap-3 font-poppins-regular text-zinc-100 bg-[#121215] border border-zinc-800/90 rounded-lg px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-1 h-5 bg-zinc-200 rounded-sm flex-shrink-0" />
        <h2 className="text-base sm:text-lg font-poppins-semi tracking-tight text-zinc-100 truncate">
          {children}
        </h2>
        {typeof count === "number" && (
          <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs font-poppins-medium text-zinc-400 flex-shrink-0 tabular-nums">
            {count} item
          </span>
        )}
      </div>
      <Link
        href={source}
        className="text-xs sm:text-sm py-1.5 px-3.5 text-zinc-200 bg-zinc-900 border border-zinc-800 whitespace-nowrap rounded-md hover:bg-zinc-800 hover:text-white hover:border-zinc-700 transition-colors inline-flex items-center gap-1.5 font-poppins-medium flex-shrink-0 group"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
};

export default ProductLabel;
