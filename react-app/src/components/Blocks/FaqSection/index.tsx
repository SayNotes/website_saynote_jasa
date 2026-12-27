"use client";

import React, { useState } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  ArrowRight,
  ShoppingCartSimple,
  QrCode,
  WhatsappLogo,
  MagnifyingGlass,
  Plus,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { useLang } from "@/lib/i18n";

const stepsId: { title: string; desc: string; icon: Icon }[] = [
  { title: "Pilih layanan", desc: "Masukkan paket ke keranjang.", icon: ShoppingCartSimple },
  { title: "Bayar via QRIS", desc: "Tanpa isi UID/password, tanpa biaya admin.", icon: QrCode },
  { title: "Chat Admin", desc: "Kirim detail akun & jam main lewat WhatsApp.", icon: WhatsappLogo },
  { title: "Pantau progres", desc: "Cek status & bukti dengan kode invoice.", icon: MagnifyingGlass },
];

const stepsEn: { title: string; desc: string; icon: Icon }[] = [
  { title: "Pick services", desc: "Add your packages to the cart.", icon: ShoppingCartSimple },
  { title: "Pay via QRIS", desc: "No UID/password form, Rp 0 admin fee.", icon: QrCode },
  { title: "Chat Admin", desc: "Share account details & play hours via WhatsApp.", icon: WhatsappLogo },
  { title: "Track progress", desc: "Check live status & screenshots via invoice code.", icon: MagnifyingGlass },
];

const faqsId = [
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

const faqsEn = [
  {
    q: "Is everything done 100% manually without cheats?",
    a: "Yes. Every order is played manually by verified boosters — zero scripts, macros, bots, or mods. Rare items and pulls are never touched without your permission.",
  },
  {
    q: "Why don't you ask for UID or password at checkout?",
    a: "To keep checkout fast and protect your account privacy. Account login details and OTP are only coordinated directly via our official Admin WhatsApp.",
  },
  {
    q: "Can I still play on my account while the order is running?",
    a: "Yes. Just let Admin know your usual play hours — our booster will only log in outside your schedule.",
  },
  {
    q: "Is there any extra admin fee for QRIS?",
    a: "No, Rp 0 admin fee. QRIS works with DANA, GoPay, OVO, ShopeePay, and all Indonesian M-Banking apps.",
  },
  {
    q: "How do I track my order progress?",
    a: "Open Track Order and enter your invoice code (e.g. JOK-A1B2C3) — no login required. Signing in with Google also saves your order history & proof screenshots in Profile.",
  },
];

/** Judul bagian, sama seperti judul baris katalog (garis cyan di kiri). */
const SectionTitle: React.FC<{ children: React.ReactNode; aside?: React.ReactNode }> = ({
  children,
  aside,
}) => (
  <div className="flex items-center justify-between gap-3 mb-4">
    <h2 className="flex items-center gap-2.5 text-lg sm:text-xl font-poppins-semi text-zinc-100 tracking-tight">
      <span className="w-1 h-5 rounded-full bg-brand" aria-hidden="true" />
      {children}
    </h2>
    {aside}
  </div>
);

const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { isEn } = useLang();
  const steps = isEn ? stepsEn : stepsId;
  const faqs = isEn ? faqsEn : faqsId;

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 sm:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 text-left">
        {/* ===== Cara order ===== */}
        <div className="lg:col-span-5">
          <SectionTitle>{isEn ? "How to order" : "Cara order"}</SectionTitle>

          <ol className="grid grid-cols-2 gap-3">
            {steps.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <li key={step.title} className="sticker-card p-3.5 sm:p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-price w-9 h-9 rounded-xl bg-brand text-ink border-2 border-ink flex items-center justify-center text-base -rotate-6 shadow-[0_3px_0_0_#1b7f9b]"
                      aria-hidden="true"
                    >
                      {idx + 1}
                    </span>
                    <StepIcon className="w-5 h-5 text-zinc-500" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-[15px] font-poppins-semi text-zinc-100 leading-snug">
                      <span className="sr-only">Langkah {idx + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <Link
            href="/cek-order"
            className="ui-btn-secondary mt-4 w-full h-11 justify-between gap-2 group"
          >
            <span className="flex items-center gap-2">
              <MagnifyingGlass className="w-4 h-4" />
              {isEn ? "Already ordered? Track your order" : "Sudah order? Lacak pesananmu"}
            </span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* ===== Pertanyaan umum ===== */}
        <div className="lg:col-span-7">
          <SectionTitle>{isEn ? "FAQ" : "Pertanyaan umum"}</SectionTitle>

          <div className="flex flex-col gap-2.5">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const buttonId = `faq-button-${idx}`;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border-2 transition-[border-color,box-shadow,background-color] duration-150 ${
                    isOpen
                      ? "bg-card border-brand/70 shadow-[0_4px_0_0_#1b7f9b]"
                      : "bg-card border-line hover:border-line-strong shadow-[0_3px_0_0_var(--shadow-hard)]"
                  }`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span
                        className={`text-sm sm:text-[15px] font-poppins-semi leading-snug transition-colors ${
                          isOpen ? "text-fg" : "text-zinc-200"
                        }`}
                      >
                        {item.q}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-[transform,background-color,border-color,color] duration-200 ${
                          isOpen
                            ? "bg-brand border-ink text-ink rotate-45"
                            : "bg-raised border-line-strong text-zinc-400"
                        }`}
                        aria-hidden="true"
                      >
                        <Plus className="w-4 h-4" weight="bold" />
                      </span>
                    </button>
                  </h3>
                  {/* grid-rows 0fr -> 1fr: buka/tutup halus tanpa tinggi tetap */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-4 sm:px-5 pb-4 pr-14 text-[13px] sm:text-sm text-zinc-400 leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  </div>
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
