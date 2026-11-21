"use client";

import React, { useState } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import { Search, X, ShoppingCart, Home, UserCircle, LucideIcon } from "lucide-react";


const icons: Record<string, LucideIcon> = {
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
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) =>
    setSearchQuery(event.target.value);
  const toggleSearch = () => setIsSearchOpen(!isSearchOpen);

  const IconComponent = icons[iconName] || ShoppingCart;

  return (
    <nav className="fixed top-0 z-50 left-0 w-full bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18">
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            prefetch={true}
            className="p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
            title="Account / Login"
          >
            <UserCircle className="h-5 w-5" />
          </Link>
          <Link href="/home" prefetch={true} className="nav-logo flex items-center">
            <img className="h-5 sm:h-6 object-contain" src="/images/logo.png" alt="Logo" />
          </Link>
        </div>


        <div className="relative hidden sm:flex w-1/2 max-w-md">
          <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari karakter, light cone, atau item..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
          />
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
            prefetch={true}
            className="relative p-2 rounded-md bg-blue-600 border border-blue-500 text-white hover:bg-blue-500 transition-colors"
          >
            <IconComponent className="h-5 w-5" />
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
