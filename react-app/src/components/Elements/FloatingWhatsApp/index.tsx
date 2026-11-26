"use client";

import React from "react";
import { WhatsappLogo as MessageCircle } from "@phosphor-icons/react/dist/ssr";
import {
  useAppSelector,
  useHydrated,
  defaultStoreConfig,
} from "@/store/ReduxProvider";
import { useInstantNav } from "@/context/InstantNav";

const FloatingWhatsApp: React.FC = () => {
  const hydrated = useHydrated();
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
        shiftForCartBar ? "bottom-20 sm:bottom-5" : "bottom-5"
      } right-5 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#121215]/95 backdrop-blur-md border border-zinc-700 hover:border-emerald-500 text-zinc-100 hover:text-white shadow-xl transition-all`}
    >
      <span className="w-7 h-7 rounded-sm bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 flex items-center justify-center flex-shrink-0">
        <MessageCircle className="w-4 h-4" />
      </span>
      <span className="hidden sm:inline text-xs font-poppins-semi pr-0.5">
        Live Chat WA
      </span>
    </a>
  );
};

export default FloatingWhatsApp;
