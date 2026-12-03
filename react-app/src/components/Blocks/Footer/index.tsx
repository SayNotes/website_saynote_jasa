"use client";

import React, { useState } from "react";
import Image from "next/image";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  X,
  WhatsappLogo,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";
import { useAppSelector, useHydrated, defaultStoreConfig } from "@/store/ReduxProvider";

const Footer: React.FC = () => {
  const config = useAppSelector((s) => s.catalog.config);
  const userRole = useAppSelector((s) => s.auth.user?.role);
  const hydrated = useHydrated();
  const { facebookUrl, waNumber } = hydrated ? config : defaultStoreConfig;
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(
    null
  );

  const isAdmin = hydrated && userRole === "Admin";
  const cleanWa = (waNumber || "6285156540163").replace(/\D/g, "") || "6285156540163";
  const cleanFb = (facebookUrl || "").trim();
  const hasCustomFacebook =
    /^https:\/\/[^\s"'<>]+$/i.test(cleanFb) &&
    cleanFb !== "https://www.facebook.com" &&
    cleanFb !== "https://facebook.com";

  const waSupportUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    "Halo Admin SAYNOTE JOKI, saya ingin bertanya mengenai layanan joki."
  )}`;

  return (
    <>
      <footer className="w-full border-t border-zinc-800/80 bg-[#080b0e] text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-20 sm:pb-8">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-x-4 gap-y-8 md:gap-8 pb-8 border-b border-zinc-800/70">
            {/* Kolom 1: Identitas Toko & Jaminan */}
            <div className="col-span-2 md:col-span-5 space-y-3.5">
              <Link href="/home" className="inline-block">
                <Image
                  src="/images/logo-saynote.png"
                  alt="SAYNOTE JOKI"
                  width={664}
                  height={196}
                  sizes="120px"
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-sm leading-relaxed">
                Layanan joki game 100% pengerjaan manual dengan Express Checkout,
                QRIS resmi bebas biaya admin, dan pelacakan progres transparan.
              </p>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0f1418] border border-zinc-800 text-xs text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                <span>100% Manual · Tanpa Isi Password di Website</span>
              </div>
            </div>

            {/* Kolom 2: Navigasi Utama */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs uppercase tracking-[0.12em] text-zinc-500 font-poppins-semi">
                Navigasi
              </h3>
              <ul className="space-y-2 text-[13px] sm:text-sm text-zinc-400 font-poppins-regular">
                <li>
                  <Link
                    href="/home"
                    className="hover:text-zinc-100 transition-colors"
                  >
                    Katalog Layanan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cart"
                    className="hover:text-zinc-100 transition-colors"
                  >
                    Keranjang Belanja
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cek-order"
                    className="hover:text-zinc-100 transition-colors"
                  >
                    Cek Status Invoice
                  </Link>
                </li>
                <li>
                  <Link
                    href="/riwayat"
                    className="hover:text-zinc-100 transition-colors"
                  >
                    Live Pembelian
                  </Link>
                </li>
                <li>
                  <Link
                    href="/profil"
                    className="hover:text-zinc-100 transition-colors"
                  >
                    Profil &amp; Riwayat
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link
                      href="/dashboard"
                      className="text-orange-400 hover:text-orange-300 font-poppins-medium transition-colors"
                    >
                      Dashboard Admin
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Kolom 3: Bantuan, Kontak, & Ketentuan */}
            <div className="md:col-span-4 space-y-3">
              <h3 className="text-xs uppercase tracking-[0.12em] text-zinc-500 font-poppins-semi">
                Bantuan &amp; Ketentuan
              </h3>
              <ul className="space-y-2 text-[13px] sm:text-sm text-zinc-400 font-poppins-regular">
                <li>
                  <a
                    href={waSupportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 text-left text-zinc-200 hover:text-white font-poppins-medium transition-colors"
                  >
                    <WhatsappLogo className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-400" />
                    <span>Hubungi Admin WhatsApp</span>
                  </a>
                </li>
                {hasCustomFacebook && (
                  <li>
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-zinc-100 transition-colors"
                    >
                      <span>Testimoni Facebook</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500" />
                    </a>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal("terms")}
                    className="text-left hover:text-zinc-100 transition-colors"
                  >
                    Syarat &amp; Ketentuan Layanan
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal("privacy")}
                    className="text-left hover:text-zinc-100 transition-colors"
                  >
                    Kebijakan Privasi &amp; Keamanan
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Baris Bawah Hak Cipta & Game Didukung */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <p>
              &copy; 2026 SAYNOTE JOKI. Seluruh merek dagang game merupakan milik
              pengembang resminya.
            </p>
            <p className="text-zinc-500">
              Wuthering Waves · Genshin Impact · Honkai: Star Rail · Arknights: Endfield
            </p>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10151a] border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
              <h3 className="text-base sm:text-lg font-poppins-semi text-white">
                {legalModal === "terms"
                  ? "Syarat & Ketentuan Layanan"
                  : "Kebijakan Privasi & Keamanan"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === "terms" ? (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  1. Setelah membuat Kode Invoice di website, pembeli mengoordinasikan{" "}
                  <strong className="text-white font-semibold">
                    detail akun game &amp; jadwal jam main
                  </strong>{" "}
                  langsung melalui WhatsApp resmi Admin.
                </p>
                <p>
                  2. Selama status pesanan{" "}
                  <strong className="text-white font-semibold">Dikerjakan</strong>,
                  pemilik akun dimohon mengabari Admin terlebih dahulu jika ingin
                  login mendadak agar sesi tidak bertabrakan.
                </p>
                <p>
                  3. Seluruh layanan dikerjakan 100% manual tanpa cheat/script.
                  Pesanan yang sudah berjalan tidak dapat dibatalkan sepihak.
                </p>
                <p>
                  4. Setelah status{" "}
                  <strong className="text-white font-semibold">Selesai</strong>,
                  pemilik akun dapat memeriksa bukti screenshot di halaman Cek
                  Order / Profil dan disarankan memperbarui password akun bila
                  diperlukan.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  1. Website SAYNOTE JOKI{" "}
                  <strong className="text-white font-semibold">
                    tidak pernah
                  </strong>{" "}
                  meminta maupun menyimpan UID, password, atau kode OTP akun game
                  Anda di form website maupun penyimpanan browser.
                </p>
                <p>
                  2. Login akun Google di website ini murni terpisah dari akun
                  game dan hanya digunakan untuk klaim kupon member serta
                  menyimpan riwayat invoice Anda.
                </p>
                <p>
                  3. Penjoki dilarang keras mengubah bind akun, menggunakan
                  Primogem/Astrite/Stellar Jade, atau memakai item langka tanpa
                  izin tertulis dari pemilik akun.
                </p>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="ui-btn-secondary h-10 px-5 text-sm"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;
