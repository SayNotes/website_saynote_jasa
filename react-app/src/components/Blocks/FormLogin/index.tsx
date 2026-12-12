"use client";

import React, { useState, useEffect } from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  CheckCircle,
  ShieldCheck,
  ShoppingBag,
} from "@phosphor-icons/react/dist/ssr";
import { signInWithGoogleOAuth } from "@/lib/supabase/client";
import { useAppSelector, useHydrated } from "@/store/ReduxProvider";

export type AuthFormMode = "signin" | "signup";

interface FormLoginProps {
  mode?: AuthFormMode;
}

const FormLogin: React.FC<FormLoginProps> = () => {
  const authUser = useAppSelector((s) => s.auth.user);
  const hydrated = useHydrated();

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
        <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 flex items-center gap-3">
          {currentUser.avatarUrl ? (
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.username}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-zinc-700 flex-shrink-0"
            />
          ) : (
            <CheckCircle
              className="w-6 h-6 text-emerald-400 flex-shrink-0"
              weight="fill"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-poppins-semi text-zinc-100 truncate">
              {currentUser.username}
            </p>
            <p className="text-xs text-zinc-400 truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            href={currentUser.role === "Admin" ? "/dashboard" : "/profil"}
            className="flex-1 ui-btn-primary h-11 rounded-lg text-sm"
          >
            {currentUser.role === "Admin"
              ? "Buka Dashboard Admin"
              : "Buka Profil Saya"}
          </Link>
          <Link
            href="/home"
            className="ui-btn-secondary h-11 px-4 rounded-lg text-sm"
          >
            Ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 text-left">
      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 leading-relaxed">
          {error}
        </div>
      )}

      {/* Tombol Utama Google Sign-In */}
      <button
        type="button"
        disabled={loadingGoogle}
        onClick={handleGoogleLogin}
        className="w-full h-12 px-4 rounded-lg bg-white hover:bg-[#eef3f6] border-2 border-line active:scale-[0.99] disabled:opacity-60 text-ink font-poppins-semi text-sm transition-all flex items-center justify-center gap-3 shadow-sm"
      >
        <svg
          className="w-[18px] h-[18px] flex-shrink-0"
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

      {/* Pemisah Opsi Tanpa Akun */}
      <div className="flex items-center gap-3 py-0.5">
        <span className="h-px flex-1 bg-zinc-800/90" />
        <span className="text-xs text-zinc-500">atau pesan langsung</span>
        <span className="h-px flex-1 bg-zinc-800/90" />
      </div>

      {/* Tombol Sekunder Guest Checkout */}
      <Link
        href="/home"
        className="w-full h-11 px-4 rounded-lg bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-fg text-sm font-poppins-medium transition-colors flex items-center justify-center gap-2"
      >
        <ShoppingBag className="w-4 h-4 text-zinc-400" />
        <span>Belanja Tanpa Login (Guest)</span>
      </Link>

      {/* Jaminan Keamanan & Privasi Akun */}
      <div className="pt-2">
        <div className="rounded-xl bg-zinc-950/90 border border-zinc-800/80 p-3.5 flex items-start gap-3">
          <ShieldCheck
            className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"
            weight="fill"
          />
          <div className="space-y-0.5">
            <p className="text-xs font-poppins-semi text-zinc-200">
              Aman &amp; Terpisah dari Akun Game
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Login Google hanya membaca nama &amp; email publik untuk menyimpan kupon dan riwayat order — tidak pernah terhubung ke akun HoYoverse, Kuro Games, maupun password game Anda.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormLogin;
