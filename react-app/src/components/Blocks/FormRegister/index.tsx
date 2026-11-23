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
import { useAppDispatch, registerUser } from "@/store/ReduxProvider";

const FormRegister: React.FC = () => {
  const dispatch = useAppDispatch();
  const { navigate } = useInstantNav();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.username.trim() || !form.email.trim() || form.password.length < 4) {
      setError("Lengkapi username, email, dan password minimal 4 karakter.");
      return;
    }
    dispatch(
      registerUser({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      })
    );
    navigate("/home");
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
            placeholder="Masukkan Email"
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
            placeholder="Masukkan Password"
            value={form.password}
            onChange={handleChange}
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 text-xs text-rose-400 font-poppins-medium">{error}</p>
      )}

      <div className="mt-7 flex flex-col sm:flex-row justify-between gap-2.5">
        <ButtonFit type="submit" classname="ui-btn-primary w-full">
          Daftar Sekarang
        </ButtonFit>
        <Link href="/login" className="w-full">
          <ButtonFit type="button" classname="ui-btn-secondary w-full">
            Sign In
          </ButtonFit>
        </Link>
      </div>
    </form>
  );
};

export default FormRegister;
