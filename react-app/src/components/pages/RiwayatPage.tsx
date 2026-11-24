"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  PlayCircle,
  Hourglass,
  MagnifyingGlass as Search,
  X,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppSelector,
  defaultOrders,
  OrderStatus,
} from "@/store/ReduxProvider";

const GAME_META: Record<
  string,
  { icon: string; badgeClass: string; dotClass: string }
> = {
  "Wuthering Waves": {
    icon: "/images/wuwa-icon.jpg",
    badgeClass: "bg-teal-500/10 border-teal-400/30 text-teal-300",
    dotClass: "bg-teal-400",
  },
  "Genshin Impact": {
    icon: "/images/54795ec619ebda94c86d00184861c96f.webp",
    badgeClass: "bg-indigo-500/10 border-indigo-400/30 text-indigo-300",
    dotClass: "bg-indigo-400",
  },
  "Honkai Star Rail": {
    icon: "/images/e52da5a31de788599378924f0e639557.webp",
    badgeClass: "bg-pink-500/10 border-pink-400/30 text-pink-300",
    dotClass: "bg-pink-400",
  },
  "Arknights: Endfield": {
    icon: "/images/endfield-icon.jpg",
    badgeClass: "bg-yellow-500/10 border-yellow-400/30 text-yellow-300",
    dotClass: "bg-yellow-400",
  },
};

const renderStatusPill = (status: OrderStatus) => {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
        <CheckCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Selesai</span>
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-sky-500/10 border-sky-500/30 text-sky-400 text-xs font-poppins-medium">
        <PlayCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Dikerjakan</span>
      </span>
    );
  }
  if (status === "Queued") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-amber-500/10 border-amber-500/30 text-amber-400 text-xs font-poppins-medium">
        <Hourglass className="w-3.5 h-3.5" />
        <span>Antrian</span>
      </span>
    );
  }
  if (status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-rose-500/10 border-rose-500/30 text-rose-400 text-xs font-poppins-medium">
        <XCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Batal</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-zinc-800/80 border-zinc-700 text-zinc-300 text-xs font-poppins-medium">
      <Clock className="w-3.5 h-3.5" />
      <span>Menunggu Bayar</span>
    </span>
  );
};

const RiwayatPage: React.FC = () => {
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const [mounted, setMounted] = useState(false);
  const [gameFilter, setGameFilter] = useState("Semua");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const orders = mounted ? reduxOrders : defaultOrders;

  const completedCount = orders.filter((o) => o.status === "Completed").length;
  const activeCount = orders.filter(
    (o) => o.status === "InProgress" || o.status === "Queued"
  ).length;

  const filtered = orders.filter((trx) => {
    const matchGame = gameFilter === "Semua" || trx.game === gameFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchQuery =
      !q ||
      trx.customer.toLowerCase().includes(q) ||
      trx.item.toLowerCase().includes(q) ||
      trx.id.toLowerCase().includes(q) ||
      trx.game.toLowerCase().includes(q);
    return matchGame && matchQuery;
  });

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-14 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2.5">
              <Title>Live Pembelian & Antrian Joki</Title>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span>Live</span>
              </span>
            </div>
            <p className="text-sm text-zinc-400 mt-1">
              Pantau antrian & progres pengerjaan jasa joki terbaru di SAYNOTE JOKI secara transparan.
            </p>
          </div>
          <Link href="/home" className="ui-btn-secondary h-10 px-4 text-sm gap-1.5">
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>

        {/* Ringkasan Statistik Minimalis */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#121215] border border-zinc-800/90 rounded-lg px-4 py-3.5">
            <p className="text-xs text-zinc-400">Total Order Joki</p>
            <p className="text-lg sm:text-xl font-poppins-semi text-white tabular-nums mt-0.5">
              {orders.length}
            </p>
          </div>
          <div className="bg-[#121215] border border-zinc-800/90 rounded-lg px-4 py-3.5">
            <p className="text-xs text-zinc-400">Sedang Dikerjakan / Antri</p>
            <p className="text-lg sm:text-xl font-poppins-semi text-sky-400 tabular-nums mt-0.5">
              {activeCount}
            </p>
          </div>
          <div className="bg-[#121215] border border-zinc-800/90 rounded-lg px-4 py-3.5">
            <p className="text-xs text-zinc-400">Selesai Dikerjakan</p>
            <p className="text-lg sm:text-xl font-poppins-semi text-emerald-400 tabular-nums mt-0.5">
              {completedCount}
            </p>
          </div>
        </div>

        {/* Filter Game + Pencarian */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              "Semua",
              "Wuthering Waves",
              "Genshin Impact",
              "Honkai Star Rail",
              "Arknights: Endfield",
            ].map((g) => {
              const isSelected = gameFilter === g;
              const dotClass = GAME_META[g]?.dotClass;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGameFilter(g)}
                  className={`px-3.5 h-10 rounded-md text-sm border font-poppins-medium transition-colors inline-flex items-center gap-2 ${
                    isSelected
                      ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
                      : "bg-[#121215] border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  {dotClass && (
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${dotClass}`}
                    />
                  )}
                  <span>{g}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari pembeli, layanan, invoice..."
              className="w-full h-10 pl-9 pr-8 text-sm rounded-md bg-[#121215] border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Daftar Antrian & Transaksi */}
        <div className="bg-[#121215] border border-zinc-800/90 rounded-xl divide-y divide-zinc-800/80 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              Belum ada aktivitas order joki yang cocok dengan filter ini.
            </div>
          ) : (
            filtered.map((trx) => {
              const meta = GAME_META[trx.game];
              const iconSrc =
                meta?.icon || "/images/e52da5a31de788599378924f0e639557.webp";

              return (
                <div
                  key={trx.id}
                  className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-900/45 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <AppImage
                      src={iconSrc}
                      alt={trx.game}
                      width={40}
                      height={40}
                      sizes="40px"
                      className="w-10 h-10 rounded-lg object-cover border border-zinc-800 flex-shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm text-zinc-300 truncate">
                        <span className="font-poppins-semi text-white">
                          {trx.customer}
                        </span>{" "}
                        order{" "}
                        <span className="font-poppins-medium text-zinc-100">
                          {trx.item}
                        </span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded border font-poppins-medium ${
                            meta?.badgeClass ||
                            "bg-zinc-900 border-zinc-800 text-zinc-300"
                          }`}
                        >
                          {trx.game}
                        </span>
                        <span className="text-zinc-500 tabular-nums font-poppins-medium">
                          {trx.id}
                        </span>
                        {trx.workerName && (
                          <span className="text-zinc-400">
                            / Penjoki: {trx.workerName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-[54px] sm:pl-0 flex-shrink-0">
                    {renderStatusPill(trx.status)}

                    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 tabular-nums whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{trx.date}</span>
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RiwayatPage;
