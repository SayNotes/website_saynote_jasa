"use client";

import React, { useState } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import { ArrowLeft, CheckCircle2, Clock, ShoppingBag } from "lucide-react";
import { InstantLink as Link } from "@/context/InstantNav";

const purchaseHistory = [
  {
    id: "TRX-1091",
    buyer: "Sultan A.",
    uid: "801***912",
    game: "Honkai Star Rail",
    item: "6480 + 1600 Oneiric Shard",
    price: 1490000,
    status: "Sukses",
    time: "Baru saja",
  },
  {
    id: "TRX-1090",
    buyer: "Endmin_01",
    uid: "550***831",
    game: "Arknights: Endfield",
    item: "Talos-II Pioneer Pass",
    price: 79000,
    status: "Sukses",
    time: "1 menit lalu",
  },
  {
    id: "TRX-1089",
    buyer: "Lumine_ID",
    uid: "819***844",
    game: "Genshin Impact",
    item: "Blessing of the Welkin Moon",
    price: 75000,
    status: "Sukses",
    time: "2 menit lalu",
  },
  {
    id: "TRX-1088",
    buyer: "Perlica_T2",
    uid: "550***123",
    game: "Arknights: Endfield",
    item: "3280 Originium Prime",
    price: 750000,
    status: "Proses",
    time: "4 menit lalu",
  },
  {
    id: "TRX-1087",
    buyer: "Kafka_H",
    uid: "805***390",
    game: "Honkai Star Rail",
    item: "Express Supply Pass",
    price: 75000,
    status: "Sukses",
    time: "5 menit lalu",
  },
  {
    id: "TRX-1086",
    buyer: "Wriothesley",
    uid: "811***204",
    game: "Genshin Impact",
    item: "1980 + 260 Genesis Crystal",
    price: 450000,
    status: "Sukses",
    time: "8 menit lalu",
  },
];

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(num);

const RiwayatPage: React.FC = () => {
  const [gameFilter, setGameFilter] = useState("Semua");

  const filtered = purchaseHistory.filter(
    (trx) => gameFilter === "Semua" || trx.game === gameFilter
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Title>Riwayat Pembelian Live</Title>
          <Link href="/home" className="ui-btn-secondary h-9 px-3 text-xs gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>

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
                  ? "bg-blue-600 border-blue-500 text-white"
                  : "bg-[#121215] border-zinc-800 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="bg-[#121215] border border-zinc-800 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left text-zinc-200">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 font-poppins-medium">
                  <th className="py-3 px-4">ID Transaksi</th>
                  <th className="py-3 px-4">Pembeli & UID</th>
                  <th className="py-3 px-4">Game</th>
                  <th className="py-3 px-4">Produk</th>
                  <th className="py-3 px-4">Nominal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((trx) => (
                  <tr
                    key={trx.id}
                    className="border-b border-zinc-800/60 hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-poppins-semi text-blue-400">
                      {trx.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-poppins-medium text-white">
                        {trx.buyer}
                      </p>
                      <p className="text-[11px] text-zinc-500">UID: {trx.uid}</p>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">{trx.game}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-zinc-200">
                        <ShoppingBag className="w-3.5 h-3.5 text-blue-400" />
                        {trx.item}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-poppins-semi text-zinc-100">
                      {formatIDR(trx.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs border font-poppins-medium ${
                          trx.status === "Sukses"
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                            : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        }`}
                      >
                        {trx.status === "Sukses" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {trx.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-500">{trx.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RiwayatPage;
