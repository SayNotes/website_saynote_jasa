"use client";

import React, { useState, useEffect } from "react";
import { MegaphoneSimple, X } from "@phosphor-icons/react/dist/ssr";
import { useAppSelector } from "@/store/ReduxProvider";

const AnnouncementBar: React.FC = () => {
  const announcement = useAppSelector((s) => s.catalog.config.announcement);
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || dismissed || !announcement?.trim()) return null;

  return (
    <div className="mb-4 bg-[#121215]/90 backdrop-blur-sm border border-zinc-800 rounded-md px-3.5 py-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <MegaphoneSimple className="w-4 h-4 text-orange-400 flex-shrink-0" />
        <p className="text-xs text-zinc-200 truncate">{announcement}</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="text-zinc-500 hover:text-zinc-200 flex-shrink-0 transition-colors"
        aria-label="Tutup pengumuman"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default AnnouncementBar;
