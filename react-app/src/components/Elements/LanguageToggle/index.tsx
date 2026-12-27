"use client";

import React from "react";
import { Globe } from "@phosphor-icons/react/dist/ssr";
import { useLang } from "@/lib/i18n";

interface LanguageToggleProps {
  className?: string;
  compact?: boolean;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({
  className = "",
  compact = false,
}) => {
  const { lang, mounted, toggleLang } = useLang();
  const isEn = mounted && lang === "en";
  const label = isEn
    ? "Ganti ke Bahasa Indonesia (ID)"
    : "Switch to English (EN)";

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleLang}
        className={`inline-flex items-center gap-1 h-7 px-2 rounded-lg border border-zinc-800 bg-zinc-900/90 hover:border-zinc-600 text-[11px] font-poppins-semi text-zinc-200 transition-colors flex-shrink-0 ${className}`}
        aria-label={label}
        title={label}
      >
        <Globe className="w-3.5 h-3.5 text-brand-deep dark:text-brand" weight="bold" />
        <span>{isEn ? "EN" : "ID"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleLang}
      className={`nav-icon-btn px-2.5 gap-1.5 text-xs font-poppins-semi ${className}`}
      aria-label={label}
      title={label}
    >
      <Globe className="h-4 w-4 flex-shrink-0" weight="bold" />
      <span className="leading-none">{isEn ? "EN" : "ID"}</span>
    </button>
  );
};

export default LanguageToggle;
