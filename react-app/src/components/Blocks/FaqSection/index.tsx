"use client";

import React, { useState } from "react";
import { CaretDown as ChevronDown } from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    num: "01",
    title: "Pilih game & paket top-up",
    desc: "Pilih game di panel atas lalu tambahkan nominal yang diinginkan ke keranjang.",
  },
  {
    num: "02",
    title: "Masukkan UID & server",
    desc: "Cukup isi User ID dan region server tanpa perlu membagikan password akun.",
  },
  {
    num: "03",
    title: "Klaim kode kupon (opsional)",
    desc: "Masukkan kode voucher pada tiket di keranjang untuk potongan harga otomatis.",
  },
  {
    num: "04",
    title: "Konfirmasi via WhatsApp",
    desc: "Lanjutkan pembayaran ke admin WA dan item langsung diproses ke akunmu.",
  },
];

const faqs = [
  {
    q: "Bagaimana cara menemukan UID game saya?",
    a: "Di Honkai Star Rail & Genshin Impact, UID terdiri dari 9 digit angka di pojok kanan bawah layar saat masuk game (atau di menu Profil). Di Arknights: Endfield, salin langsung dari kartu profil Endministrator.",
  },
  {
    q: "Berapa lama proses top-up masuk ke akun?",
    a: "Rata-rata transaksi selesai dalam 1–5 menit setelah pembayaran terkonfirmasi oleh admin WhatsApp. Riwayat pesanan pribadi dapat dilihat di halaman Profil.",
  },
  {
    q: "Apakah top-up di sini aman dan legal?",
    a: "100% aman dan resmi via UID & Server saja—kami tidak pernah meminta email atau password akun game kamu.",
  },
  {
    q: "Bagaimana cara menggunakan kode kupon?",
    a: "Buka halaman Keranjang, ketik kode kupon (misalnya WELCOME10 atau HSRHEMAT) pada kolom input di dalam kartu tiket, lalu klik Pakai.",
  },
];

const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 border-t border-zinc-800/80">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Kiri: Alur Order Tipografis Bersih */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500 font-poppins-medium">
              Cara Order
            </p>
            <h2 className="text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
              Empat langkah cepat top-up.
            </h2>
          </div>

          <ol className="divide-y divide-zinc-800/70 border-t border-zinc-800/70">
            {steps.map((step) => (
              <li
                key={step.num}
                className="py-3.5 flex items-baseline gap-4 text-left"
              >
                <span className="text-xs font-poppins-semi text-zinc-500 tabular-nums flex-shrink-0">
                  {step.num}
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-xs sm:text-sm font-poppins-medium text-zinc-100">
                    {step.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Kanan: Accordion FAQ Hairline gaya shadcn */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500 font-poppins-medium">
              Bantuan
            </p>
            <h2 className="text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
              Pertanyaan umum
            </h2>
          </div>

          <div className="divide-y divide-zinc-800/80 border-t border-b border-zinc-800/80">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="text-xs sm:text-sm font-poppins-medium text-zinc-200 group-hover:text-white transition-colors">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-zinc-100" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 pr-8 text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
