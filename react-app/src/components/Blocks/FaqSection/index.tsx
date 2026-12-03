"use client";

import React, { useState } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import { CaretDown as ChevronDown, ArrowRight } from "@phosphor-icons/react/dist/ssr";

const steps = [
  { title: "Pilih layanan", desc: "Masukkan paket ke keranjang." },
  { title: "Bayar via QRIS", desc: "Tanpa isi UID/password, tanpa biaya admin." },
  { title: "Chat Admin", desc: "Kirim detail akun & jam main lewat WhatsApp." },
  { title: "Pantau progres", desc: "Cek status & bukti dengan kode invoice." },
];

const faqs = [
  {
    q: "Dikerjakan manual tanpa cheat?",
    a: "Ya. Semua pesanan dikerjakan manual oleh penjoki terverifikasi, tanpa script, macro, bot, atau mod. Item langka tidak dipakai tanpa izin pemilik akun.",
  },
  {
    q: "Kenapa tidak diminta UID atau password?",
    a: "Supaya checkout cepat dan privasi akun terjaga. Detail akun dan OTP cukup dikirim lewat WhatsApp resmi Admin.",
  },
  {
    q: "Akun masih bisa saya mainkan sendiri?",
    a: "Bisa. Infokan jam main Anda ke Admin, penjoki hanya login di luar jam tersebut.",
  },
  {
    q: "Ada biaya tambahan untuk QRIS?",
    a: "Tidak, biaya admin Rp 0. QRIS bisa dibayar dari DANA, GoPay, OVO, ShopeePay, dan semua M-Banking.",
  },
  {
    q: "Bagaimana cara melacak pesanan?",
    a: "Buka Cek Order dan masukkan kode invoice (contoh: JOK-A1B2C3), tanpa login. Jika masuk dengan Google, riwayat & bukti tersimpan di Profil.",
  },
];

const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12 sm:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 text-left">
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 tracking-tight">Cara order</h2>
            <Link href="/cek-order" className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-300 hover:text-brand-light font-poppins-medium transition-colors group">
              <span>Lacak pesanan</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ol className="grid grid-cols-2 gap-2.5">
            {steps.map((step, idx) => (
              <li key={step.title} className="rounded-xl bg-[#0f1418] border border-zinc-800/80 p-3 sm:p-3.5">
                <span className="text-xs font-poppins-semi text-brand-light tabular-nums">{idx + 1}</span>
                <h3 className="mt-1 text-[13px] sm:text-sm font-poppins-semi text-zinc-100 leading-snug">{step.title}</h3>
                <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7">
          <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100 tracking-tight mb-2">Pertanyaan umum</h2>
          <div className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left group"
                  >
                    <span className={`text-[13px] sm:text-sm font-poppins-medium leading-snug transition-colors ${isOpen ? "text-white" : "text-zinc-300 group-hover:text-white"}`}>
                      {item.q}
                    </span>
                    <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-brand-light" : "text-zinc-500"}`} />
                  </button>
                  {isOpen && <p className="pb-4 pr-8 text-xs sm:text-sm text-zinc-400 leading-relaxed">{item.a}</p>}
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
