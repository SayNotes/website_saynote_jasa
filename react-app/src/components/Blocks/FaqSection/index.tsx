"use client";

import React, { useState } from "react";
import {
  CaretDown as ChevronDown,
  Question as HelpCircle,
  ShieldCheck,
  Lightning as Zap,
  Ticket,
  MagnifyingGlass as Search,
} from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    icon: Search,
    title: "1. Pilih Game & Paket",
    desc: "Pilih game (HSR, Genshin, atau Endfield) lalu tambahkan nominal top-up ke keranjang.",
  },
  {
    icon: ShieldCheck,
    title: "2. Masukkan UID & Server",
    desc: "Cukup masukkan UID & Server tanpa perlu password akun. Login untuk simpan UID otomatis.",
  },
  {
    icon: Ticket,
    title: "3. Klaim Kode Kupon",
    desc: "Masukkan kode voucher pada tiket holografik di keranjang untuk potongan harga tambahan.",
  },
  {
    icon: Zap,
    title: "4. Checkout & Proses Kilat",
    desc: "Konfirmasi lewat WhatsApp admin, lalu pantau status invoice secara live di halaman Riwayat.",
  },
];

const faqs = [
  {
    q: "Bagaimana cara menemukan UID game saya?",
    a: "Di Honkai Star Rail & Genshin Impact, UID terdiri dari 9 digit angka yang tertera di pojok kanan bawah layar saat masuk game (atau di menu Profil). Di Arknights: Endfield, UID bisa disalin langsung dari kartu profil Endministrator.",
  },
  {
    q: "Berapa lama proses top-up masuk ke akun?",
    a: "Rata-rata transaksi selesai dalam 1–5 menit setelah pembayaran terkonfirmasi oleh admin WhatsApp. Kamu dapat melacak status pesanan menggunakan kode Invoice (TRX-...) di halaman Riwayat.",
  },
  {
    q: "Apakah top-up di SAYNOTE aman dan legal?",
    a: "100% aman dan resmi via UID & Server saja—kami tidak pernah meminta email atau password akun game kamu. Semua transaksi tercatat dengan invoice dan bukti testimoni.",
  },
  {
    q: "Bagaimana cara menggunakan kode kupon di keranjang?",
    a: "Buka halaman Keranjang (/cart), ketik kode kupon (misalnya WELCOME10 atau HSRHEMAT) pada kolom input di dalam kartu tiket holografik, lalu klik Pakai. Potongan otomatis diterapkan ke Total Pembayaran.",
  },
];

const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section space-y-6">
      {/* Panduan Singkat Cara Order */}
      <div className="space-y-3">
        <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
          Cara Order Top-Up
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="bg-[#121215] border border-zinc-800 rounded-md p-4 flex flex-col gap-2"
              >
                <div className="w-8 h-8 rounded-md bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-xs sm:text-sm font-poppins-semi text-white">
                  {step.title}
                </h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accordion FAQ */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-blue-400" />
          <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
            Pertanyaan Umum (FAQ)
          </h2>
        </div>

        <div className="bg-[#121215] border border-zinc-800 rounded-md divide-y divide-zinc-800 overflow-hidden">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-zinc-900/50 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-poppins-medium text-zinc-100">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-blue-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-zinc-400 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
