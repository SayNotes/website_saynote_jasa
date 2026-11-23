"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import { ArrowLeft, ShoppingBag, Clock } from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import { useAppSelector, defaultOrders } from "@/store/ReduxProvider";

const RiwayatPage: React.FC = () => {
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const [mounted, setMounted] = useState(false);
  const [gameFilter, setGameFilter] = useState("Semua");

  useEffect(() => {
    setMounted(true);
  }, []);

  const orders = mounted ? reduxOrders : defaultOrders;

  const filtered = orders.filter(
    (trx) => gameFilter === "Semua" || trx.game === gameFilter
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Title>Live Pembelian</Title>
            <p className="text-xs text-zinc-400 mt-1">
              Aktivitas pembelian terbaru di SAYNOTE Top-Up Store.
            </p>
          </div>
          <Link href="/home" className="ui-btn-secondary h-9 px-3 text-xs gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>

        {/* Filter Game */}
        <div className="flex flex-wrap gap-2">
          {[
            "Semua",
            "Honkai Star Rail",
            "Genshin Impact",
            "Arknights: Endfield",
          ].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGameFilter(g)}
              className={`px-3 py-1.5 rounded-md text-xs border font-poppins-medium transition-colors ${
                gameFilter === g
                  ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
                  : "bg-[#121215] border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-white"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Daftar Ringkas: Nama, Beli Apa, Kapan */}
        <div className="bg-[#121215] border border-zinc-800 rounded-md divide-y divide-zinc-800 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs sm:text-sm text-zinc-500">
              Belum ada aktivitas pembelian untuk game ini.
            </div>
          ) : (
            filtered.map((trx) => (
              <div
                key={trx.id}
                className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-900/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center flex-shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm text-zinc-300 truncate">
                      <span className="font-poppins-semi text-white">
                        {trx.customer}
                      </span>{" "}
                      membeli{" "}
                      <span className="font-poppins-medium text-orange-400">
                        {trx.item}
                      </span>
                    </p>
                    <p className="text-[11px] text-zinc-500">{trx.game}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 flex-shrink-0">
                  <Clock className="w-3 h-3 text-zinc-500" />
                  <span>{trx.date}</span>
                </span>
              </div>
            ))
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RiwayatPage;
