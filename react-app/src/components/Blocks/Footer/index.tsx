"use client";

import React, { useState } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import { X } from "@phosphor-icons/react/dist/ssr";

const Footer: React.FC = () => {
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(
    null
  );

  return (
    <>
      <footer className="w-full border-t border-zinc-800/80 bg-[#09090b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <img
              src="/images/logo.png"
              alt="Logo"
              className="h-5 object-contain opacity-90"
            />
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              Top-up resmi via UID untuk Honkai Star Rail, Genshin Impact, dan
              Arknights: Endfield.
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
            <Link href="/riwayat" className="hover:text-zinc-100 transition-colors">
              Live Pembelian
            </Link>
            <Link href="/testimoni" className="hover:text-zinc-100 transition-colors">
              Testimoni
            </Link>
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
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
                  1. Pembeli wajib memastikan <strong className="text-white font-semibold">User ID (UID)</strong> dan{" "}
                  <strong className="text-white font-semibold">Server</strong> yang dimasukkan sudah benar sebelum
                  melakukan pembayaran.
                </p>
                <p>
                  2. Transaksi yang sudah berhasil diproses ke UID tujuan tidak
                  dapat dibatalkan atau dikembalikan (non-refundable).
                </p>
                <p>
                  3. Kode kupon berlaku sesuai kuota, masa aktif, dan minimal
                  belanja yang tertera di sistem toko.
                </p>
                <p>
                  4. Apabila terjadi kendala pengiriman lebih dari 15 menit,
                  hubungi admin melalui WhatsApp resmi dengan menyertakan kode
                  Invoice.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  1. SAYNOTE Top-Up hanya mengumpulkan data minimal yang
                  dibutuhkan untuk pengiriman item (UID game, Server, dan
                  riwayat order).
                </p>
                <p>
                  2. Kami <strong className="text-white font-semibold">tidak pernah</strong> meminta password akun
                  game, OTP login, atau data kartu pembayaran sensitif.
                </p>
                <p>
                  3. Data UID favorit yang disimpan di halaman Profil digunakan
                  hanya untuk mempercepat pengisian otomatis saat checkout.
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
