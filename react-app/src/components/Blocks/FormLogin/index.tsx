"use client";

import React, { useState, useEffect } from "react";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { Eye, EyeSlash, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import {
  getSupabaseBrowserClient,
  signInWithGoogleOAuth,
} from "@/lib/supabase/client";
import { fetchCurrentUserProfile } from "@/lib/supabase/api";
import { useAppDispatch, loginUser, pushToast } from "@/store/ReduxProvider";

export type AuthFormMode = "signin" | "signup";

interface FormLoginProps {
  mode?: AuthFormMode;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau password salah. Jika Anda mendaftar lewat Google, gunakan tombol Google di bawah.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan buka link verifikasi di kotak masuk atau spam email Anda.";
  }
  if (lower.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk melalui halaman Sign In atau tombol Google.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Terlalu banyak percobaan dalam waktu singkat. Silakan tunggu sekitar 1 menit lalu coba lagi.";
  }
  if (lower.includes("password should be at least")) {
    return "Password minimal terdiri dari 8 karakter.";
  }
  return rawMessage || "Terjadi kendala saat memproses autentikasi.";
}

const FormLogin: React.FC<FormLoginProps> = ({ mode = "signin" }) => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [infoBanner, setInfoBanner] = useState("");
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  useEffect(() => {
    setError("");
    setInfoBanner("");
    setForgotMode(false);
  }, [mode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "oauth_failed") {
      setError(
        "Gagal menyelesaikan login Google. Pastikan provider Google sudah aktif di Supabase Dashboard."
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
    setLoadingGoogle(true);
    setError("");
    setInfoBanner("");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || loadingGoogle) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError("Masukkan alamat email yang valid (contoh: nama@gmail.com).");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal harus terdiri dari 8 karakter.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Koneksi autentikasi belum terkonfigurasi.");
      return;
    }

    setSubmitting(true);
    setError("");
    setInfoBanner("");

    try {
      if (mode === "signup") {
        const cleanFirst = firstName.trim();
        const cleanLast = lastName.trim();
        if (cleanFirst.length < 2) {
          setError("Masukkan Nama Depan minimal 2 karakter.");
          setSubmitting(false);
          return;
        }
        const fullName = [cleanFirst, cleanLast].filter(Boolean).join(" ");

        const nextPath = getNextPath();
        const emailRedirectTo = nextPath
          ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
          : `${window.location.origin}/auth/callback`;

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo,
            data: {
              full_name: fullName,
              name: fullName,
            },
          },
        });

        if (signUpError) {
          setError(mapAuthErrorMessage(signUpError.message));
          setSubmitting(false);
          return;
        }

        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setError(
            "Email ini sudah terdaftar sebelumnya. Silakan masuk melalui halaman Sign In atau tombol Google."
          );
          setSubmitting(false);
          return;
        }

        if (data.session) {
          const profile = await fetchCurrentUserProfile();
          if (profile) {
            dispatch(loginUser(profile));
            dispatch(
              pushToast({
                message: `Selamat datang, ${profile.username}!`,
                type: "success",
              })
            );
            navigate(
              nextPath || (profile.role === "Admin" ? "/dashboard" : "/home")
            );
            return;
          }
        }

        setInfoBanner(
          `Link aktivasi telah dikirim ke ${cleanEmail}. Buka email Anda untuk mengaktifkan akun, atau masuk instan memakai tombol Google di bawah.`
        );
        setPassword("");
        setSubmitting(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInError) {
        setError(mapAuthErrorMessage(signInError.message));
        setSubmitting(false);
        return;
      }

      const profile = await fetchCurrentUserProfile();
      if (profile) {
        dispatch(loginUser(profile));
        dispatch(
          pushToast({
            message: `Berhasil masuk sebagai ${profile.username}`,
            type: "success",
          })
        );
        const nextPath = getNextPath();
        navigate(
          nextPath || (profile.role === "Admin" ? "/dashboard" : "/home")
        );
        return;
      }

      navigate("/home");
    } catch {
      setError("Terjadi gangguan jaringan saat memproses akun.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || loadingGoogle) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError("Masukkan alamat email yang valid untuk menerima link reset.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Koneksi autentikasi belum terkonfigurasi.");
      return;
    }

    setSubmitting(true);
    setError("");
    setInfoBanner("");
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        { redirectTo }
      );
      if (resetError) {
        setError(mapAuthErrorMessage(resetError.message));
      } else {
        setInfoBanner(
          `Link atur ulang password telah dikirim ke ${cleanEmail}. Cek kotak masuk atau folder spam Anda.`
        );
      }
    } catch {
      setError("Terjadi gangguan jaringan saat mengirim link reset.");
    } finally {
      setSubmitting(false);
    }
  };

  if (forgotMode) {
    return (
      <div className="w-full space-y-5">
        <form
          onSubmit={handleForgotPasswordSubmit}
          className="space-y-3.5 text-left"
        >
          <div>
            <label className="block text-xs font-poppins-medium text-zinc-300 mb-1.5">
              Email Terdaftar
            </label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder="nama@gmail.com"
              className="w-full h-10 px-3.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 leading-relaxed">
              {error}
            </div>
          )}

          {infoBanner && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 leading-relaxed flex items-start gap-2">
              <CheckCircle
                className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5"
                weight="fill"
              />
              <span>{infoBanner}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="ui-btn-primary w-full h-10 rounded-lg disabled:opacity-60"
          >
            {submitting ? "Mengirim..." : "Kirim Link Reset Password"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setForgotMode(false);
            setError("");
            setInfoBanner("");
          }}
          className="w-full text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
        >
          ← Kembali ke halaman Masuk
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      {/* 1. Form Email & Password (Utama di atas, persis referensi) */}
      <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
        {mode === "signup" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-poppins-medium text-zinc-300 mb-1.5">
                Nama Depan
              </label>
              <input
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Contoh: Raka"
                className="w-full h-10 px-3.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-poppins-medium text-zinc-300 mb-1.5">
                Nama Belakang
              </label>
              <input
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Contoh: Pratama"
                className="w-full h-10 px-3.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-poppins-medium text-zinc-300 mb-1.5">
            Email Anda
          </label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            placeholder="nama@gmail.com"
            className="w-full h-10 px-3.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-poppins-medium text-zinc-300">
              Password
            </label>
            {mode === "signin" && (
              <button
                type="button"
                onClick={() => {
                  setForgotMode(true);
                  setError("");
                  setInfoBanner("");
                }}
                className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                Lupa password?
              </button>
            )}
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              placeholder="Minimal 8 karakter"
              className="w-full h-10 pl-3.5 pr-10 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              {showPassword ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeSlash className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 leading-relaxed">
            {error}
          </div>
        )}

        {infoBanner && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 leading-relaxed flex items-start gap-2">
            <CheckCircle
              className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5"
              weight="fill"
            />
            <span>{infoBanner}</span>
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={submitting || loadingGoogle}
            className="ui-btn-primary w-full h-10 rounded-lg disabled:opacity-60"
          >
            {submitting
              ? "Memproses..."
              : mode === "signup"
                ? "Mulai Sekarang"
                : "Masuk"}
          </button>
        </div>
      </form>

      {/* 2. Pemisah Garis Halus */}
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-zinc-800/80" />
        <span className="text-xs text-zinc-500 font-poppins-regular">
          atau lanjutkan dengan
        </span>
        <span className="h-px flex-1 bg-zinc-800/80" />
      </div>

      {/* 3. Tombol Google OAuth */}
      <button
        type="button"
        disabled={loadingGoogle || submitting}
        onClick={handleGoogleLogin}
        className="ui-btn-secondary w-full h-10 rounded-lg gap-2.5 disabled:opacity-60"
      >
        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

      {/* 4. Pengalih Sign In / Sign Up Terpusat */}
      <p className="text-xs text-zinc-400 text-center pt-1">
        {mode === "signup" ? (
          <>
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="text-zinc-100 font-poppins-semi hover:underline underline-offset-4"
            >
              Masuk
            </Link>
          </>
        ) : (
          <>
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="text-zinc-100 font-poppins-semi hover:underline underline-offset-4"
            >
              Daftar sekarang
            </Link>
          </>
        )}
      </p>
    </div>
  );
};

export default FormLogin;
