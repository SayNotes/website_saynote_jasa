"use client";

import React, { useState, useEffect } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import type { Icon } from "@phosphor-icons/react";
import {
  MagnifyingGlass as Search,
  X,
  ShoppingCart,
  House as Home,
  UserCircle,
  SquaresFour as LayoutDashboard,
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
  const searchQuery = useAppSelector((s) => s.filter.searchQuery);
  const cartItems = useAppSelector((s) => s.cart.items);
  const authUser = useAppSelector((s) => s.auth.user);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayUser = mounted ? authUser : null;
  const totalCartCount = mounted
    ? cartItems.reduce((sum, item) => sum + item.qty, 0)
    : 0;

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) =>
    dispatch(setSearchQuery(event.target.value));
  const toggleSearch = () => setIsSearchOpen(!isSearchOpen);

  const IconComponent = icons[iconName] || ShoppingCart;

  return (
    <nav className="fixed top-0 z-50 left-0 w-full bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={
              displayUser
                ? displayUser.role === "Admin"
                  ? "/dashboard"
                  : "/profil"
                : "/login"
            }
            className="p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors flex items-center gap-2"
            title={
              displayUser
                ? displayUser.role === "Admin"
                  ? `Dashboard Admin (${displayUser.username})`
                  : `Profil ${displayUser.username}`
                : "Account / Login"
            }
          >
            {displayUser?.role === "Admin" ? (
              <LayoutDashboard className="h-5 w-5 text-blue-400" />
            ) : (
              <UserCircle className="h-5 w-5" />
            )}
            {displayUser && (
              <span className="hidden md:inline text-xs font-poppins-medium text-zinc-200 max-w-[90px] truncate">
                {displayUser.username}
              </span>
            )}
          </Link>
          {displayUser?.role === "Admin" && (
            <Link
              href="/profil"
              className="p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
              title="Profil & UID Tersimpan"
            >
              <UserCircle className="h-5 w-5" />
            </Link>
          )}
          <Link href="/home" className="nav-logo flex items-center">
            <img className="h-5 sm:h-6 object-contain" src="/images/logo.png" alt="Logo" />
          </Link>
        </div>

        <div className="relative hidden sm:flex w-1/2 max-w-md">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari item, pass, shard, atau game..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-8 py-2 text-xs sm:text-sm bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(""))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSearch}
            className="sm:hidden p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
            aria-label="Toggle search"
          >
            <Search className="h-5 w-5" />
          </button>
          <Link
            href={linked}
            className="relative p-2 rounded-md bg-blue-600 border border-blue-500 text-white hover:bg-blue-500 transition-colors"
          >
            <IconComponent className="h-5 w-5" />
            {iconName === "cart" && totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 border border-[#09090b] text-[10px] font-poppins-semi text-zinc-950 flex items-center justify-center">
                {totalCartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search Drawer */}
      <div
        className={`fixed top-0 left-0 w-full h-16 bg-[#09090b] border-b border-zinc-800 transition-transform duration-300 ${
          isSearchOpen ? "translate-y-0" : "-translate-y-full"
        } sm:hidden flex items-center px-4 gap-3 z-50`}
      >
        <div className="relative flex-1 flex items-center">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Mau cari apa kak..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-blue-500 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={toggleSearch}
          className="p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
          aria-label="Close search"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </nav>
  );
}
