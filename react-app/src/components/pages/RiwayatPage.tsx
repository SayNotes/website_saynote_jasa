"use client";

import React, { useState, useMemo } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import ScrollX from "@/components/Elements/ScrollX";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  PlayCircle,
  Hourglass,
  MagnifyingGlass as Search,
  X,
  ArrowsClockwise,
  Receipt,
  ArrowUpRight,
  LockSimple,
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

const GAME_META: Record<
  string,
  { icon: string; badgeClass: string; dotClass: string }
> = {
  "Wuthering Waves": {
    icon: "/images/wuwa-icon.jpg",
    badgeClass: "bg-sky-500/10 border-sky-400/25 text-sky-300",
    dotClass: "bg-sky-400",
  },
  "Genshin Impact": {
    icon: "/images/54795ec619ebda94c86d00184861c96f.webp",
    badgeClass: "bg-indigo-500/10 border-indigo-400/25 text-indigo-300",
    dotClass: "bg-indigo-400",
  },
  "Honkai Star Rail": {
    icon: "/images/e52da5a31de788599378924f0e639557.webp",
    badgeClass: "bg-pink-500/10 border-pink-400/25 text-pink-300",
    dotClass: "bg-pink-400",
  },
  "Arknights: Endfield": {
    icon: "/images/endfield-icon.jpg",
    badgeClass: "bg-amber-500/10 border-amber-400/25 text-amber-300",
    dotClass: "bg-amber-400",
  },
};

const GAME_OPTIONS = [
  { id: "Semua", label: "Semua", icon: "" },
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
    label: "Endfield",
    icon: "/images/endfield-icon.jpg",
  },
] as const;

type StatusFilter = "ALL" | "InProgress" | "Queued" | "Completed" | "WaitingPayment";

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

const getStatusDotColor = (status: OrderStatus) => {
  if (status === "Completed") return "bg-emerald-400";
  if (status === "InProgress") return "bg-sky-400";
  if (status === "Queued") return "bg-amber-400";
  return "bg-zinc-500";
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

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return visibleOrders.filter((trx) => {
      const matchGame = gameFilter === "Semua" || trx.game === gameFilter;
      const matchStatus =
        statusFilter === "ALL" || trx.status === statusFilter;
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

  const hasActiveFilters =
    statusFilter !== "ALL" || gameFilter !== "Semua" || Boolean(searchTerm);

  const resetAllFilters = () => {
    setGameFilter("Semua");
    setStatusFilter("ALL");
    setSearchTerm("");
  };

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
              message: "Data pembelian terbaru dimuat",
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
              Pantau aktivitas pemesanan &amp; progres pengerjaan jasa joki
              terbaru di SAYNOTE JOKI secara transparan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefreshLive}
              disabled={refreshing}
              className="ui-btn-secondary h-10 px-3.5 text-sm gap-1.5"
              title="Muat ulang aktivitas terbaru"
            >
              <ArrowsClockwise
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
            <Link
              href="/cek-order"
              className="ui-btn-primary h-10 px-4 text-sm gap-1.5"
            >
              <Receipt className="w-4 h-4" />
              <span>Cek Order</span>
            </Link>
            <Link
              href="/home"
              className="ui-btn-secondary h-10 px-3.5 text-sm gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Katalog</span>
            </Link>
          </div>
        </div>

        {/* Filter Game + Status + Pencarian */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <ScrollX
              wheelToHorizontal
              classname="flex items-center gap-2 py-0.5"
            >
              {GAME_OPTIONS.map((g) => {
                const isSelected = gameFilter === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGameFilter(g.id)}
                    className={`h-10 px-3.5 rounded-lg text-sm border font-poppins-medium transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap flex-shrink-0 select-none ${
                      isSelected
                        ? "bg-zinc-100 border-zinc-100 text-zinc-950 font-poppins-semi"
                        : "bg-[#121215] border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700 hover:text-white"
                    }`}
                  >
                    {g.icon && (
                      <AppImage
                        src={g.icon}
                        alt={g.label}
                        width={18}
                        height={18}
                        sizes="18px"
                        className="w-[18px] h-[18px] rounded object-cover flex-shrink-0"
                      />
                    )}
                    <span>{g.label}</span>
                  </button>
                );
              })}
            </ScrollX>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filter status pesanan"
              className="h-10 px-3 rounded-lg bg-[#121215] border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-zinc-600"
            >
              <option value="ALL">Semua Status</option>
              <option value="InProgress">Dikerjakan</option>
              <option value="Queued">Antrian</option>
              <option value="Completed">Selesai</option>
              <option value="WaitingPayment">Menunggu</option>
            </select>

            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari layanan, invoice..."
                className="w-full h-10 pl-9 pr-8 text-sm rounded-lg bg-[#121215] border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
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
        </div>

        {/* Feed Terpadu Antrian & Transaksi */}
        <div className="bg-[#121215] border border-zinc-800/90 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-zinc-800/80 bg-zinc-950/40 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-poppins-semi text-zinc-200">
                Aktivitas &amp; Antrian Terbaru
              </span>
              <span className="text-xs text-zinc-500 tabular-nums">
                {filtered.length} ditampilkan
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs text-zinc-300 hover:text-white underline underline-offset-2"
                >
                  Reset filter
                </button>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
              <LockSimple className="w-3.5 h-3.5 text-zinc-500" />
              <span>Nama &amp; kode invoice disamarkan demi privasi</span>
            </span>
          </div>

          <div className="divide-y divide-zinc-800/80">
            {filtered.length === 0 ? (
              <div className="py-14 px-4 text-center space-y-3">
                <p className="text-sm text-zinc-400">
                  {visibleOrders.length === 0 && !hasActiveFilters
                    ? "Belum ada riwayat transaksi. Pesanan joki terbaru akan tampil otomatis secara real-time di halaman ini."
                    : "Belum ada aktivitas order joki yang cocok dengan filter ini."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="ui-btn-secondary h-9 px-4 text-xs mx-auto"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            ) : (
              filtered.map((trx, idx) => {
                const meta = GAME_META[trx.game];
                const iconSrc =
                  meta?.icon || "/images/e52da5a31de788599378924f0e639557.webp";
                const maskedId = maskInvoicePublic(trx.id);
                const maskedBuyer = maskCustomerPublic(trx.customer);
                const statusDotColor = getStatusDotColor(trx.status);

                return (
                  <div
                    key={`${trx.id}-${idx}`}
                    className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-zinc-900/45 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div className="relative flex-shrink-0">
                        <AppImage
                          src={iconSrc}
                          alt={trx.game}
                          width={44}
                          height={44}
                          sizes="44px"
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg object-cover border border-zinc-800"
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#121215] ${statusDotColor}`}
                        />
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <p className="text-sm text-zinc-400 leading-snug">
                          <span className="font-poppins-semi text-white">
                            {maskedBuyer}
                          </span>{" "}
                          <span>memesan</span>{" "}
                          <span className="font-poppins-medium text-zinc-100">
                            {trx.item}
                          </span>
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-poppins-medium ${
                              meta?.badgeClass ||
                              "bg-zinc-900 border-zinc-800 text-zinc-300"
                            }`}
                          >
                            {trx.game}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-zinc-900/90 border border-zinc-800/90 text-[11px] text-zinc-400 font-poppins-medium tabular-nums">
                            {maskedId}
                          </span>
                          {trx.amount > 0 && (
                            <span className="text-zinc-300 font-poppins-medium tabular-nums">
                              {formatIDR(trx.amount)}
                            </span>
                          )}
                          {trx.workerName && (
                            <span className="text-zinc-500">
                              / Penjoki:{" "}
                              <span className="text-zinc-300">
                                {trx.workerName}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center gap-1.5 pl-[54px] sm:pl-0 flex-shrink-0">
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
        </div>

        {/* Callout Bawah Menuju Cek Order */}
        <div className="bg-[#121215] border border-zinc-800/90 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-poppins-semi text-zinc-100">
              Punya Kode Invoice pesanan sendiri?
            </p>
            <p className="text-xs text-zinc-400">
              Masukkan Kode Invoice lengkap Anda di halaman Cek Order untuk
              melihat catatan progres harian &amp; bukti screenshot pengerjaan.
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
