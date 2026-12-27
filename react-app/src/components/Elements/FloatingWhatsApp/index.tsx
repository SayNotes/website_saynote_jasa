"use client";

import React from "react";
import { WhatsappLogo as MessageCircle } from "@phosphor-icons/react/dist/ssr";
import {
  useAppSelector,
  useHydrated,
  defaultStoreConfig,
} from "@/store/ReduxProvider";
import { useInstantNav } from "@/context/InstantNav";
import { useLang } from "@/lib/i18n";

const FloatingWhatsApp: React.FC = () => {
  const hydrated = useHydrated();
  const { isEn } = useLang();
  const reduxWaNumber = useAppSelector((s) => s.catalog.config.waNumber);
  const cartLen = useAppSelector((s) => s.cart.items.length);
  const waNumber = hydrated ? reduxWaNumber : defaultStoreConfig.waNumber;
  const hasCart = hydrated && cartLen > 0;
  const { view } = useInstantNav();
  const shiftForCartBar = hasCart && (view === "home" || view === "kategori");

  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Halo Admin SAYNOTE JOKI, saya ingin tanya slot & layanan joki game."
  )}`;

  return (
    <a
      href={waLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Live Chat WhatsApp Admin"
      className={`fixed ${
        shiftForCartBar ? "bottom-[88px] sm:bottom-5" : "bottom-4 sm:bottom-5"
      } right-4 sm:right-5 z-40 inline-flex items-center gap-2 p-0 sm:px-3.5 sm:py-2.5 h-12 w-12 sm:h-auto sm:w-auto justify-center rounded-full sm:rounded-md bg-emerald-500 sm:bg-card/95 border border-emerald-400 sm:border-zinc-700 hover:border-emerald-500 text-ink sm:text-zinc-100 hover:text-fg shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-all`}
    >
      <span className="sm:w-7 sm:h-7 rounded-sm sm:bg-emerald-500/15 sm:border sm:border-emerald-500/40 sm:text-emerald-400 flex items-center justify-center flex-shrink-0">
        <MessageCircle className="w-6 h-6 sm:w-4 sm:h-4" weight="fill" />
      </span>
      <span className="hidden sm:inline text-xs font-poppins-semi pr-0.5">
        {isEn ? "WhatsApp Chat" : "Live Chat WA"}
      </span>
    </a>
  );
};

export default FloatingWhatsApp;
