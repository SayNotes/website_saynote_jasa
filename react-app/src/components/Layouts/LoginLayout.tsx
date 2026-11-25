import React from "react";
import Image from "next/image";
import FormLogin, { AuthFormMode } from "@/components/Blocks/FormLogin";
import { InstantLink as Link } from "@/context/InstantNav";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";

interface LoginLayoutProps {
  mode?: AuthFormMode;
}

const LoginLayout: React.FC<LoginLayoutProps> = ({ mode = "signin" }) => {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Satu Kartu Terpadu (Unified Split-Card Container) */}
      <div className="w-full max-w-[1000px] bg-[#111114] border border-zinc-800/90 rounded-2xl p-3 sm:p-3.5 shadow-[0_24px_64px_rgba(0,0,0,0.65)] grid grid-cols-1 lg:grid-cols-12">
        {/* Panel Visual Kiri (Inset di dalam kartu yang sama) */}
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden flex flex-col justify-between p-6 sm:p-8 min-h-[240px] lg:min-h-[560px] bg-[#09090b] border border-zinc-800/70">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35 pointer-events-none"
            style={{ backgroundImage: "url('/images/banner-wuwa.jpg')" }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: [
                "radial-gradient(120% 90% at 85% 15%, rgba(244,244,245,0.20) 0%, rgba(63,63,70,0.28) 38%, rgba(9,9,11,0.92) 78%)",
                "linear-gradient(180deg, rgba(9,9,11,0.15) 0%, rgba(9,9,11,0.88) 100%)",
              ].join(", "),
            }}
          />

          {/* Logo Toko di Kiri Atas */}
          <div className="relative z-10 flex items-center">
            <Link href="/home" className="flex items-center flex-shrink-0">
              <Image
                src="/images/logo.png"
                alt="SAYNOTE JOKI"
                width={278}
                height={74}
                priority
                sizes="115px"
                className="h-5 sm:h-[22px] w-auto object-contain"
              />
            </Link>
          </div>

          {/* Teks Editorial di Kiri Bawah */}
          <div className="relative z-10 mt-auto pt-10 text-left">
            <p className="text-xs sm:text-sm font-poppins-medium text-zinc-300">
              100% Manual &amp; Transparan
            </p>
            <h2 className="text-xl sm:text-2xl font-poppins-semi text-white tracking-tight leading-snug mt-2">
              {mode === "signup"
                ? "Akses kupon diskon member, simpan UID favorit, dan pantau progres joki Anda."
                : "Pantau antrian joki, klaim kupon diskon, dan cek bukti pengerjaan di satu tempat."}
            </h2>
          </div>
        </div>

        {/* Area Form Kanan (Menyatu langsung di dalam kartu yang sama) */}
        <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-10 lg:px-12 py-6 sm:py-9">
          <div className="w-full max-w-[390px] mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <Link
                href="/home"
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </Link>
            </div>

            <div className="text-left">
              <h1 className="text-2xl sm:text-[26px] font-poppins-semi text-zinc-100 tracking-tight">
                {mode === "signup" ? "Buat akun baru" : "Masuk ke akun"}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mt-1.5">
                {mode === "signup"
                  ? "Simpan UID game otomatis, klaim kupon diskon di keranjang, dan pantau semua pesanan Anda."
                  : "Akses riwayat pesanan, klaim kupon diskon member, dan pantau progres akun game Anda."}
              </p>
            </div>

            <FormLogin mode={mode} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginLayout;
