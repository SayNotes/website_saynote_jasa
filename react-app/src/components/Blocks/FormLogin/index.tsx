"use client";

import React, { useState } from "react";
import InputField from "@/components/Elements/InputField";
import ButtonFit from "@/components/Elements/ButtonFit";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { UserCircle, Key as KeyRound } from "@phosphor-icons/react/dist/ssr";
import { useAppDispatch, loginUser, pushToast } from "@/store/ReduxProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchCurrentUserProfile } from "@/lib/supabase/api";

const FormLogin: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = form.email.trim();
    const password = form.password;
    if (!email || !password) {
      setError("Masukkan email dan password Anda.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Layanan autentikasi belum terkonfigurasi.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        if (signInError.message.toLowerCase().includes("email not confirmed")) {
          setError("Email belum diverifikasi. Silakan cek kotak masuk email Anda.");
        } else {
          setError("Email atau password tidak sesuai.");
        }
        return;
      }

      const profile = await fetchCurrentUserProfile();
      if (!profile) {
        setError("Gagal memuat profil pengguna.");
        return;
      }

      dispatch(loginUser(profile));
      dispatch(
        pushToast({
          message: `Selamat datang kembali, ${profile.username}`,
          type: "success",
        })
      );
      navigate(profile.role === "Admin" ? "/dashboard" : "/home");
    } catch {
      setError("Terjadi gangguan jaringan saat masuk. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="gap-3.5 flex flex-col w-full">
        <div className="flex gap-2.5 items-center">
          <div className="p-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-400">
            <UserCircle className="h-5 w-5" />
          </div>
          <InputField
            id="email"
            type="email"
            placeholder="Alamat Email"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="flex gap-2.5 w-full items-center">
          <div className="p-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <InputField
            id="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 text-xs text-rose-400 font-poppins-medium">{error}</p>
      )}

      <div className="mt-3 flex justify-end items-center text-xs">
        <Link className="text-zinc-300 hover:text-white underline underline-offset-2" href="/register">
          Belum punya akun? Buat Akun Baru
        </Link>
      </div>

      <div className="mt-7 flex flex-col sm:flex-row justify-between gap-2.5">
        <ButtonFit type="submit" classname="ui-btn-primary w-full">
          {submitting ? "Memproses..." : "Masuk"}
        </ButtonFit>
        <Link href="/register" className="w-full">
          <ButtonFit type="button" classname="ui-btn-secondary w-full">
            Daftar
          </ButtonFit>
        </Link>
      </div>
    </form>
  );
};

export default FormLogin;
