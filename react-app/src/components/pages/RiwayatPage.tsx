"use client";

import React, { useState, useMemo, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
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
import { useLang } from "@/lib/i18n";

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
  if (!id) return "JOK-******";
  if (id.includes("*")) return id;
  return "JOK-******";
};

const maskCustomerPublic = (name: string): string => {
  const clean = (name || "Pelanggan").trim();
  if (clean.includes("*")) return clean;
  if (clean.length <= 2) return `${clean.slice(0, 1) || "U"}***`;
  return `${clean.slice(0, 3)}***`;
};

const splitOrderItems = (trx: StoreOrder): string[] => {
  if (trx.itemsDetail?.length) return trx.itemsDetail.map((it) => (it.qty > 1 ? `${it.name} (x${it.qty})` : it.name));
  return (trx.item || "").split(/,\s+/).map((x) => x.trim()).filter(Boolean);
};

const getOrderGames = (trx: StoreOrder): string[] => {
  const games = new Set<string>();
  if (trx.itemsDetail?.length) trx.itemsDetail.forEach((it) => it.game && games.add(it.game));
  else {
    games.add(trx.game);
    Object.keys(GAME_META).forEach((g) => trx.item.includes(g) && games.add(g));
  }
  return Array.from(games);
};

const STATUS_META: Record<
  Exclude<StatusFilter, "ALL">,
  { label: string; pill: string; icon: React.ReactNode }
> = {
  InProgress: {
    label: "Dikerjakan",
    pill: "bg-brand text-ink border-ink",
    icon: <PlayCircle className="w-3.5 h-3.5" weight="fill" />,
  },
  Queued: {
    label: "Antrian",
    pill: "bg-spark text-ink border-ink",
    icon: <Hourglass className="w-3.5 h-3.5" weight="fill" />,
  },
  Completed: {
    label: "Selesai",
    pill: "bg-emerald-400 text-ink border-ink",
    icon: <CheckCircle className="w-3.5 h-3.5" weight="fill" />,
  },
  WaitingPayment: {
    label: "Menunggu bayar",
    pill: "bg-raised text-zinc-300 border-line-strong",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
};

const renderStatusPill = (status: OrderStatus) => {
  const meta =
    STATUS_META[(status as Exclude<StatusFilter, "ALL">)] || STATUS_META.WaitingPayment;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 text-[11px] font-poppins-semi whitespace-nowrap ${meta.pill}`}
    >
      {meta.icon}
      <span>{meta.label}</span>
    </span>
  );
};

const RiwayatPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const hydrated = useHydrated();
  const { isEn } = useLang();

  const [gameFilter, setGameFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [liveOverride, setLiveOverride] = useState<StoreOrder[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => setLiveOverride(null), [reduxOrders]);
  const rawOrders = liveOverride ?? (hydrated ? reduxOrders : defaultOrders);

  const visibleOrders = useMemo(
    () => rawOrders.filter((o) => o.status !== "Cancelled"),
    [rawOrders]
  );

  const statusCounts = useMemo(() => {
    const c = { InProgress: 0, Queued: 0, Completed: 0, WaitingPayment: 0 };
    visibleOrders.forEach((o) => {
      if (o.status in c) c[o.status as keyof typeof c] += 1;
    });
    return c;
  }, [visibleOrders]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return visibleOrders.filter((trx) => {
      const matchGame = gameFilter === "Semua" || getOrderGames(trx).includes(gameFilter);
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
    <div className="min-h-screen bg-page text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 space-y-6 text-left">
        {/* Judul */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link
              href="/home"
              className="inline-flex items-center gap-1 mb-2 text-xs text-zinc-400 hover:text-fg font-poppins-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isEn ? "Catalog" : "Katalog"}</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-poppins-semi tracking-tight text-zinc-100">
                {isEn ? "Live Orders" : "Live Pembelian"}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-400 border-2 border-ink text-ink text-[11px] font-poppins-semi -rotate-2 shadow-[0_2px_0_0_#06222c]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ink opacity-40" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-ink" />
                </span>
                LIVE
              </span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-400 inline-flex items-center gap-1.5">
              <LockSimple className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
              {isEn
                ? "Latest orders in real time. Customer names & invoices are masked."
                : "Pesanan terbaru secara real-time. Nama & invoice disamarkan."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefreshLive}
            disabled={refreshing}
            className="ui-btn-secondary h-10 px-3.5 gap-2 text-xs disabled:opacity-60"
          >
            <ArrowsClockwise className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            <span>
              {refreshing
                ? isEn
                  ? "Loading…"
                  : "Memuat…"
                : isEn
                ? "Refresh"
                : "Muat ulang"}
            </span>
          </button>
        </div>

        {/* Ringkasan status = filter status */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-label="Filter status pesanan">
          {(["InProgress", "Queued", "Completed", "WaitingPayment"] as const).map((key) => {
            const meta = STATUS_META[key];
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(active ? "ALL" : key)}
                aria-pressed={active}
                className={`sticker-card px-3.5 py-3 text-left flex flex-col gap-2 ${
                  active ? "!border-brand !shadow-[0_4px_0_0_#1b7f9b]" : "sticker-card-hover"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center ${meta.pill}`}>
                    {meta.icon}
                  </span>
                  <span className="font-price text-xl sm:text-2xl text-zinc-100">
                    {statusCounts[key]}
                  </span>
                </span>
                <span className="text-xs font-poppins-semi text-zinc-400">{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filter game + cari */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="min-w-0 flex-1">
            <ScrollX wheelToHorizontal classname="flex items-center gap-2 pt-0.5 pb-1.5">
              {GAME_OPTIONS.map((g) => {
                const isSelected = gameFilter === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGameFilter(g.id)}
                    aria-pressed={isSelected}
                    className={`h-9 px-3 rounded-xl text-[13px] border-2 font-poppins-semi transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap flex-shrink-0 select-none ${
                      isSelected
                        ? "ui-chip-active"
                        : "bg-card border-line text-zinc-300 hover:border-line-strong hover:text-fg"
                    }`}
                  >
                    {g.icon && (
                      <AppImage
                        src={g.icon}
                        alt=""
                        width={18}
                        height={18}
                        sizes="18px"
                        className="w-[18px] h-[18px] rounded-md object-cover flex-shrink-0"
                      />
                    )}
                    <span>{g.label}</span>
                  </button>
                );
              })}
            </ScrollX>
          </div>
          <div className="relative lg:w-72">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari layanan atau invoice…"
              aria-label="Cari layanan atau invoice"
              className="w-full h-10 pl-9 pr-8 text-sm rounded-xl bg-sunken border-2 border-line text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-brand transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-fg"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Feed */}
        <section aria-label="Aktivitas terbaru" className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 px-0.5">
            <h2 className="flex items-center gap-2.5 text-sm sm:text-base font-poppins-semi text-zinc-100">
              <span className="w-1 h-4 rounded-full bg-brand" aria-hidden="true" />
              Aktivitas terbaru
              <span className="font-price text-xs text-zinc-500">{filtered.length}</span>
            </h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs text-zinc-400 hover:text-fg font-poppins-medium underline decoration-zinc-700 underline-offset-4 hover:decoration-brand"
              >
                Reset filter
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="sticker-panel py-12 px-5 text-center flex flex-col items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-brand/10 border-2 border-brand/35 text-brand flex items-center justify-center -rotate-6">
                <Hourglass className="w-6 h-6" />
              </span>
              <p className="text-sm text-zinc-400 max-w-sm">
                {visibleOrders.length === 0 && !hasActiveFilters
                  ? "Belum ada riwayat transaksi. Pesanan joki terbaru akan tampil otomatis di sini."
                  : "Belum ada aktivitas yang cocok dengan filter ini."}
              </p>
              {hasActiveFilters && (
                <button type="button" onClick={resetAllFilters} className="ui-btn-secondary h-9 px-4 text-xs">
                  Reset filter
                </button>
              )}
            </div>
          ) : (
            <ol className="space-y-2.5">
              {filtered.map((trx, idx) => {
                const meta = GAME_META[trx.game];
                const iconSrc = meta?.icon || "/images/e52da5a31de788599378924f0e639557.webp";
                const maskedId = maskInvoicePublic(trx.id);
                const maskedBuyer = maskCustomerPublic(trx.customer);
                const rowKey = `${trx.id}-${idx}`;
                const itemList = splitOrderItems(trx);
                const extraCount = Math.max(0, itemList.length - 1);
                const isOpen = Boolean(expanded[rowKey]);
                const games = getOrderGames(trx);

                return (
                  <li key={rowKey} className="sticker-card p-3.5 sm:p-4 flex gap-3 sm:gap-4">
                    <AppImage
                      src={iconSrc}
                      alt=""
                      width={48}
                      height={48}
                      sizes="48px"
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover border-2 border-line flex-shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[13px] sm:text-sm text-zinc-400 leading-snug min-w-0">
                          <span className="font-poppins-semi text-fg">{maskedBuyer}</span> memesan{" "}
                          <span className="font-poppins-semi text-zinc-100">{itemList[0] || trx.item}</span>
                        </p>
                        <span className="hidden sm:inline-flex flex-shrink-0">{renderStatusPill(trx.status)}</span>
                      </div>

                      {extraCount > 0 && (
                        <div className="mt-1">
                          <button
                            type="button"
                            onClick={() => setExpanded((prev) => ({ ...prev, [rowKey]: !prev[rowKey] }))}
                            aria-expanded={isOpen}
                            className="text-xs text-brand-light hover:text-fg font-poppins-medium transition-colors"
                          >
                            {isOpen ? "Sembunyikan" : `+${extraCount} layanan lain`}
                          </button>
                          {isOpen && (
                            <ul className="mt-1.5 space-y-1 pl-3 border-l-2 border-dashed border-line text-xs text-zinc-300 leading-relaxed">
                              {itemList.slice(1).map((name, i) => (
                                <li key={i}>{name}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      <div className="mt-2.5 pt-2.5 border-t-2 border-dashed border-line flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                        <span className="sm:hidden">{renderStatusPill(trx.status)}</span>
                        {games.map((g) => (
                          <span key={g} className="inline-flex items-center gap-1.5 text-zinc-300 font-poppins-medium">
                            <span className={`w-1.5 h-1.5 rounded-full ${GAME_META[g]?.dotClass || "bg-zinc-500"}`} aria-hidden="true" />
                            {g}
                          </span>
                        ))}
                        <span className="font-price text-[11px] text-zinc-500">{maskedId}</span>
                        {trx.workerName && (
                          <span className="text-zinc-500">
                            Penjoki <span className="text-zinc-300 font-poppins-medium">{trx.workerName}</span>
                          </span>
                        )}
                        <span className="ml-auto flex items-center gap-3">
                          {trx.amount > 0 && (
                            <span className="font-price text-[13px] text-brand">{formatIDR(trx.amount)}</span>
                          )}
                          <span className="inline-flex items-center gap-1 text-zinc-500 whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5" />
                            {trx.date}
                          </span>
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Ajakan ke Cek Order */}
        <div className="sticker-panel px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-poppins-semi text-zinc-100">
              <span className="inline-block w-2.5 h-2.5 rotate-45 rounded-[2px] bg-spark" aria-hidden="true" />
              Punya kode invoice?
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Lihat progres &amp; bukti pengerjaan pesananmu di Cek Order.
            </p>
          </div>
          <Link href="/cek-order" className="ui-btn-primary h-10 px-4 text-xs gap-1.5 flex-shrink-0">
            <span>Buka Cek Order</span>
            <ArrowUpRight className="w-3.5 h-3.5" weight="bold" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RiwayatPage;
