"use client";

import React from "react";
import Image from "next/image";
import type { Icon } from "@phosphor-icons/react";
import {
  SquaresFour as LayoutDashboard,
  ClipboardText,
  UsersThree,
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
  { id: "orders", label: "Order & Antrian Joki", icon: ClipboardText },
  { id: "workers", label: "Tim Penjoki", icon: UsersThree },
  { id: "products", label: "Layanan & Slot", icon: Gamepad2 },
  { id: "banners", label: "Banner Carousel", icon: Images },
  { id: "coupons", label: "Kupon & Voucher", icon: Ticket },
  { id: "testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { id: "users", label: "Pelanggan", icon: Users },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

interface DashboardSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
  activeJobCount?: number;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isOpen = false,
  onClose,
  activeTab = "overview",
  onSelectTab,
  activeJobCount = 0,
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
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#111114] border-r border-zinc-800/90 p-5 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800/80">
            <Link href="/home" className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="SAYNOTE JOKI"
                width={278}
                height={74}
                sizes="110px"
                className="h-5 sm:h-6 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mb-2.5 px-2 text-[11px] font-poppins-medium uppercase tracking-wider text-zinc-500">
            Operasional Joki
          </div>

          <nav className="space-y-1 font-poppins-medium text-sm">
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
                  className={`flex items-center justify-between w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                    isActive
                      ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
                      : "border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 flex-shrink-0 ${
                        isActive ? "text-zinc-950" : "text-zinc-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === "orders" && activeJobCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] tabular-nums font-poppins-semi ${
                        isActive
                          ? "bg-zinc-950 text-zinc-100"
                          : "bg-zinc-900 border border-zinc-800 text-zinc-300"
                      }`}
                    >
                      {activeJobCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-zinc-800/80 space-y-2.5">
          <div className="px-3 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs">
            <p className="text-zinc-500">Status Layanan</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-zinc-200 font-poppins-medium">
                Open Slot, 3 Game Aktif
              </span>
            </div>
          </div>
          <Link
            href="/home"
            className="ui-btn-secondary w-full justify-start gap-2.5 px-3"
          >
            <LogOut className="h-4 w-4 text-zinc-400" />
            <span>Ke Halaman Katalog</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full h-10 px-3 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-600 hover:text-white text-sm font-poppins-medium flex items-center gap-2.5 transition-colors"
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
