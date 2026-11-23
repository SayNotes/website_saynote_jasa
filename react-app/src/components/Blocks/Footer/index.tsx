import React from "react";
import { InstantLink as Link } from "@/context/InstantNav";

const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-zinc-800/80 bg-[#09090b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <img
            src="/images/logo.png"
            alt="Logo"
            className="h-5 object-contain opacity-90"
          />
          <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
            Top-up resmi via UID untuk Honkai Star Rail, Genshin Impact, dan
            Arknights: Endfield.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400 font-poppins-medium">
          <Link href="/home" className="hover:text-zinc-100 transition-colors">
            Beranda
          </Link>
          <Link href="/cart" className="hover:text-zinc-100 transition-colors">
            Keranjang
          </Link>
          <Link href="/riwayat" className="hover:text-zinc-100 transition-colors">
            Live Pembelian
          </Link>
          <Link href="/testimoni" className="hover:text-zinc-100 transition-colors">
            Testimoni
          </Link>
          <Link href="/profil" className="hover:text-zinc-100 transition-colors">
            Profil
          </Link>
          <Link href="/dashboard" className="hover:text-zinc-100 transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
