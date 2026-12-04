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
  useHydrated,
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

export default function Header({
  linked = "/cart",
  iconName = "cart",
}: HeaderProps) {
  const dispatch = useAppDispatch();
  const { view, navigate } = useInstantNav();
  const searchQuery = useAppSelector((s) => s.filter.searchQuery);
  const cartItems = useAppSelector((s) => s.cart.items);
  const authUser = useAppSelector((s) => s.auth.user);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hydrated = useHydrated();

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

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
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

  const isCatalogActive = view === "home" || view === "kategori";
  const isTrackActive = view === "cek-order";
  const isLiveActive = view === "riwayat";
  const isProfileActive = view === "profil" || view === "login";

  return (
    <nav className="fixed top-0 z-50 left-0 w-full bg-[#080b0e]/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 gap-3">
        {/* Kiri: Hamburger Mobile + Logo + Navigasi Desktop */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              setIsMobileMenuOpen((prev) => !prev);
            }}
            className="lg:hidden h-9 w-9 rounded-lg border border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors flex items-center justify-center flex-shrink-0"
            aria-label="Menu navigasi"
          >
            {isMobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <List className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/home"
            className="nav-logo flex items-center flex-shrink-0"
          >
            <Image
              src="/images/sn-mark.png"
              alt="SAYNOTE JOKI"
              width={256}
              height={256}
              priority
              sizes="32px"
              className="sm:hidden h-7 w-7 object-contain"
            />
            <Image
              src="/images/logo-saynote.png"
              alt="SAYNOTE JOKI"
              width={664}
              height={196}
              priority
              sizes="120px"
              className="hidden sm:block h-7 lg:h-[30px] w-auto object-contain"
            />
          </Link>

          <span
            aria-hidden="true"
            className="hidden lg:block h-4 w-px bg-zinc-800/90 ml-1"
          />

          <div className="hidden lg:flex items-center gap-1 text-xs xl:text-sm font-poppins-medium">
            <Link
              href="/home"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                isCatalogActive
                  ? "bg-brand/10 text-brand-light border border-brand/20"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent"
              }`}
            >
              Katalog
            </Link>
            <Link
              href="/cek-order"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                isTrackActive
                  ? "bg-brand/10 text-brand-light border border-brand/20"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent"
              }`}
            >
              Cek Order
            </Link>
            <Link
              href="/riwayat"
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                isLiveActive
                  ? "bg-brand/10 text-brand-light border border-brand/20"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent"
              }`}
            >
              Live Pembelian
            </Link>
          </div>
        </div>

        {/* Kanan: Search Terintegrasi + Aksi Akun & Keranjang (Seragam h-9) */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="relative hidden md:flex items-center w-52 lg:w-64 xl:w-72">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari layanan atau game..."
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-zinc-900/75 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-brand/60 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(""))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={toggleSearch}
            className="md:hidden h-9 w-9 rounded-lg border border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors flex items-center justify-center"
            aria-label="Toggle search"
          >
            <Search className="h-4 w-4" />
          </button>

          {displayUser?.role === "Admin" && (
            <Link
              href="/dashboard"
              className="hidden sm:flex h-9 px-3 rounded-lg border border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors items-center gap-1.5 text-xs sm:text-sm font-poppins-medium"
              title="Dashboard Admin"
            >
              <LayoutDashboard className="h-4 w-4 text-orange-400" />
              <span className="hidden lg:inline">Admin</span>
            </Link>
          )}

          <Link
            href={displayUser ? "/profil" : "/login"}
            className={`h-9 w-9 sm:w-auto sm:px-3 rounded-lg border transition-colors flex items-center justify-center gap-1.5 text-xs sm:text-sm font-poppins-medium ${
              isProfileActive
                ? "border-zinc-700 bg-zinc-900 text-white"
                : "border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-zinc-700"
            }`}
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
              <UserCircle className="h-4 w-4 flex-shrink-0" />
            )}
            <span className="hidden sm:inline max-w-[96px] truncate">
              {displayUser ? displayUser.username : "Masuk"}
            </span>
          </Link>

          <Link
            href={linked}
            className={`relative h-9 w-9 rounded-lg transition-colors flex items-center justify-center flex-shrink-0 ${view === "cart" ? "bg-brand/20 border border-brand/50 text-brand-light" : "ui-btn-tonal"}`}
            aria-label={iconName === "cart" ? "Keranjang" : "Beranda"}
          >
            <IconComponent className="h-[18px] w-[18px]" />
            {iconName === "cart" && totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-spark text-ink border-2 border-[#080b0e] text-[10px] font-poppins-semi flex items-center justify-center tabular-nums leading-none">
                {totalCartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#0c1014]/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 space-y-1 text-sm font-poppins-medium">
          <Link
            href="/home"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg transition-colors ${
              isCatalogActive
                ? "bg-zinc-900 text-white"
                : "text-zinc-300 hover:bg-zinc-900/70 hover:text-white"
            }`}
          >
            Katalog Toko
          </Link>
          <Link
            href="/cek-order"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg transition-colors ${
              isTrackActive
                ? "bg-zinc-900 text-white"
                : "text-zinc-300 hover:bg-zinc-900/70 hover:text-white"
            }`}
          >
            Cek Order
          </Link>
          <Link
            href="/riwayat"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg transition-colors ${
              isLiveActive
                ? "bg-zinc-900 text-white"
                : "text-zinc-300 hover:bg-zinc-900/70 hover:text-white"
            }`}
          >
            Live Pembelian
          </Link>
          <Link
            href="/cart"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg transition-colors ${
              view === "cart"
                ? "bg-zinc-900 text-white"
                : "text-zinc-300 hover:bg-zinc-900/70 hover:text-white"
            }`}
          >
            Keranjang Belanja {totalCartCount > 0 ? `(${totalCartCount})` : ""}
          </Link>
          <Link
            href={displayUser ? "/profil" : "/login"}
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2 rounded-lg transition-colors ${
              isProfileActive
                ? "bg-zinc-900 text-white"
                : "text-zinc-300 hover:bg-zinc-900/70 hover:text-white"
            }`}
          >
            {displayUser
              ? `Profil (${displayUser.username})`
              : "Masuk dengan Google"}
          </Link>
          {displayUser?.role === "Admin" && (
            <Link
              href="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-orange-400 hover:bg-zinc-900/70"
            >
              Dashboard Admin
            </Link>
          )}
        </div>
      )}

      {/* Mobile Search Drawer */}
      <div
        className={`fixed top-0 left-0 w-full h-14 sm:h-16 bg-[#080b0e] border-b border-zinc-800 transition-transform duration-200 ${
          isSearchOpen ? "translate-y-0" : "-translate-y-full invisible"
        } md:hidden flex items-center px-4 sm:px-6 gap-2.5 z-50`}
      >
        <div className="relative flex-1 flex items-center">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari layanan atau game..."
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            className="w-full h-9 pl-9 pr-4 bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-lg focus:outline-none focus:border-zinc-600 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={toggleSearch}
          className="h-9 w-9 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center flex-shrink-0"
          aria-label="Close search"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
