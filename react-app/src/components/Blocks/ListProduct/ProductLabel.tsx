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
    <div className="w-full flex items-center justify-between gap-3 font-poppins-regular text-zinc-100">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-1 h-5 bg-brand rounded-full flex-shrink-0" />
        <h2 className="text-base sm:text-lg font-poppins-semi tracking-tight text-zinc-100 truncate">
          {children}
        </h2>
        {typeof count === "number" && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] sm:text-xs font-poppins-medium text-zinc-400 flex-shrink-0 tabular-nums">
            {count} item
          </span>
        )}
      </div>
      <Link
        href={source}
        className="text-xs sm:text-sm py-1.5 pl-2 text-zinc-300 whitespace-nowrap hover:text-brand-light transition-colors inline-flex items-center gap-1 font-poppins-medium flex-shrink-0 group"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
};

export default ProductLabel;
