"use client";

import React, { useState } from "react";
import { MegaphoneSimple, X } from "@phosphor-icons/react/dist/ssr";
import {
  useAppSelector,
  useHydrated,
  defaultStoreConfig,
} from "@/store/ReduxProvider";

const AnnouncementBar: React.FC = () => {
  const announcement = useAppSelector((s) => s.catalog.config.announcement);
  const hydrated = useHydrated();
  const [dismissed, setDismissed] = useState(false);

  const text = hydrated ? announcement : defaultStoreConfig.announcement;
  if (dismissed || !text?.trim()) return null;

  return (
    <div className="mb-3 sm:mb-4 bg-[#0f1418]/80 backdrop-blur-sm border border-zinc-800/70 rounded-lg pl-3 pr-1.5 py-1.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <MegaphoneSimple className="w-3.5 h-3.5 text-brand-light flex-shrink-0" aria-hidden="true" />
        <p className="text-xs sm:text-[13px] text-zinc-300 truncate">{text}</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="w-6 h-6 rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900 flex items-center justify-center flex-shrink-0 transition-colors"
        aria-label="Tutup pengumuman"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default AnnouncementBar;
