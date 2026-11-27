"use client";

import React, { useState, useMemo } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import {
  Clock,
  CheckCircle,
  PlayCircle,
  Hourglass,
  MagnifyingGlass as Search,
  X,
  ArrowsClockwise,
  Receipt,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  useHydrated,
  defaultOrders,
  OrderStatus,
  StoreOrder,
  pushToast,
} from "@/store/ReduxProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { mapOrderRow } from "@/lib/supabase/api";

const GAME_OPTIONS = [
  { id: "Semua", label: "Semua Game", icon: "" },
  {
    id: "Wuthering Waves",
    label: "Wuthering Waves",
    icon: "/images/wuwa-icon.jpg",
  },
  {
    id: "Genshin Impact",
    label: "Genshin Impact",
    icon: "/images/54795ec619ebda94c86d00184861c96f.webp",
  },
  {
    id: "Honkai Star Rail",
    label: "Honkai: Star Rail",
    icon: "/images/e52da5a31de788599378924f0e639557.webp",
  },
  {
    id: "Arknights: Endfield",
    label: "Arknights: Endfield",
    icon: "/images/endfield-icon.jpg",
  },
];

const GAME_ICON: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
};

type StatusFilter = "ALL" | "ACTIVE" | "Queued" | "InProgress" | "Completed";

const STAGES: Array<OrderStatus> = [
  "WaitingPayment",
  "Queued",
  "InProgress",
  "Completed",
];

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(Number(num) || 0));

const maskInvoicePublic = (id: string): string => {
  if (!id) return "JOK-****";
  if (id.includes("*")) return id;
  return `JOK-****${id.slice(-2)}`;
};

const maskCustomerPublic = (name: string): string => {
  const clean = (name || "Pelanggan").trim();
  if (clean.includes("*")) return clean;
  if (clean.length <= 2) return `${clean.slice(0, 1) || "U"}***`;
  return `${clean.slice(0, 3)}***`;
};

const renderStatusPill = (status: OrderStatus) => {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
        <CheckCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Selesai</span>
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-sky-500/10 border-sky-500/30 text-sky-300 text-xs font-poppins-medium">
        <PlayCircle className="w-3.5 h-3.5" weight="fill" />
        <span>Dikerjakan</span>
      </span>
    );
  }
  if (status === "Queued") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-amber-500/10 border-amber-500/30 text-amber-300 text-xs font-poppins-medium">
        <Hourglass className="w-3.5 h-3.5" />
        <span>Antrian</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-zinc-900 border-zinc-800 text-zinc-300 text-xs font-poppins-medium">
      <Clock className="w-3.5 h-3.5 text-zinc-400" />
      <span>Menunggu Bayar</span>
    </span>
  );
};

const RiwayatPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const hydrated = useHydrated();

  const [gameFilter, setGameFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [liveOverride, setLiveOverride] = useState<StoreOrder[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const rawOrders = liveOverride ?? (hydrated ? reduxOrders : defaultOrders);

  const visibleOrders = useMemo(
    () => rawOrders.filter((o) => o.status !== "Cancelled"),
    [rawOrders]
  );

  const counts = useMemo(() => {
    const queued = visibleOrders.filter((o) => o.status === "Queued").length;
    const inProgress = visibleOrders.filter(
      (o) => o.status === "InProgress"
    ).length;
    const completed = visibleOrders.filter(
      (o) => o.status === "Completed"
    ).length;
    return {
      total: visibleOrders.length,
      active: queued + inProgress,
      queued,
      inProgress,
      completed,
    };
  }, [visibleOrders]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return visibleOrders.filter((trx) => {
      const matchGame = gameFilter === "Semua" || trx.game === gameFilter;
      const matchStatus =
        statusFilter === "ALL"
          ? true
          : statusFilter === "ACTIVE"
          ? trx.status === "Queued" || trx.status === "InProgress"
          : trx.status === statusFilter;
      const maskedCustomer = maskCustomerPublic(trx.customer).toLowerCase();
      const maskedId = maskInvoicePublic(trx.id).toLowerCase();
      const matchQuery =
        !q ||
        maskedCustomer.includes(q) ||
        trx.item.toLowerCase().includes(q) ||
        maskedId.includes(q) ||
        trx.game.toLowerCase().includes(q);
      return matchGame && matchStatus && matchQuery;
    });
  }, [visibleOrders, gameFilter, statusFilter, searchTerm]);

  const handleRefreshLive = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data } = await supabase.rpc("get_recent_public_orders", {
          p_limit: 30,
        });
        if (data) {
          setLiveOverride(data.map(mapOrderRow));
          dispatch(
            pushToast({
              message: "Antrian live diperbarui",
              type: "info",
            })
          );
        }
      }
    } catch {
      // ignore network error
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 space-y-6 text-left">
        {/* Header Terpadu */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-800/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Title>Live Antrian &amp; Transaksi</Title>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span>Live</span>
              </span>
            </div>
            <p className="text-sm text-zinc-400">
              Aktivitas pesanan terbaru &amp; antrian pengerjaan joki di SAYNOTE
              secara transparan.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleRefreshLive}
              disabled={refreshing}
              className="ui-btn-secondary h-9 px-3.5 text-xs gap-1.5"
            >
              <ArrowsClockwise
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Memuat..." : "Perbarui"}</span>
            </button>
            <Link
              href="/cek-order"
              className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Lacak Invoice Saya</span>
            </Link>
          </div>
        </div>

        {/* Kartu Ringkasan Sekaligus Filter Status (Klik untuk Filter) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {(
            [
              {
                key: "ALL" as StatusFilter,
                label: "Semua Aktivitas",
                count: counts.total,
                valueClass: "text-white",
              },
              {
                key: "Queued" as StatusFilter,
                label: "Dalam Antrian",
                count: counts.queued,
                valueClass: "text-amber-300",
              },
              {
                key: "InProgress" as StatusFilter,
                label: "Sedang Dikerjakan",
                count: counts.inProgress,
                valueClass: "text-sky-300",
              },
              {
                key: "Completed" as StatusFilter,
                label: "Selesai Bersih",
                count: counts.completed,
                valueClass: "text-emerald-400",
              },
            ] as const
          ).map((stat) => {
            const active = statusFilter === stat.key;
            return (
              <button
                key={stat.key}
                type="button"
                onClick={() =>
                  setStatusFilter((prev) =>
                    prev === stat.key && stat.key !== "ALL" ? "ALL" : stat.key
                  )
                }
                className={`rounded-xl px-4 py-3.5 text-left border transition-colors ${
                  active
                    ? "bg-zinc-900 border-zinc-600"
                    : "bg-[#111114] border-zinc-800/90 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-400 truncate">
                    {stat.label}
                  </span>
                  {active && stat.key !== "ALL" && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-poppins-medium">
                      Filter
                    </span>
                  )}
                </div>
                <p
                  className={`text-xl sm:text-2xl font-poppins-semi tabular-nums mt-1 ${stat.valueClass}`}
                >
                  {stat.count}
                </p>
              </button>
            );
          })}
        </div>

        {/* Bar Filter Game 1 Baris Rapi + Pencarian */}
        <div className="bg-[#111114] border border-zinc-800/90 rounded-xl p-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
            {GAME_OPTIONS.map((g) => {
              const isSelected = gameFilter === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGameFilter(g.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-poppins-medium transition-colors inline-flex items-center gap-2 whitespace-nowrap flex-shrink-0 ${
                    isSelected
                      ? "bg-white text-zinc-950 font-poppins-semi"
                      : "bg-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                  }`}
                >
                  {g.icon && (
                    <AppImage
                      src={g.icon}
                      alt={g.label}
                      width={16}
                      height={16}
                      sizes="16px"
                      className="w-4 h-4 rounded-sm object-cover flex-shrink-0"
                    />
                  )}
                  <span>{g.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64 flex-shrink-0">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari layanan atau game..."
              className="w-full h-8 pl-8 pr-7 text-xs rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Papan Aktivitas & Antrian Joki */}
        <section className="bg-[#111114] border border-zinc-800/90 rounded-xl overflow-hidden">
          <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-5 py-3 border-b border-zinc-800/80 bg-zinc-950/50 text-[11px] uppercase tracking-wider text-zinc-500 font-poppins-semi">
            <div className="col-span-6">Layanan &amp; Pemesan</div>
            <div className="col-span-3">Tahap Pengerjaan</div>
            <div className="col-span-3 text-right">Status &amp; Waktu</div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-14 px-4 text-center space-y-3">
              <p className="text-sm font-poppins-medium text-zinc-300">
                Belum ada transaksi yang sesuai filter ini.
              </p>
              {(gameFilter !== "Semua" ||
                statusFilter !== "ALL" ||
                Boolean(searchTerm)) && (
                <button
                  type="button"
                  onClick={() => {
                    setGameFilter("Semua");
                    setStatusFilter("ALL");
                    setSearchTerm("");
                  }}
                  className="ui-btn-secondary h-8 px-3.5 text-xs mx-auto"
                >
                  Reset Filter
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/80">
              {filtered.map((trx, idx) => {
                const iconSrc =
                  GAME_ICON[trx.game] ||
                  "/images/e52da5a31de788599378924f0e639557.webp";
                const maskedId = maskInvoicePublic(trx.id);
                const maskedBuyer = maskCustomerPublic(trx.customer);
                const stageIdx = Math.max(0, STAGES.indexOf(trx.status));

                return (
                  <div
                    key={`${trx.id}-${idx}`}
                    className="px-4 sm:px-5 py-4 grid grid-cols-1 sm:grid-cols-12 gap-3.5 sm:gap-4 items-center hover:bg-zinc-900/35 transition-colors"
                  >
                    {/* Kolom 1: Ikon Game + Nama Layanan + Info Masked */}
                    <div className="sm:col-span-6 flex items-start sm:items-center gap-3.5 min-w-0">
                      <AppImage
                        src={iconSrc}
                        alt={trx.game}
                        width={42}
                        height={42}
                        sizes="42px"
                        className="w-10 h-10 rounded-lg object-cover border border-zinc-800 flex-shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-poppins-semi text-zinc-100 leading-snug line-clamp-1">
                          {trx.item}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400">
                          <span className="text-zinc-300 font-poppins-medium">
                            {trx.game}
                          </span>
                          <span className="text-zinc-700">·</span>
                          <span>{maskedBuyer}</span>
                          <span className="text-zinc-700">·</span>
                          <span className="text-zinc-500 tabular-nums font-poppins-medium">
                            {maskedId}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Kolom 2: Bar 4 Tahap Mini + Nominal */}
                    <div className="sm:col-span-3 flex sm:flex-col items-center sm:items-start justify-between gap-2">
                      <div className="w-32 sm:w-full max-w-[148px] space-y-1.5">
                        <div className="grid grid-cols-4 gap-1">
                          {STAGES.map((st, sIdx) => {
                            const passed = stageIdx >= sIdx;
                            const barColor =
                              trx.status === "Completed"
                                ? "bg-emerald-400"
                                : trx.status === "InProgress"
                                ? "bg-sky-400"
                                : trx.status === "Queued"
                                ? "bg-amber-400"
                                : "bg-zinc-400";
                            return (
                              <span
                                key={st}
                                className={`h-1.5 rounded-full ${
                                  passed ? barColor : "bg-zinc-800"
                                }`}
                              />
                            );
                          })}
                        </div>
                        <p className="text-[11px] text-zinc-500 tabular-nums">
                          Tahap {stageIdx + 1}/4
                          {trx.amount > 0 ? ` · ${formatIDR(trx.amount)}` : ""}
                        </p>
                      </div>
                    </div>

                    {/* Kolom 3: Status Pill & Waktu */}
                    <div className="sm:col-span-3 flex sm:flex-col items-center sm:items-end justify-between gap-1.5 border-t sm:border-t-0 border-zinc-800/60 pt-2.5 sm:pt-0">
                      {renderStatusPill(trx.status)}
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        {trx.date}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Callout Bawah Menuju Cek Order */}
        <div className="bg-[#111114] border border-zinc-800/90 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-poppins-semi text-zinc-100">
              Ingin melihat bukti screenshot &amp; catatan harian pesanan Anda?
            </p>
            <p className="text-xs text-zinc-400">
              Demi privasi pemilik akun, kode invoice di halaman publik ini
              disamarkan. Gunakan Kode Invoice lengkap Anda di halaman Cek Order.
            </p>
          </div>
          <Link
            href="/cek-order"
            className="ui-btn-secondary h-9 px-4 text-xs gap-1.5 flex-shrink-0"
          >
            <span>Buka Cek Order</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RiwayatPage;
