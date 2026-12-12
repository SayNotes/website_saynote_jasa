import React from "react";
import Image from "next/image";
import AppImage from "@/components/Elements/AppImage";
import FormLogin, { AuthFormMode } from "@/components/Blocks/FormLogin";
import { InstantLink as Link } from "@/context/InstantNav";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";

interface LoginLayoutProps {
  mode?: AuthFormMode;
}

const SUPPORTED_GAMES = [
  { name: "Wuthering Waves", icon: "/images/wuwa-icon.jpg" },
  { name: "Genshin Impact", icon: "/images/54795ec619ebda94c86d00184861c96f.webp" },
  { name: "Honkai Star Rail", icon: "/images/e52da5a31de788599378924f0e639557.webp" },
  { name: "Arknights: Endfield", icon: "/images/endfield-icon.jpg" },
];

const LoginLayout: React.FC<LoginLayoutProps> = ({ mode = "signin" }) => {
  return (
    <div className="min-h-screen bg-page text-zinc-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Satu Kartu Terpadu (Unified Split-Card Container) */}
      <div className="w-full max-w-[980px] bg-card border border-zinc-800/90 rounded-2xl p-3 sm:p-3.5 shadow-[0_24px_64px_rgba(0,0,0,0.65)] grid grid-cols-1 lg:grid-cols-12">
        {/* Panel Visual Kiri */}
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden flex flex-col justify-between p-6 sm:p-8 min-h-[260px] lg:min-h-[540px] bg-page border border-zinc-800/80">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-55 pointer-events-none"
            style={{ backgroundImage: "url('/images/banner-wuwa.jpg')" }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: [
                "linear-gradient(180deg, rgba(9,9,11,0.55) 0%, rgba(9,9,11,0.25) 35%, rgba(9,9,11,0.92) 78%, rgba(9,9,11,0.98) 100%)",
                "radial-gradient(90% 70% at 0% 100%, rgba(9,9,11,0.95) 0%, transparent 75%)",
              ].join(", "),
            }}
          />

          {/* Atas: Logo Toko & Deretan Ikon Game */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <Link href="/home" className="flex items-center flex-shrink-0">
              <Image
                src="/images/logo-saynote.png"
                alt="SAYNOTE JOKI"
                width={664}
                height={196}
                priority
                sizes="125px"
                className="h-7 sm:h-[30px] w-auto object-contain"
              />
            </Link>

            <div className="flex items-center -space-x-1.5">
              {SUPPORTED_GAMES.map((g) => (
                <div
                  key={g.name}
                  title={g.name}
                  className="w-6 h-6 rounded-full overflow-hidden border border-zinc-700 bg-zinc-900 relative flex-shrink-0"
                >
                  <AppImage
                    src={g.icon}
                    alt={g.name}
                    fill
                    sizes="24px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Bawah: Headline Editorial & 3 Poin Manfaat Member */}
          <div className="relative z-10 mt-auto pt-12 space-y-5 text-left">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-950/80 backdrop-blur-md border border-white/15 text-xs font-poppins-medium text-zinc-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                100% Pengerjaan Manual
              </span>
              <h2 className="text-xl sm:text-2xl font-poppins-semi text-fg tracking-tight leading-snug">
                Satu akun untuk pantau progres &amp; bukti joki Anda.
              </h2>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs text-zinc-300">
              <div className="flex items-baseline gap-3">
                <span className="text-zinc-500 font-poppins-semi tabular-nums">01</span>
                <span>Klaim tiket kupon potongan harga khusus member</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-zinc-500 font-poppins-semi tabular-nums">02</span>
                <span>Riwayat invoice &amp; bukti screenshot tersimpan permanen</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-zinc-500 font-poppins-semi tabular-nums">03</span>
                <span>Simpan kontak WhatsApp agar admin mudah menghubungi</span>
              </div>
            </div>
          </div>
        </div>

        {/* Area Autentikasi Kanan (Fokus, Bersih, & Terpercaya) */}
        <div className="lg:col-span-7 flex flex-col justify-between px-4 sm:px-10 lg:px-12 py-6 sm:py-8">
          <div className="flex items-center justify-between">
            <Link
              href="/home"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </Link>
            <span className="text-xs text-zinc-500 font-poppins-regular">
              Member Portal
            </span>
          </div>

          <div className="w-full max-w-[380px] mx-auto my-8 space-y-6">
            <div className="text-left space-y-1.5">
              <h1 className="text-2xl sm:text-[26px] font-poppins-semi text-fg tracking-tight">
                Masuk ke Akun
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Gunakan akun Google Anda untuk masuk atau mendaftar otomatis tanpa perlu membuat password baru.
              </p>
            </div>

            <FormLogin mode={mode} />
          </div>

          <p className="text-xs text-zinc-500 text-center">
            Butuh bantuan pesanan? Cek status langsung di{" "}
            <Link
              href="/cek-order"
              className="text-zinc-300 hover:text-fg underline underline-offset-4 transition-colors"
            >
              Halaman Cek Order
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginLayout;
