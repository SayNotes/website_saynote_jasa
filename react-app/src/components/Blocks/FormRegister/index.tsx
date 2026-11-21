"use client";

import React, { useState } from "react";
import InputField from "@/components/Elements/InputField";
import ButtonFit from "@/components/Elements/ButtonFit";
import { InstantLink as Link } from "@/context/InstantNav";
import { UserCircle, KeyRound, Mail } from "lucide-react";


const FormRegister: React.FC = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
