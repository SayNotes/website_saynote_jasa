"use client";

import React from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  SquaresFour as LayoutDashboard,
  ShoppingBag,
  GameController as Gamepad2,
  Images,
  Ticket,
  ChatCenteredText as MessageSquareQuote,
  Users,
  GearSix as Settings,
  X,
  SignOut as LogOut,
  Power,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { useAppDispatch, logoutUser } from "@/store/ReduxProvider";



interface NavItem {
  id: string;
  label: string;
  icon: Icon;
}

const navItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Transaksi & Order", icon: ShoppingBag },
  { id: "products", label: "Produk & Game", icon: Gamepad2 },
  { id: "banners", label: "Banner Carousel", icon: Images },
  { id: "coupons", label: "Kupon & Voucher", icon: Ticket },
  { id: "testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { id: "users", label: "Manajemen User", icon: Users },
  { id: "settings", label: "Pengaturan Toko", icon: Settings },
];

interface DashboardSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isOpen = false,
  onClose,
  activeTab = "overview",
  onSelectTab,
}) => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  return (

    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#121215] border-r border-zinc-800 p-5 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
            <Link href="/home" className="flex items-center">
              <img
                src="/images/logo.png"
                alt="Logo"
                className="h-5 sm:h-6 object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>


          <div className="mb-2.5 px-2 text-[11px] font-poppins-medium uppercase tracking-wider text-zinc-500">
            Menu Utama
          </div>

          <nav className="space-y-1 font-poppins-medium text-xs sm:text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab?.(item.id);
                    onClose?.();
                  }}
                  className={`flex items-center space-x-3 w-full text-left px-3 py-2.5 rounded-md border transition-colors ${
                    isActive
                      ? "bg-blue-600/15 border-blue-500/40 text-blue-400 font-poppins-semi"
                      : "border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 sm:h-5 sm:w-5 ${
                      isActive ? "text-blue-400" : "text-zinc-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-zinc-800 space-y-2.5">
          <div className="px-3 py-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-xs">
            <p className="text-zinc-500">Status Server</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-zinc-200 font-poppins-medium">
                Online, 3 Game Aktif
              </span>
            </div>
          </div>
          <Link
            href="/home"
            className="ui-btn-secondary w-full justify-start gap-2.5 px-3"
          >
            <LogOut className="h-4 w-4 text-zinc-400" />
            <span>Ke Halaman Toko</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full h-9 px-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white text-xs sm:text-sm font-poppins-medium flex items-center gap-2.5 transition-colors"
          >
            <Power className="h-4 w-4" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>

    </>
  );
};

export default DashboardSidebar;
