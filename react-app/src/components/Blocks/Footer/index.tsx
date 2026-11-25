"use client";

import React, { useState } from "react";
import Image from "next/image";
import { InstantLink as Link } from "@/context/InstantNav";
import { X } from "@phosphor-icons/react/dist/ssr";
import { useAppSelector } from "@/store/ReduxProvider";

const Footer: React.FC = () => {
  const facebookUrl = useAppSelector((s) => s.catalog.config.facebookUrl);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(
    null
  );

  return (
    <>
      <footer className="w-full border-t border-zinc-800/80 bg-[#09090b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <Image
              src="/images/logo.png"
              alt="SAYNOTE JOKI"
              width={278}
              height={74}
              sizes="90px"
              className="h-5 w-auto object-contain opacity-90"
            />
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Jasa joki 100% manual, aman, & transparan untuk Honkai Star Rail,
              Genshin Impact, Wuthering Waves, dan Arknights: Endfield.
            </p>
            <div className="flex items-center gap-4 pt-1 text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="hover:text-zinc-100 transition-colors"
              >
                Syarat & Ketentuan
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="hover:text-zinc-100 transition-colors"
              >
                Kebijakan Privasi
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-zinc-400 font-poppins-medium">
            <Link href="/home" className="hover:text-zinc-100 transition-colors">
              Beranda
            </Link>
            <Link href="/cart" className="hover:text-zinc-100 transition-colors">
              Keranjang
            </Link>
            <Link href="/cek-order" className="hover:text-zinc-100 transition-colors">
              Cek Order
            </Link>
            <Link href="/riwayat" className="hover:text-zinc-100 transition-colors">
              Live Pembelian
            </Link>
            <a
              href={facebookUrl || "https://www.facebook.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-100 transition-colors"
            >
              Testimoni Facebook
            </a>
            <Link href="/profil" className="hover:text-zinc-100 transition-colors">
              Profil
            </Link>
            <Link href="/dashboard" className="hover:text-zinc-100 transition-colors">
              Admin
            </Link>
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
            className="bg-[#121215] border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
              <h3 className="text-base sm:text-lg font-poppins-semi text-white">
                {legalModal === "terms"
                  ? "Syarat & Ketentuan"
                  : "Kebijakan Privasi"}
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
                  1. Pemilik akun wajib mencantumkan <strong className="text-white font-semibold">UID, Server, Metode Login,</strong> dan{" "}
                  <strong className="text-white font-semibold">Jam Aman Login</strong> secara jelas agar tidak terjadi tabrakan sesi.
                </p>
                <p>
                  2. Selama status pesanan <strong className="text-white font-semibold">Sedang Dikerjakan</strong>, pemilik akun dimohon mengabari admin sebelum login mendadak.
                </p>
                <p>
                  3. Semua layanan dikerjakan 100% manual tanpa cheat/script. Pesanan yang sudah mulai dikerjakan tidak dapat dibatalkan sepihak.
                </p>
                <p>
                  4. Setelah status <strong className="text-white font-semibold">Selesai</strong>, pemilik akun disarankan mengganti password dan memeriksa hasil melalui bukti screenshot di halaman Profil.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  1. SAYNOTE JOKI <strong className="text-white font-semibold">tidak pernah</strong> menyimpan password atau kode OTP akun game di dalam website maupun database browser.
                </p>
                <p>
                  2. Koordinasi akses login/QR hanya dilakukan langsung lewat WhatsApp resmi admin bersama penjoki yang ditugaskan.
                </p>
                <p>
                  3. Penjoki dilarang keras mengubah bind akun, membelanjakan Primogem/Stellar Jade, atau mengonsumsi item tanpa izin tertulis dari pemilik akun.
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
