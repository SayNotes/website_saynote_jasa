import React from "react";
import {
  ArrowRight,
  UserGear,
  Scroll,
  Sword,
  Trophy,
  MapTrifold,
  Tag,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { InstantLink as Link } from "@/context/InstantNav";

interface ProductLabelProps {
  children: React.ReactNode;
  categoryName?: string;
  count?: number;
  source?: string;
  actionLabel?: string;
}

// Ikon per kategori; kategori baru otomatis memakai ikon kilau
const CATEGORY_ICON: Record<string, Icon> = {
  "Rawat Akun": UserGear,
  "Story & Quest": Scroll,
  "Farming & Build": Sword,
  "Endgame Clear": Trophy,
  "Eksplorasi Map": MapTrifold,
  "Paket Hemat": Tag,
};

const ProductLabel: React.FC<ProductLabelProps> = ({
  children,
  categoryName,
  count,
  source = "/kategori",
  actionLabel = "Lihat semua",
}) => {
  const CategoryIcon = (categoryName && CATEGORY_ICON[categoryName]) || Sparkle;

  return (
    <div className="w-full flex items-center gap-3 text-zinc-100">
      <span
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand text-ink border-2 border-ink flex items-center justify-center flex-shrink-0 -rotate-6 shadow-[0_3px_0_0_#1b7f9b]"
        aria-hidden="true"
      >
        <CategoryIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" weight="bold" />
      </span>

      <h2 className="flex items-baseline gap-2 min-w-0">
        <span className="text-base sm:text-lg font-poppins-semi tracking-tight text-zinc-100 truncate">
          {children}
        </span>
        {typeof count === "number" && (
          <span className="font-price text-xs text-zinc-500 flex-shrink-0">
            {String(count).padStart(2, "0")}
            <span className="sr-only"> layanan</span>
          </span>
        )}
      </h2>

      {/* Garis putus-putus ala struk mengisi ruang sampai tombol */}
      <span
        className="hidden sm:block flex-1 min-w-6 border-t-2 border-dashed border-line"
        aria-hidden="true"
      />

      <Link
        href={source}
        className="ml-auto sm:ml-0 h-8 pl-3 pr-2.5 rounded-lg border-2 border-line bg-card text-xs font-poppins-semi text-zinc-300 hover:text-fg hover:border-brand/60 whitespace-nowrap inline-flex items-center gap-1.5 flex-shrink-0 transition-colors group"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" weight="bold" />
      </Link>
    </div>
  );
};

export default ProductLabel;
