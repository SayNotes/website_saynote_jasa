"use client";

import React from "react";
import {
  UserCircle,
  List as Menu,
  MagnifyingGlass as Search,
  Plus,
} from "@phosphor-icons/react/dist/ssr";

const tabTitles: Record<string, string> = {
  overview: "Dashboard Overview",
  orders: "Order & Antrian Joki",
  workers: "Tim Penjoki & Komisi",
  products: "Katalog Layanan & Slot",
  banners: "Manajemen Banner Carousel",
  coupons: "Manajemen Kupon & Voucher",
  testimonials: "Moderasi Testimoni Pelanggan",
  users: "Daftar Pelanggan",
  settings: "Pengaturan Layanan Joki",
};

interface DashboardNavbarProps {
  onMenuClick?: () => void;
  activeTab?: string;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onQuickAdd?: () => void;
}

const DashboardNavbar: React.FC<DashboardNavbarProps> = ({
  onMenuClick,
  activeTab = "overview",
  searchQuery = "",
  onSearchChange,
  onQuickAdd,
}) => {
  return (
    <header className="bg-[#111114]/90 backdrop-blur-md border-b border-zinc-800/90 px-4 sm:px-6 py-3.5 flex flex-wrap justify-between items-center gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-white"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-poppins-semi text-zinc-100 tracking-tight">
            {tabTitles[activeTab] || "Dashboard Overview"}
          </h1>
          <p className="text-xs text-zinc-500 hidden sm:block">
            Panel Operasional Jasa Joki Wuthering Waves, Genshin Impact, Honkai Star Rail & Arknights: Endfield
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="relative hidden lg:flex items-center">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Cari order, layanan, penjoki..."
            className="h-9 pl-9 pr-3 text-xs sm:text-sm bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-zinc-500 w-60"
          />
        </div>

        <button
          type="button"
          onClick={onQuickAdd}
          className="ui-btn-primary h-9 px-3.5 text-xs sm:text-sm gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Layanan Baru</span>
        </button>

        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 h-9 rounded-md">
          <UserCircle className="h-4 w-4 text-orange-400" />
          <span className="text-xs sm:text-sm font-poppins-medium text-zinc-200">
            Admin
          </span>
        </div>
      </div>
    </header>
  );
};

export default DashboardNavbar;
