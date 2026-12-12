import React from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import { Warning as AlertTriangle } from "@phosphor-icons/react/dist/ssr";


const ErrorPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-page text-zinc-100 px-4 text-center">
      <div className="bg-card border border-zinc-800 rounded-md p-8 max-w-md w-full flex flex-col items-center">
        <div className="p-3 rounded-md bg-zinc-900 border border-zinc-800 text-rose-400 mb-3">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <span className="inline-block px-2.5 py-0.5 rounded-sm bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-poppins-semi mb-3">
          Error 404
        </span>
        <h1 className="text-xl font-poppins-semi text-zinc-100">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-zinc-400 mb-6">
          URL yang kamu tuju tidak tersedia atau telah dipindahkan.
        </p>
        <Link href="/home" className="ui-btn-primary w-full">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;
