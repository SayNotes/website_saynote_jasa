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
  ArrowUpRight,
  SignOut,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { useAppDispatch, logoutUser } from "@/store/ReduxProvider";

interface NavItem {
  id: string;
  label: string;
  icon: Icon;
}

const navGroups: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Operasional",
    items: [
      { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
      { id: "orders", label: "Order & Antrian", icon: ClipboardText },
      { id: "workers", label: "Tim Penjoki", icon: UsersThree },
    ],
  },
  {
    title: "Katalog & Promo",
    items: [
      { id: "products", label: "Layanan & Slot", icon: Gamepad2 },
      { id: "banners", label: "Banner Beranda", icon: Images },
      { id: "coupons", label: "Kupon Diskon", icon: Ticket },
    ],
  },
  {
    title: "Toko",
    items: [
      { id: "testimonials", label: "Testimoni", icon: MessageSquareQuote },
      { id: "users", label: "Pelanggan", icon: Users },
      { id: "settings", label: "Pengaturan", icon: Settings },
    ],
  },
];

interface DashboardSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
  activeJobCount?: number;
  pendingTestimonialCount?: number;
  activeGameCount?: number;
  maintenanceMode?: boolean;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isOpen = false,
  onClose,
  activeTab = "overview",
  onSelectTab,
  activeJobCount = 0,
  pendingTestimonialCount = 0,
  activeGameCount = 4,
  maintenanceMode = false,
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
        className={`fixed md:sticky md:top-0 md:h-screen inset-y-0 left-0 z-50 w-60 bg-[#0d0d10] border-r border-zinc-800/80 px-3.5 py-4 flex flex-col justify-between transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between px-2 pb-3 border-b border-zinc-800/70">
            <Link href="/home" className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="SAYNOTE JOKI"
                width={278}
                height={74}
                sizes="110px"
                className="h-5 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-1">
                <p className="px-2.5 text-[11px] font-poppins-medium uppercase tracking-wider text-zinc-500">
                  {group.title}
                </p>
                <nav className="space-y-0.5 text-sm">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const badgeCount =
                      item.id === "orders"
                        ? activeJobCount
                        : item.id === "testimonials"
                        ? pendingTestimonialCount
                        : 0;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectTab?.(item.id);
                          onClose?.();
                        }}
                        className={`flex items-center justify-between w-full text-left px-2.5 h-9 rounded-md transition-colors ${
                          isActive
                            ? "bg-zinc-800/90 text-white font-poppins-medium"
                            : "text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-4 w-4 flex-shrink-0 ${
                              isActive ? "text-zinc-100" : "text-zinc-500"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {badgeCount > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] tabular-nums font-poppins-medium ${
                              isActive
                                ? "bg-zinc-700 text-white"
                                : "bg-zinc-900 text-zinc-400"
                            }`}
                          >
                            {badgeCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-800/70 space-y-1.5">
          <div className="px-2.5 py-2 rounded-md bg-zinc-950/80 border border-zinc-800/70 flex items-center justify-between text-xs">
            <span className="text-zinc-400">Status Toko</span>
            <span className="inline-flex items-center gap-1.5 text-zinc-200 font-poppins-medium">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  maintenanceMode ? "bg-amber-400" : "bg-emerald-400"
                }`}
              />
              {maintenanceMode ? "Maintenance" : `${activeGameCount}/4 Buka`}
            </span>
          </div>

          <Link
            href="/home"
            className="flex items-center justify-between w-full px-2.5 h-9 rounded-md text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/70 transition-colors"
          >
            <span>Lihat Storefront</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-2.5 h-9 rounded-md text-xs text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <SignOut className="h-3.5 w-3.5" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
