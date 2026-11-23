"use client";

import React from "react";
import {
  Bell,
  UserCircle,
  List as Menu,
  MagnifyingGlass as Search,
  Plus,
} from "@phosphor-icons/react/dist/ssr";

const tabTitles: Record<string, string> = {
  overview: "Dashboard Overview",
  orders: "Manajemen Transaksi & Order",
  products: "Katalog Produk & Game",
  banners: "Manajemen Banner Carousel",
  coupons: "Manajemen Kupon & Voucher",
  testimonials: "Moderasi Testimoni Pembeli",
  users: "Manajemen Pengguna",
  settings: "Pengaturan Toko",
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
    <header className="bg-[#121215]/90 backdrop-blur-md border-b border-zinc-800 px-4 sm:px-6 py-3.5 flex flex-wrap justify-between items-center gap-3 sticky top-0 z-30">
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
          <h1 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
            {tabTitles[activeTab] || "Dashboard Overview"}
          </h1>
          <p className="text-[11px] text-zinc-500 hidden sm:block">
            Panel Admin Top-Up Genshin Impact, Honkai Star Rail & Arknights: Endfield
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
            placeholder="Cari order, produk, user..."
            className="pl-9 pr-3 py-1.5 text-xs bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-blue-500 w-56"
          />
        </div>

        <button
          type="button"
          onClick={onQuickAdd}
          className="ui-btn-primary h-9 px-3 text-xs gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Tambah Produk</span>
        </button>

        <button
          type="button"
          className="relative p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-blue-500" />
        </button>

        <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-md">
          <UserCircle className="h-5 w-5 text-blue-400" />
          <span className="text-xs font-poppins-medium text-zinc-200">
            Admin
          </span>
        </div>
      </div>
    </header>
  );
};

export default DashboardNavbar;
