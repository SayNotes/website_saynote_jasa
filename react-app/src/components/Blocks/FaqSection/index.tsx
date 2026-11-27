"use client";

import React, { useState } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  CaretDown as ChevronDown,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    num: "01",
    title: "Pilih layanan & masukkan keranjang",
    desc: "Pilih paket Rawat Akun, Quest, Eksplorasi, Endgame, atau jumlah material yang dibutuhkan.",
  },
  {
    num: "02",
    title: "Express Checkout & QRIS (Rp 0 Admin)",
    desc: "Buat kode invoice resmi tanpa repot mengisi form UID/password, lalu bayar via QRIS All-Payment.",
  },
  {
    num: "03",
    title: "Koordinasi aman di WhatsApp Admin",
    desc: "Sampaikan detail akun & jadwal jam main langsung melalui chat resmi Admin setelah invoice terbit.",
  },
  {
    num: "04",
    title: "Pantau progres & bukti screenshot",
    desc: "Lacak tahapan pengerjaan beserta foto bukti selesai memakai Kode Invoice (JOK-XXXXXX) kapan saja.",
  },
];

const faqs = [
  {
    q: "Apakah pengerjaan di SAYNOTE JOKI 100% manual tanpa cheat?",
    a: "Ya, seluruh pesanan dikerjakan murni dengan tangan oleh penjoki terverifikasi tanpa script, macro, bot, maupun mod pihak ketiga. Kami juga tidak pernah menyentuh Primogem, Astrite, Stellar Jade, atau item langka tanpa izin pemilik akun.",
  },
  {
    q: "Kenapa saat checkout tidak diminta mengisi UID atau password?",
    a: "Agar proses pemesanan jauh lebih cepat dan privasi akun Anda terjaga. Anda bebas memesan untuk satu maupun banyak akun game berbeda, lalu detail akun dan OTP cukup dikoordinasikan langsung di chat WhatsApp resmi Admin.",
  },
  {
    q: "Bagaimana jika akun ingin tetap saya mainkan sendiri?",
    a: "Cukup infokan jadwal jam main Anda kepada Admin di WhatsApp (misalnya akun dipakai sendiri pukul 19.00–22.00 WIB). Penjoki hanya akan login di luar jam tersebut agar sesi tidak pernah bertabrakan.",
  },
  {
    q: "Apakah pembayaran QRIS dikenakan biaya tambahan?",
    a: "Tidak ada biaya tambahan (Rp 0 Biaya Admin). QRIS resmi TOKO SAYNOTE mendukung pembayaran instan dari DANA, GoPay, OVO, ShopeePay, SeaBank, BCA, Mandiri, BRI, dan seluruh aplikasi M-Banking.",
  },
  {
    q: "Bagaimana cara melacak status dan melihat bukti pengerjaan?",
    a: "Buka halaman Cek Order dan klik atau masukkan Kode Invoice resmi Anda (contoh: JOK-A1B2C3) tanpa perlu login. Jika Anda masuk dengan akun Google, seluruh riwayat invoice dan foto bukti juga tersimpan permanen di halaman Profil.",
  },
];

const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Kiri: Kartu Alur Express Checkout */}
        <div className="lg:col-span-5 bg-[#111114] border border-zinc-800/90 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6 text-left">
          <div className="space-y-5">
            <div className="space-y-1.5 pb-4 border-b border-zinc-800/80">
              <p className="text-[11px] uppercase tracking-[0.14em] text-emerald-400 font-poppins-semi">
                Alur Pemesanan
              </p>
              <h2 className="text-lg sm:text-xl font-poppins-semi text-white tracking-tight">
                Empat langkah praktis tanpa isi UID.
              </h2>
            </div>

            <ol className="relative space-y-4">
              {steps.map((step, idx) => (
                <li key={step.num} className="relative flex items-start gap-3.5">
                  {idx < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-3.5 top-7 -bottom-4 w-px bg-zinc-800/90"
                    />
                  )}
                  <span className="relative z-10 w-7 h-7 rounded-md bg-zinc-950 border border-zinc-800 text-xs font-poppins-semi text-zinc-200 tabular-nums flex items-center justify-center flex-shrink-0">
                    {step.num}
                  </span>
                  <div className="space-y-0.5 pt-0.5 min-w-0">
                    <h3 className="text-sm font-poppins-semi text-zinc-100 leading-snug">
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

          <div className="pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              href="/cek-order"
              className="inline-flex items-center gap-1 text-zinc-200 hover:text-white font-poppins-medium transition-colors"
            >
              <span>Lacak Kode Invoice</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
            </Link>
            <Link
              href="/riwayat"
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 font-poppins-medium transition-colors"
            >
              <span>Lihat Live Antrian</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Kanan: Kartu Accordion Pertanyaan Umum */}
        <div className="lg:col-span-7 bg-[#111114] border border-zinc-800/90 rounded-xl p-5 sm:p-6 flex flex-col text-left">
          <div className="space-y-1.5 pb-4 border-b border-zinc-800/80">
            <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-400 font-poppins-semi">
              Pusat Bantuan
            </p>
            <h2 className="text-lg sm:text-xl font-poppins-semi text-white tracking-tight">
              Pertanyaan yang sering diajukan
            </h2>
          </div>

          <div className="divide-y divide-zinc-800/80">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={idx} className="transition-colors">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-3.5 flex items-start justify-between gap-4 text-left group"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="text-xs font-poppins-semi text-zinc-500 tabular-nums flex-shrink-0">
                        0{idx + 1}
                      </span>
                      <span
                        className={`text-sm font-poppins-medium leading-snug transition-colors ${
                          isOpen
                            ? "text-white"
                            : "text-zinc-200 group-hover:text-white"
                        }`}
                      >
                        {item.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-zinc-100"
                          : "text-zinc-500 group-hover:text-zinc-300"
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 pl-7 pr-4 text-xs sm:text-sm text-zinc-400 leading-relaxed">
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
