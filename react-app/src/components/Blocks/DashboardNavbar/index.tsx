"use client";

import React from "react";
import {
  List as Menu,
  Plus,
} from "@phosphor-icons/react/dist/ssr";

const tabMeta: Record<string, { title: string; desc: string }> = {
  overview: {
    title: "Ringkasan Operasional",
    desc: "Pantau antrian aktif, komisi penjoki, dan pendapatan bersih toko",
  },
  orders: {
    title: "Order & Antrian Joki",
    desc: "Ubah status pengerjaan, tugaskan penjoki, dan unggah bukti screenshot",
  },
  workers: {
    title: "Tim Penjoki",
    desc: "Kelola anggota penjoki, beban slot aktif, dan persentase komisi",
  },
  products: {
    title: "Layanan & Slot",
    desc: "Atur status buka/tutup game, daftar paket joki, varian, dan kuota slot",
  },
  banners: {
    title: "Banner Beranda",
    desc: "Atur slide banner 16:9 yang tampil di halaman utama",
  },
  coupons: {
    title: "Kupon Diskon",
    desc: "Kelola kode voucher potongan harga dan batas kuota klaim",
  },
  testimonials: {
    title: "Moderasi Testimoni",
    desc: "Setujui atau sembunyikan ulasan pelanggan sebelum tampil publik",
  },
  users: {
    title: "Data Pelanggan",
    desc: "Daftar akun pelanggan terdaftar dan pengaturan role akses",
  },
  settings: {
    title: "Pengaturan Toko",
    desc: "Konfigurasi profil toko, nomor WhatsApp admin, dan mode maintenance",
  },
};

interface DashboardNavbarProps {
  onMenuClick?: () => void;
  activeTab?: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
}

const DashboardNavbar: React.FC<DashboardNavbarProps> = ({
  onMenuClick,
  activeTab = "overview",
  primaryActionLabel,
  onPrimaryAction,
}) => {
  const current = tabMeta[activeTab] || tabMeta.overview;

  return (
    <header className="bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center gap-3 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-white"
          aria-label="Buka menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-poppins-semi text-zinc-100 tracking-tight truncate">
            {current.title}
          </h1>
          <p className="text-xs text-zinc-500 hidden sm:block truncate">
            {current.desc}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-shrink-0">
        {primaryActionLabel && onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" weight="bold" />
            <span>{primaryActionLabel}</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default DashboardNavbar;
