"use client";

import React, { useState } from "react";
import InputField from "@/components/Elements/InputField";
import ButtonFit from "@/components/Elements/ButtonFit";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import {
  UserCircle,
  Key as KeyRound,
  EnvelopeSimple as Mail,
} from "@phosphor-icons/react/dist/ssr";
import { useAppDispatch, loginUser, pushToast } from "@/store/ReduxProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fetchCurrentUserProfile } from "@/lib/supabase/api";

const FormRegister: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const username = form.username.trim();
    const email = form.email.trim();
    const password = form.password;

    if (!username || !email || password.length < 6) {
      setError("Lengkapi username, email valid, dan password minimal 6 karakter.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Layanan pendaftaran belum terkonfigurasi.");
      return;
    }

    setSubmitting(true);
    setError("");
    setInfoMessage("");
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username },
        },
      });

      if (signUpError) {
        setError(signUpError.message || "Gagal mendaftarkan akun.");
        return;
      }

      if (data.session) {
        const profile = await fetchCurrentUserProfile();
        if (profile) {
          dispatch(loginUser(profile));
        }
        dispatch(
          pushToast({
            message: `Akun ${username} berhasil dibuat`,
            type: "success",
          })
        );
        navigate("/home");
        return;
      }

      setInfoMessage(
        "Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk konfirmasi akun sebelum masuk."
      );
      setForm({ username: "", email: "", password: "" });
    } catch {
      setError("Terjadi gangguan jaringan saat mendaftar.");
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
            id="username"
            type="text"
            placeholder="Masukkan Username"
            value={form.username}
            onChange={handleChange}
          />
        </div>

        <div className="flex gap-2.5 items-center">
          <div className="p-2.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-400">
            <Mail className="h-5 w-5" />
          </div>
          <InputField
            id="email"
            type="email"
            placeholder="Masukkan Email Aktif"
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
            placeholder="Password (min. 6 karakter)"
            value={form.password}
            onChange={handleChange}
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 text-xs text-rose-400 font-poppins-medium">{error}</p>
      )}

      {infoMessage && (
        <div className="mt-3 p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 leading-relaxed">
          {infoMessage}
        </div>
      )}

      <div className="mt-7 flex flex-col sm:flex-row justify-between gap-2.5">
        <ButtonFit type="submit" classname="ui-btn-primary w-full">
          {submitting ? "Mendaftarkan..." : "Daftar Sekarang"}
        </ButtonFit>
        <Link href="/login" className="w-full">
          <ButtonFit type="button" classname="ui-btn-secondary w-full">
            Masuk
          </ButtonFit>
        </Link>
      </div>
    </form>
  );
};

export default FormRegister;
