"use client";

import React, { useState } from "react";
import InputField from "@/components/Elements/InputField";
import ButtonFit from "@/components/Elements/ButtonFit";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { UserCircle, Key as KeyRound } from "@phosphor-icons/react/dist/ssr";
import {
  useAppDispatch,
  useAppSelector,
  loginUser,
} from "@/store/ReduxProvider";

const FormLogin: React.FC = () => {
  const dispatch = useAppDispatch();
  const registeredUsers = useAppSelector((s) => s.auth.registeredUsers);
  const { navigate } = useInstantNav();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (form.email === "sultan@gmail.com" && form.password === "12345") {
      dispatch(
        loginUser({
          username: "Admin Sultan",
          email: form.email,
          role: "Admin",
        })
      );
      navigate("/dashboard");
      return;
    }

    const matched = registeredUsers.find(
      (u) => u.email === form.email && u.password === form.password
    );
    if (matched) {
      dispatch(
        loginUser({
          username: matched.username,
          email: matched.email,
          role: "User",
        })
      );
      navigate("/home");
      return;
    }

    setError("Email atau password salah. Gunakan sultan@gmail.com / 12345 untuk Admin.");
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
            placeholder="Email (sultan@gmail.com)"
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
            placeholder="Password (12345)"
            value={form.password}
            onChange={handleChange}
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 text-xs text-rose-400 font-poppins-medium">{error}</p>
      )}

      <div className="mt-3 flex justify-between items-center text-xs">
        <span className="text-zinc-500">Admin: sultan@gmail.com / 12345</span>
        <Link className="text-blue-400 hover:text-blue-300" href="/register">
          Buat Akun Baru
        </Link>
      </div>

      <div className="mt-7 flex flex-col sm:flex-row justify-between gap-2.5">
        <ButtonFit type="submit" classname="ui-btn-primary w-full">
          Sign In
        </ButtonFit>
        <Link href="/register" className="w-full">
          <ButtonFit type="button" classname="ui-btn-secondary w-full">
            Sign Up
          </ButtonFit>
        </Link>
      </div>
    </form>
  );
};

export default FormLogin;
