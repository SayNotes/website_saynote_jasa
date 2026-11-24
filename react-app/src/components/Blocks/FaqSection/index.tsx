"use client";

import React, { useState } from "react";
import { CaretDown as ChevronDown } from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    num: "01",
    title: "Pilih game & paket layanan joki",
    desc: "Pilih layanan joki (Rawat Akun, Endgame Clear, Eksplorasi, Story, atau Build) lalu masukkan ke keranjang.",
  },
  {
    num: "02",
    title: "Isi UID, metode login & jam aman",
    desc: "Tentukan jam aman main dan catatan khusus (mis. jangan pakai Fragile Resin / jangan gacha).",
  },
  {
    num: "03",
    title: "Klaim kupon & konfirmasi via WA",
    desc: "Kirim ringkasan order ke WhatsApp admin resmi untuk verifikasi pembayaran dan serah terima akses aman.",
  },
  {
    num: "04",
    title: "Pantau status & bukti screenshot",
    desc: "Lacak tahap pengerjaan, catatan harian penjoki, dan screenshot before–after lewat halaman Cek Order atau Profil.",
  },
];

const faqs = [
  {
    q: "Apakah jasa joki di SAYNOTE aman dan tanpa cheat?",
    a: "100% dikerjakan manual oleh tim penjoki terverifikasi tanpa script, bot, atau program pihak ketiga. Kami juga tidak pernah menyentuh Primogem, Stellar Jade, atau item penting tanpa izin pemilik akun.",
  },
  {
    q: "Apakah saya harus memasukkan password di website ini?",
    a: "Tidak. Website ini tidak pernah meminta atau menyimpan password akun game kamu. Proses serah terima login/OTP hanya dilakukan langsung dengan admin resmi melalui WhatsApp saat jadwal joki dimulai.",
  },
  {
    q: "Bagaimana jika akun ingin saya mainkan saat joki berlangsung?",
    a: "Kamu cukup cantumkan Jam Aman Login saat checkout (misal 22.00–07.00 WIB). Penjoki hanya login di jam tersebut dan akan konfirmasi sebelum masuk agar tidak tabrakan.",
  },
  {
    q: "Di mana saya bisa melihat status dan bukti pengerjaan joki?",
    a: "Kamu bisa langsung membuka menu Cek Order (tanpa login, cukup masukkan kode Invoice JOK-xxxx atau UID) atau halaman Profil untuk melihat tahap pengerjaan, nama penjoki, catatan update, dan bukti screenshot.",
  },
];

const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 border-t border-zinc-800/80">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Kiri: Alur Order Tipografis Bersih */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.14em] text-zinc-400 font-poppins-medium">
              Cara Order
            </p>
            <h2 className="text-xl sm:text-2xl font-poppins-semi text-zinc-100 tracking-tight">
              Empat langkah cepat order joki.
            </h2>
          </div>

          <ol className="divide-y divide-zinc-800/70 border-t border-zinc-800/70">
            {steps.map((step) => (
              <li
                key={step.num}
                className="py-4 flex items-baseline gap-4 text-left"
              >
                <span className="text-sm font-poppins-semi text-zinc-500 tabular-nums flex-shrink-0">
                  {step.num}
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-poppins-medium text-zinc-100">
                    {step.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Kanan: Accordion FAQ Hairline gaya shadcn */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.14em] text-zinc-400 font-poppins-medium">
              Bantuan
            </p>
            <h2 className="text-xl sm:text-2xl font-poppins-semi text-zinc-100 tracking-tight">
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
                    <span className="text-sm sm:text-base font-poppins-medium text-zinc-200 group-hover:text-white transition-colors">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-zinc-100" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 pr-8 text-sm text-zinc-400 leading-relaxed">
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
