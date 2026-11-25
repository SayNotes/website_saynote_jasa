"use client";

import React, { useState } from "react";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { ArrowLeft, Eye, EyeSlash, Key } from "@phosphor-icons/react/dist/ssr";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchCurrentUserProfile } from "@/lib/supabase/api";
import { useAppDispatch, loginUser, pushToast } from "@/store/ReduxProvider";

const ResetPasswordPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (newPassword.length < 8) {
      setError("Password baru minimal harus terdiri dari 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak cocok dengan password baru.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Koneksi autentikasi belum terkonfigurasi.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        setError(
          updateErr.message ||
            "Gagal memperbarui password. Pastikan Anda membuka halaman ini dari link reset di email."
        );
        setSubmitting(false);
        return;
      }

      const profile = await fetchCurrentUserProfile();
      if (profile) {
        dispatch(loginUser(profile));
      }
      dispatch(
        pushToast({
          message: "Password berhasil diperbarui!",
          type: "success",
        })
      );
      navigate(profile?.role === "Admin" ? "/dashboard" : "/home");
    } catch {
      setError("Terjadi gangguan jaringan saat memperbarui password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-4">
      <div className="bg-[#111114] border border-zinc-800/90 rounded-xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Masuk</span>
          </Link>
          <span className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center">
            <Key className="w-4 h-4" />
          </span>
        </div>

        <div className="space-y-1 text-left">
          <h1 className="text-xl font-poppins-semi text-zinc-100 tracking-tight">
            Atur Ulang Password
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Masukkan password baru untuk akun SAYNOTE JOKI Anda.
          </p>
        </div>

        <form onSubmit={handleResetSubmit} className="space-y-3.5 text-left">
          <div>
            <label className="block text-xs font-poppins-medium text-zinc-300 mb-1.5">
              Password Baru
            </label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Minimal 8 karakter"
                className="w-full h-10 pl-3.5 pr-10 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? "Sembunyikan password" : "Lihat password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showNew ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeSlash className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-poppins-medium text-zinc-300 mb-1.5">
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Ulangi password baru"
                className="w-full h-10 pl-3.5 pr-10 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-zinc-500 focus:outline-none text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm ? "Sembunyikan password" : "Lihat password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showConfirm ? (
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

          <button
            type="submit"
            disabled={submitting}
            className="ui-btn-primary w-full h-10 rounded-lg disabled:opacity-60"
          >
            {submitting ? "Menyimpan..." : "Simpan Password Baru"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
