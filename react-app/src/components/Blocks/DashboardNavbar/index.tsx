"use client";

import React, { useEffect, useState } from "react";
import {
  List as Menu,
  Plus,
  ArrowsClockwise,
} from "@phosphor-icons/react/dist/ssr";

const timeAgo = (at: number, now: number) => {
  const sec = Math.max(0, Math.round((now - at) / 1000));
  if (sec < 10) return "baru saja";
  if (sec < 60) return `${sec} dtk lalu`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} mnt lalu`;
  return new Date(at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
};

const tabMeta: Record<string, { title: string; desc: string }> = {
  overview: {
    title: "Ringkasan Operasional",
    desc: "Pantau antrian aktif, komisi penjoki, dan pendapatan bersih toko",
  },
  orders: {
    title: "Order & Antrian Joki",
    desc: "Ubah status pengerjaan, tugaskan penjoki, dan unggah bukti screenshot",
  },
  workers: {
    title: "Tim Penjoki",
    desc: "Kelola anggota penjoki, beban slot aktif, dan persentase komisi",
  },
  products: {
    title: "Layanan & Slot",
    desc: "Atur status buka/tutup game, daftar paket joki, varian, dan kuota slot",
  },
  banners: {
    title: "Banner Beranda",
    desc: "Atur slide banner 16:9 yang tampil di halaman utama",
  },
  coupons: {
    title: "Kupon Diskon",
    desc: "Kelola kode voucher potongan harga dan batas kuota klaim",
  },
  settings: {
    title: "Pengaturan Toko",
    desc: "Konfigurasi profil toko, nomor WhatsApp admin, dan mode maintenance",
  },
};

interface DashboardNavbarProps {
  onMenuClick?: () => void;
  activeTab?: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  syncStatus?: "loading" | "ready" | "error";
  syncedAt?: number | null;
  onRefresh?: () => void;
}

const DashboardNavbar: React.FC<DashboardNavbarProps> = ({
  onMenuClick,
  activeTab = "overview",
  primaryActionLabel,
  onPrimaryAction,
  syncStatus = "ready",
  syncedAt = null,
  onRefresh,
}) => {
  const current = tabMeta[activeTab] || tabMeta.overview;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(t);
  }, []);
  const loading = syncStatus === "loading";
  const syncLabel = loading
    ? "Menyinkronkan..."
    : syncStatus === "error"
    ? "Gagal sinkron"
    : syncedAt
    ? `Sinkron ${timeAgo(syncedAt, now)}`
    : "Belum sinkron";

  return (
    <header className="bg-[#080b0e]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-white"
          aria-label="Buka menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-poppins-semi text-zinc-100 tracking-tight truncate">
            {current.title}
          </h1>
          <p className="text-xs text-zinc-500 hidden sm:block truncate">
            {current.desc}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Muat ulang data dari database"
            aria-label={`Muat ulang data. ${syncLabel}`}
            className="inline-flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-md border border-zinc-800 bg-zinc-900/70 text-xs text-zinc-300 hover:text-white hover:border-zinc-600 disabled:opacity-70 transition-colors"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                syncStatus === "error"
                  ? "bg-rose-400"
                  : loading
                  ? "bg-amber-400"
                  : "bg-emerald-400"
              }`}
            />
            <span className="hidden lg:inline tabular-nums">{syncLabel}</span>
            <ArrowsClockwise
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        )}
        {primaryActionLabel && onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            aria-label={primaryActionLabel}
            className="ui-btn-primary h-9 px-2.5 sm:px-3.5 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" weight="bold" />
            <span className="hidden sm:inline">{primaryActionLabel}</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default DashboardNavbar;
