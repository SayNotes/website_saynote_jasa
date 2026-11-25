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
    <div className="mb-5 bg-[#121215]/90 backdrop-blur-sm border border-zinc-800/90 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <MegaphoneSimple className="w-4 h-4 text-orange-400 flex-shrink-0" />
        <p className="text-xs sm:text-sm text-zinc-200 truncate">{text}</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="text-zinc-500 hover:text-zinc-200 flex-shrink-0 transition-colors p-0.5"
        aria-label="Tutup pengumuman"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default AnnouncementBar;
