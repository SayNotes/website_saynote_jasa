import React from "react";
import { InstantLink as Link } from "@/context/InstantNav";

const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-zinc-800 bg-[#09090b] mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <img
            src="/images/logo.png"
            alt="Logo"
            className="h-5 object-contain"
          />
          <p className="text-xs text-zinc-500 max-w-sm">
            Layanan top-up game cepat, aman, dan resmi untuk Honkai Star Rail,
            Genshin Impact, serta Arknights: Endfield.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
          <Link href="/home" className="hover:text-white transition-colors">
            Beranda
          </Link>
          <Link href="/cart" className="hover:text-white transition-colors">
            Keranjang
          </Link>
          <Link href="/riwayat" className="hover:text-white transition-colors">
            Live Pembelian
          </Link>
          <Link href="/testimoni" className="hover:text-white transition-colors">
            Testimoni
          </Link>
          <Link href="/profil" className="hover:text-white transition-colors">
            Profil
          </Link>
          <Link href="/dashboard" className="hover:text-white transition-colors">
            Dashboard Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
