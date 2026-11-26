"use client";

import React, { useState } from "react";
import { MegaphoneSimple, X } from "@phosphor-icons/react/dist/ssr";
import { useAppSelector, defaultStoreConfig } from "@/store/ReduxProvider";

const AnnouncementBar: React.FC = () => {
  const announcement = useAppSelector((s) => s.catalog.config.announcement);
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const [dismissed, setDismissed] = useState(false);

  const text = hydrated ? announcement : defaultStoreConfig.announcement;
  if (dismissed || !text?.trim()) return null;

  return (
    <div className="mb-4 bg-[#111114]/90 backdrop-blur-sm border border-zinc-800/90 rounded-xl px-3.5 py-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 flex-shrink-0">
          <MegaphoneSimple className="w-3.5 h-3.5" />
        </span>
        <p className="text-xs sm:text-[13px] text-zinc-200 truncate">{text}</p>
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
