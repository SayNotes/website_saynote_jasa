"use client";

import React, { useState, useEffect } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  Ticket,
  Images,
  GameController,
  CheckCircle,
} from "@phosphor-icons/react/dist/ssr";
import { signInWithGoogleOAuth } from "@/lib/supabase/client";
import { useAppSelector } from "@/store/ReduxProvider";

export type AuthFormMode = "signin" | "signup";

interface FormLoginProps {
  mode?: AuthFormMode;
}

const MEMBER_BENEFITS = [
  {
    icon: Ticket,
    title: "Klaim Kupon Diskon",
    desc: "Gunakan tiket potongan harga resmi saat checkout di keranjang.",
  },
  {
    icon: Images,
    title: "Riwayat & Bukti Joki Permanen",
    desc: "Pantau progres dan foto hasil joki kapan saja tanpa takut lupa kode invoice.",
  },
  {
    icon: GameController,
    title: "Simpan UID & Server Favorit",
    desc: "Isi otomatis data akun game hanya dengan 1 klik untuk pesanan berikutnya.",
  },
];

const FormLogin: React.FC<FormLoginProps> = () => {
  const authUser = useAppSelector((s) => s.auth.user);
  const hydrated = useAppSelector((s) => s.ui.hydrated);

  const [error, setError] = useState("");
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "oauth_failed") {
      setError(
        "Gagal menyelesaikan login Google. Silakan coba lagi beberapa saat."
      );
    }
  }, []);

  const getNextPath = (): string | undefined => {
    if (typeof window === "undefined") return undefined;
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next") || "";
    return next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  };

  const handleGoogleLogin = async () => {
    if (loadingGoogle) return;
    setLoadingGoogle(true);
    setError("");
    try {
      await signInWithGoogleOAuth(getNextPath());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi gangguan saat membuka login Google."
      );
      setLoadingGoogle(false);
    }
  };

  const currentUser = hydrated ? authUser : null;

  if (currentUser) {
    return (
      <div className="w-full space-y-4 text-left">
        <div className="rounded-xl bg-zinc-950/90 border border-zinc-800/90 p-4 flex items-center gap-3">
          <CheckCircle
            className="w-6 h-6 text-emerald-400 flex-shrink-0"
            weight="fill"
          />
          <div className="min-w-0">
            <p className="text-sm font-poppins-semi text-zinc-100 truncate">
              Masuk sebagai {currentUser.username}
            </p>
            <p className="text-xs text-zinc-400 truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            href={currentUser.role === "Admin" ? "/dashboard" : "/profil"}
            className="flex-1 ui-btn-primary h-10 text-sm"
          >
            {currentUser.role === "Admin"
              ? "Buka Dashboard Admin"
              : "Buka Profil Saya"}
          </Link>
          <Link href="/home" className="ui-btn-secondary h-10 px-4 text-sm">
            Ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 text-left">
      {/* Daftar Keuntungan Masuk Akun */}
      <div className="rounded-xl bg-zinc-950/90 border border-zinc-800/90 p-4 space-y-3.5">
        {MEMBER_BENEFITS.map((item) => {
          const IconComp = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                <IconComp className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs sm:text-[13px] font-poppins-semi text-zinc-100">
                  {item.title}
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 leading-relaxed">
          {error}
        </div>
      )}

      {/* Tombol Utama 1-Pintu Google */}
      <button
        type="button"
        disabled={loadingGoogle}
        onClick={handleGoogleLogin}
        className="ui-btn-primary w-full h-11 rounded-lg gap-2.5 text-sm disabled:opacity-60"
      >
        <svg
          className="w-4 h-4 flex-shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
        <span>
          {loadingGoogle
            ? "Menghubungkan ke Google..."
            : "Lanjutkan dengan Google"}
        </span>
      </button>

      <div className="space-y-1.5 pt-0.5 text-center">
        <p className="text-xs text-zinc-400 leading-relaxed">
          Belum pernah daftar? Akun otomatis dibuat saat pertama kali masuk dengan Google — tanpa perlu password baru.
        </p>
        <p className="text-[11px] text-zinc-500">
          Tetap bisa order langsung tanpa masuk akun melalui{" "}
          <Link
            href="/home"
            className="text-zinc-300 hover:text-white underline underline-offset-2"
          >
            Katalog Layanan
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default FormLogin;
