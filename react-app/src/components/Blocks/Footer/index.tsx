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
  const cleanWa = (waNumber || "628986025862").replace(/\D/g, "") || "628986025862";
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
      <footer className="w-full border-t-2 border-line bg-sunken text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-24 sm:pb-8">
          {/* Ajakan bantuan: kartu stiker dengan tombol WhatsApp */}
          <div className="sticker-panel relative overflow-hidden p-5 sm:p-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span
              className="absolute -right-6 -top-6 w-24 h-24 rotate-45 rounded-2xl bg-brand/10"
              aria-hidden="true"
            />
            <div className="relative">
              <p className="flex items-center gap-2 text-base sm:text-lg font-poppins-semi text-fg">
                <span className="inline-block w-2.5 h-2.5 rotate-45 rounded-[2px] bg-spark" aria-hidden="true" />
                Masih ragu atau mau tanya dulu?
              </p>
              <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                Chat Admin untuk konsultasi paket, jadwal main, atau request khusus.
              </p>
            </div>
            <a
              href={waSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative ui-btn-primary h-11 px-5 gap-2 self-start sm:self-auto"
            >
              <WhatsappLogo className="w-5 h-5" weight="fill" />
              Chat Admin WhatsApp
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-12 gap-x-4 gap-y-8 md:gap-8 pb-8">
            {/* Identitas toko */}
            <div className="col-span-2 md:col-span-5 space-y-4">
              <Link href="/home" className="inline-block">
                <Image
                  src="/images/logo-saynote.png"
                  alt="SAYNOTE JOKI"
                  width={664}
                  height={196}
                  sizes="140px"
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-sm leading-relaxed">
                Layanan joki game 100% pengerjaan manual dengan Express Checkout,
                QRIS resmi bebas biaya admin, dan pelacakan progres transparan.
              </p>
              <ul className="flex flex-wrap gap-1.5" aria-label="Jaminan layanan">
                {["100% Manual", "Tanpa isi password", "QRIS Rp 0 admin"].map((t) => (
                  <li key={t} className="sticker-chip normal-case tracking-normal text-[11px] sm:text-xs px-2 py-1">
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Navigasi */}
            <nav className="md:col-span-3 space-y-3" aria-label="Navigasi footer">
              <h3 className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 font-poppins-semi">
                Navigasi
              </h3>
              <ul className="space-y-2.5 text-[13px] sm:text-sm text-zinc-300">
                {[
                  { href: "/home", label: "Katalog Layanan" },
                  { href: "/cart", label: "Keranjang Belanja" },
                  { href: "/cek-order", label: "Cek Status Invoice" },
                  { href: "/riwayat", label: "Live Pembelian" },
                  { href: "/profil", label: "Profil & Riwayat" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="group inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 group-hover:bg-brand transition-colors" aria-hidden="true" />
                      {l.label}
                    </Link>
                  </li>
                ))}
                {isAdmin && (
                  <li>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1.5 text-orange-400 hover:text-orange-300 font-poppins-medium transition-colors"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400" aria-hidden="true" />
                      Dashboard Admin
                    </Link>
                  </li>
                )}
              </ul>
            </nav>

            {/* Bantuan & ketentuan */}
            <div className="md:col-span-4 space-y-3">
              <h3 className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 font-poppins-semi">
                Bantuan &amp; Ketentuan
              </h3>
              <ul className="space-y-2.5 text-[13px] sm:text-sm text-zinc-300">
                <li>
                  <a
                    href={waSupportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-fg font-poppins-medium transition-colors"
                  >
                    <WhatsappLogo className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                    <span>Hubungi Admin WhatsApp</span>
                  </a>
                </li>
                {hasCustomFacebook && (
                  <li>
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-fg transition-colors"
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
                    className="text-left hover:text-fg underline decoration-zinc-700 underline-offset-4 hover:decoration-brand transition-colors"
                  >
                    Syarat &amp; Ketentuan Layanan
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal("privacy")}
                    className="text-left hover:text-fg underline decoration-zinc-700 underline-offset-4 hover:decoration-brand transition-colors"
                  >
                    Kebijakan Privasi &amp; Keamanan
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Baris bawah */}
          <div className="pt-6 border-t-2 border-dashed border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <p>
              &copy; 2026 SAYNOTE JOKI. Seluruh merek dagang game merupakan milik
              pengembang resminya.
            </p>
            <ul className="flex flex-wrap gap-1.5" aria-label="Game yang didukung">
              {[
                { label: "Wuthering Waves", href: "/joki/wuthering-waves" },
                { label: "Genshin Impact", href: "/joki/genshin-impact" },
                { label: "Honkai: Star Rail", href: "/joki/honkai-star-rail" },
                { label: "Arknights: Endfield", href: "/joki/arknights-endfield" },
              ].map((g) => (
                <li key={g.href}>
                  <a
                    href={g.href}
                    className="inline-block px-2 py-0.5 rounded-md border border-line bg-card text-[11px] text-zinc-400 hover:border-brand/60 hover:text-fg transition-colors"
                  >
                    {g.label}
                  </a>
                </li>
              ))}
            </ul>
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
            className="sticker-panel max-w-md w-full p-6 space-y-4 text-left"
          >
            <div className="flex items-center justify-between border-b-2 border-dashed border-line pb-3.5">
              <h3 className="text-base sm:text-lg font-poppins-semi text-fg">
                {legalModal === "terms"
                  ? "Syarat & Ketentuan Layanan"
                  : "Kebijakan Privasi & Keamanan"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="nav-icon-btn w-9"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === "terms" ? (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  1. Setelah membuat Kode Invoice di website, pembeli mengoordinasikan{" "}
                  <strong className="text-fg font-semibold">
                    detail akun game &amp; jadwal jam main
                  </strong>{" "}
                  langsung melalui WhatsApp resmi Admin.
                </p>
                <p>
                  2. Selama status pesanan{" "}
                  <strong className="text-fg font-semibold">Dikerjakan</strong>,
                  pemilik akun dimohon mengabari Admin terlebih dahulu jika ingin
                  login mendadak agar sesi tidak bertabrakan.
                </p>
                <p>
                  3. Seluruh layanan dikerjakan 100% manual tanpa cheat/script.
                  Pesanan yang sudah berjalan tidak dapat dibatalkan sepihak.
                </p>
                <p>
                  4. Setelah status{" "}
                  <strong className="text-fg font-semibold">Selesai</strong>,
                  pemilik akun dapat memeriksa bukti screenshot di halaman Cek
                  Order / Profil dan disarankan memperbarui password akun bila
                  diperlukan.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  1. Website SAYNOTE JOKI{" "}
                  <strong className="text-fg font-semibold">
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
