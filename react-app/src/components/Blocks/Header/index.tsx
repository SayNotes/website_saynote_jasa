"use client";

import React, { useState } from "react";
import Image from "next/image";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import ThemeToggle from "@/components/Elements/ThemeToggle";
import LanguageToggle from "@/components/Elements/LanguageToggle";
import { useLang } from "@/lib/i18n";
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
  const { isEn } = useLang();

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
    <nav className="fixed top-0 z-50 left-0 w-full bg-page/95 border-b-2 border-line">
      <div className="flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 gap-3">
        {/* Kiri: Hamburger Mobile + Logo + Navigasi Desktop */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              setIsMobileMenuOpen((prev) => !prev);
            }}
            className="lg:hidden nav-icon-btn w-9"
            aria-label="Menu navigasi"
            aria-expanded={isMobileMenuOpen}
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

          <div className="hidden lg:flex items-center gap-1 p-1 ml-2 rounded-xl border-2 border-line bg-sunken text-xs xl:text-sm font-poppins-semi">
            <Link
              href="/home"
              className={`px-3 py-1.5 rounded-lg border-2 transition-[background-color,color,border-color] duration-100 ${
                isCatalogActive
                  ? "bg-brand text-ink border-ink shadow-[0_2px_0_0_#1b7f9b]"
                  : "text-zinc-400 hover:text-fg border-transparent"
              }`}
            >
              {isEn ? "Catalog" : "Katalog"}
            </Link>
            <Link
              href="/cek-order"
              className={`px-3 py-1.5 rounded-lg border-2 transition-[background-color,color,border-color] duration-100 ${
                isTrackActive
                  ? "bg-brand text-ink border-ink shadow-[0_2px_0_0_#1b7f9b]"
                  : "text-zinc-400 hover:text-fg border-transparent"
              }`}
            >
              {isEn ? "Track Order" : "Cek Order"}
            </Link>
            <Link
              href="/riwayat"
              className={`px-3 py-1.5 rounded-lg border-2 transition-[background-color,color,border-color] duration-100 ${
                isLiveActive
                  ? "bg-brand text-ink border-ink shadow-[0_2px_0_0_#1b7f9b]"
                  : "text-zinc-400 hover:text-fg border-transparent"
              }`}
            >
              {isEn ? "Live Orders" : "Live Pembelian"}
            </Link>
          </div>
        </div>

        {/* Kanan: Search Terintegrasi + Aksi Akun & Keranjang (Seragam h-9) */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="relative hidden md:flex items-center w-52 lg:w-64 xl:w-72">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder={isEn ? "Search service, quest, or game..." : "Cari layanan, quest, atau game..."}
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-sunken border-2 border-line text-zinc-100 placeholder:text-zinc-500 rounded-xl focus:outline-none focus:border-brand transition-colors"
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
            className="md:hidden nav-icon-btn w-9"
            aria-label="Cari layanan"
          >
            <Search className="h-4 w-4" />
          </button>

          {displayUser?.role === "Admin" && (
            <Link
              href="/dashboard"
              className="hidden sm:flex nav-icon-btn px-3 gap-1.5 text-xs sm:text-sm font-poppins-medium"
              title="Dashboard Admin"
            >
              <LayoutDashboard className="h-4 w-4 text-orange-400" />
              <span className="hidden lg:inline">Admin</span>
            </Link>
          )}

          <LanguageToggle />
          <ThemeToggle />

          <Link
            href={displayUser ? "/profil" : "/login"}
            className={`nav-icon-btn w-9 sm:w-auto sm:px-3 gap-1.5 text-xs sm:text-sm font-poppins-medium ${
              isProfileActive ? "!border-brand/70 !text-fg" : ""
            }`}
            title={
              displayUser
                ? `${isEn ? "Profile" : "Profil"} ${displayUser.username}`
                : isEn
                ? "Sign In"
                : "Masuk"
            }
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
              {displayUser ? displayUser.username : isEn ? "Sign In" : "Masuk"}
            </span>
          </Link>

          <Link
            href={linked}
            className={`relative h-9 w-9 flex-shrink-0 ${view === "cart" ? "ui-btn-primary !px-0" : "ui-btn-tonal flex items-center justify-center"}`}
            aria-label={iconName === "cart" ? "Keranjang" : "Beranda"}
          >
            <IconComponent className="h-[18px] w-[18px]" />
            {iconName === "cart" && totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-spark text-ink border-2 border-page text-[10px] font-poppins-semi flex items-center justify-center tabular-nums leading-none">
                {totalCartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden px-3 pb-3">
          <div className="sticker-panel p-2 space-y-1 text-sm font-poppins-semi">
          <Link
            href="/home"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-xl border-2 transition-colors ${
              isCatalogActive
                ? "bg-brand/10 border-brand/60 text-fg"
                : "border-transparent text-zinc-300 hover:bg-raised hover:text-fg"
            }`}
          >
            {isEn ? "Store Catalog" : "Katalog Toko"}
          </Link>
          <Link
            href="/cek-order"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-xl border-2 transition-colors ${
              isTrackActive
                ? "bg-brand/10 border-brand/60 text-fg"
                : "border-transparent text-zinc-300 hover:bg-raised hover:text-fg"
            }`}
          >
            {isEn ? "Track Order" : "Cek Order"}
          </Link>
          <Link
            href="/riwayat"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-xl border-2 transition-colors ${
              isLiveActive
                ? "bg-brand/10 border-brand/60 text-fg"
                : "border-transparent text-zinc-300 hover:bg-raised hover:text-fg"
            }`}
          >
            {isEn ? "Live Orders" : "Live Pembelian"}
          </Link>
          <Link
            href="/cart"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-xl border-2 transition-colors ${
              view === "cart"
                ? "bg-brand/10 border-brand/60 text-fg"
                : "border-transparent text-zinc-300 hover:bg-raised hover:text-fg"
            }`}
          >
            {isEn ? "Shopping Cart" : "Keranjang Belanja"} {totalCartCount > 0 ? `(${totalCartCount})` : ""}
          </Link>
          <Link
            href={displayUser ? "/profil" : "/login"}
            onClick={() => setIsMobileMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-xl border-2 transition-colors ${
              isProfileActive
                ? "bg-brand/10 border-brand/60 text-fg"
                : "border-transparent text-zinc-300 hover:bg-raised hover:text-fg"
            }`}
          >
            {displayUser
              ? `${isEn ? "Profile" : "Profil"} (${displayUser.username})`
              : isEn
              ? "Sign in with Google"
              : "Masuk dengan Google"}
          </Link>
          {displayUser?.role === "Admin" && (
            <Link
              href="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl border-2 border-transparent text-orange-400 hover:bg-raised"
            >
              Dashboard Admin
            </Link>
          )}
          </div>
        </div>
      )}

      {/* Mobile Search Drawer */}
      <div
        className={`fixed top-0 left-0 w-full h-14 sm:h-16 bg-page border-b-2 border-line transition-transform duration-200 ${
          isSearchOpen ? "translate-y-0" : "-translate-y-full invisible"
        } md:hidden flex items-center px-4 sm:px-6 gap-2.5 z-50`}
      >
        <div className="relative flex-1 flex items-center">
          <Search className="h-4 w-4 text-zinc-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder={isEn ? "Search service, quest, or game..." : "Cari layanan, quest, atau game..."}
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            className="w-full h-9 pl-9 pr-4 bg-sunken border-2 border-line text-zinc-100 placeholder:text-zinc-500 rounded-xl focus:outline-none focus:border-brand text-sm"
          />
        </div>
        <button
          type="button"
          onClick={toggleSearch}
          className="nav-icon-btn w-9"
          aria-label="Tutup pencarian"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
