"use client";

import React, { useState } from "react";
import InputField from "@/components/Elements/InputField";
import ButtonFit from "@/components/Elements/ButtonFit";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import { UserCircle, KeyRound } from "lucide-react";

const FormLogin: React.FC = () => {
  const { navigate } = useInstantNav();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (form.email === "sultan@gmail.com" && form.password === "12345") {
      navigate("/dashboard");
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

      <div className="mt-3 flex justify-between items-center text-xs">
        <span className="text-zinc-500">Demo: sultan@gmail.com / 12345</span>
        <Link className="text-blue-400 hover:text-blue-300" href="/login">
          Lupa Password?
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
