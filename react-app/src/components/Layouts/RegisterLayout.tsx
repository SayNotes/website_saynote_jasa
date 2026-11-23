import React from "react";
import FormHeader from "@/components/Blocks/FormHeader";
import FormRegister from "@/components/Blocks/FormRegister";
import { InstantLink as Link } from "@/context/InstantNav";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";


const RegisterLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="w-full max-w-md z-10">
        <div className="mb-4">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
        <div className="bg-[#121215] border border-zinc-800 rounded-md p-6 sm:p-8 shadow-lg">
          <FormHeader
            title="Sign Up"
            description="Buat akun baru untuk mulai berbelanja"
          />
          <FormRegister />
        </div>
      </div>
    </div>
  );
};

export default RegisterLayout;
