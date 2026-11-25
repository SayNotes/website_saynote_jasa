"use client";

import React, { useState } from "react";
import Image from "next/image";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import type { Icon } from "@phosphor-icons/react";
import {
  MagnifyingGlass as Search,
  X,
  ShoppingCart,
  House as Home,
  UserCircle,
  SquaresFour as LayoutDashboard,
  List,
} from "@phosphor-icons/react/dist/ssr";
import {
  useAppDispatch,
  useAppSelector,
  setSearchQuery,
} from "@/store/ReduxProvider";

const icons: Record<string, Icon> = {
  search: Search,
  close: X,
  cart: ShoppingCart,
  home: Home,
  profile: UserCircle,
};

interface HeaderProps {
  linked?: string;
  iconName?: string;
}

export default function Header({ linked = "/cart", iconName = "cart" }: HeaderProps) {
  const dispatch = useAppDispatch();
  const { view, navigate } = useInstantNav();
  const searchQuery = useAppSelector((s) => s.filter.searchQuery);
  const cartItems = useAppSelector((s) => s.cart.items);
  const authUser = useAppSelector((s) => s.auth.user);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hydrated = useAppSelector((s) => s.ui.hydrated);

  const displayUser = hydrated ? authUser : null;
  const totalCartCount = hydrated
    ? cartItems.reduce((sum, item) => sum + item.qty, 0)
    : 0;

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const val = event.target.value;
    dispatch(setSearchQuery(val));
    if (val.trim().length > 0 && view !== "home") {
      navigate("/home");
    }
  };
  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      if (view !== "home") navigate("/home");
      setIsSearchOpen(false);
      setTimeout(() => {
        document
          .getElementById("katalog-layanan")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };
  const toggleSearch = () => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen((prev) => !prev);
  };

  const IconComponent = icons[iconName] || ShoppingCart;

  return (
    <nav className="fixed top-0 z-50 left-0 w-full bg-[#09090b]/85 backdrop-blur-md border-b border-zinc-800/70">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 gap-4">
        {/* Kiri: Hamburger Mobile + Brand + Navigasi Desktop */}
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              setIsMobileMenuOpen((prev) => !prev);
            }}
            className="lg:hidden h-9 w-9 rounded-md border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white flex items-center justify-center"
            aria-label="Menu navigasi"
          >
            {isMobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <List className="h-4 w-4" />
            )}
          </button>

          <Link href="/home" className="nav-logo flex items-center flex-shrink-0">
            <Image
              src="/images/logo.png"
              alt="SAYNOTE JOKI"
              width={278}
              height={74}
              priority
              sizes="110px"
              className="h-5 sm:h-[22px] w-auto object-contain"
            />
          </Link>

          <div className="hidden lg:flex items-center gap-5 text-sm font-poppins-medium text-zinc-400">
            <Link href="/home" className="hover:text-zinc-100 transition-colors">
              Katalog
            </Link>
            <Link href="/cek-order" className="hover:text-zinc-100 transition-colors">
              Cek Order
            </Link>
            <Link href="/riwayat" className="hover:text-zinc-100 transition-colors">
              Live Pembelian
            </Link>
          </div>
        </div>

        {/* Tengah: Search Bar Minimalis */}
        <div className="relative hidden sm:flex flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari item atau game..."
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            className="w-full h-10 pl-10 pr-8 text-sm bg-zinc-900/70 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-zinc-600 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(""))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Kanan: Akun & Keranjang */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSearch}
            className="sm:hidden h-9 w-9 rounded-md border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white flex items-center justify-center"
            aria-label="Toggle search"
          >
            <Search className="h-4 w-4" />
          </button>

          {displayUser?.role === "Admin" && (
            <Link
              href="/dashboard"
              className="hidden sm:flex h-10 px-3 rounded-md border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors items-center gap-1.5 text-sm font-poppins-medium"
              title="Dashboard Admin"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden md:inline">Admin</span>
            </Link>
          )}

          <Link
            href={displayUser ? "/profil" : "/login"}
            className="h-9 sm:h-10 px-3 rounded-md border border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors flex items-center gap-1.5 text-sm font-poppins-medium"
            title={displayUser ? `Profil ${displayUser.username}` : "Masuk"}
          >
            {displayUser?.avatarUrl ? (
              <img
                src={displayUser.avatarUrl}
                alt={displayUser.username}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover border border-zinc-700 flex-shrink-0"
              />
            ) : (
              <UserCircle className="h-4 w-4" />
            )}
            <span className="hidden md:inline max-w-[96px] truncate">
              {displayUser ? displayUser.username : "Masuk"}
            </span>
          </Link>

          <Link
            href={linked}
            className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 transition-colors flex items-center justify-center"
            aria-label={iconName === "cart" ? "Keranjang" : "Beranda"}
          >
            <IconComponent className="h-[18px] w-[18px]" />
            {iconName === "cart" && totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-emerald-500 border-2 border-[#09090b] text-[11px] font-poppins-semi text-zinc-950 flex items-center justify-center tabular-nums leading-none">
                {totalCartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#0e0e11] border-b border-zinc-800 px-4 py-3 space-y-1 text-sm font-poppins-medium">
          <Link
            href="/home"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-zinc-200 hover:bg-zinc-900"
          >
            Katalog Toko
          </Link>
          <Link
            href="/cek-order"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-zinc-200 hover:bg-zinc-900"
          >
            Cek Order
          </Link>
          <Link
            href="/riwayat"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-zinc-200 hover:bg-zinc-900"
          >
            Live Pembelian
          </Link>
          <Link
            href="/cart"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-zinc-200 hover:bg-zinc-900"
          >
            Keranjang Belanja {totalCartCount > 0 ? `(${totalCartCount})` : ""}
          </Link>
          <Link
            href={displayUser ? "/profil" : "/login"}
            onClick={() => setIsMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-md text-zinc-200 hover:bg-zinc-900"
          >
            {displayUser ? `Profil (${displayUser.username})` : "Masuk / Daftar Akun"}
          </Link>
          {displayUser?.role === "Admin" && (
            <Link
              href="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-md text-orange-400 hover:bg-zinc-900"
            >
              Dashboard Admin
            </Link>
          )}
        </div>
      )}

      {/* Mobile Search Drawer */}
      <div
        className={`fixed top-0 left-0 w-full h-14 bg-[#09090b] border-b border-zinc-800 transition-transform duration-200 ${
          isSearchOpen ? "translate-y-0" : "-translate-y-full"
        } sm:hidden flex items-center px-4 gap-2.5 z-50`}
      >
        <div className="relative flex-1 flex items-center">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari item atau game..."
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            className="w-full h-10 pl-9 pr-4 bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-zinc-600 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={toggleSearch}
          className="h-9 w-9 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center"
          aria-label="Close search"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
