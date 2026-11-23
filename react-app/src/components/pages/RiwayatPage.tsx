"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  ReceiptText,
  X,
  Copy,
  Check,
  MessageCircle,
} from "lucide-react";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppSelector,
  defaultOrders,
  StoreOrder,
} from "@/store/ReduxProvider";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const maskUid = (uid: string) => {
  const clean = uid.trim();
  if (clean.length <= 5) return clean;
  return `${clean.slice(0, 3)}***${clean.slice(-3)}`;
};

const RiwayatPage: React.FC = () => {
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const storeConfig = useAppSelector((s) => s.catalog.config);
  const [mounted, setMounted] = useState(false);
  const [gameFilter, setGameFilter] = useState("Semua");
  const [trackQuery, setTrackQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const orders = mounted ? reduxOrders : defaultOrders;

  const filtered = orders.filter((trx) => {
    const matchGame = gameFilter === "Semua" || trx.game === gameFilter;
    const q = trackQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      trx.id.toLowerCase().includes(q) ||
      trx.uid.toLowerCase().includes(q) ||
      trx.customer.toLowerCase().includes(q) ||
      trx.item.toLowerCase().includes(q);
    return matchGame && matchQuery;
  });

  const handleCopyInvoice = (id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(id).catch(() => {});
    }
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const renderStatusBadge = (status: StoreOrder["status"]) => {
    if (status === "Completed") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-[11px] font-poppins-medium">
          <CheckCircle2 className="w-3 h-3" />
          Sukses
        </span>
      );
    }
    if (status === "Cancelled") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border bg-rose-500/10 border-rose-500/30 text-rose-400 text-[11px] font-poppins-medium">
          <XCircle className="w-3 h-3" />
          Batal
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border bg-amber-500/10 border-amber-500/30 text-amber-400 text-[11px] font-poppins-medium">
        <Clock className="w-3 h-3" />
        Proses
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Title>Riwayat & Lacak Pesanan</Title>
            <p className="text-xs text-zinc-400 mt-1">
              Pantau transaksi live atau cari kode invoice (misal{" "}
              <span className="text-zinc-200 font-poppins-medium">TRX-1091</span>) dan UID kamu.
            </p>
          </div>
          <Link href="/home" className="ui-btn-secondary h-9 px-3 text-xs gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>

        {/* Lacak Pesanan & Filter Game */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder="Lacak kode invoice (TRX-...) atau UID game..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-md bg-[#121215] border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
            />
            {trackQuery && (
              <button
                type="button"
                onClick={() => setTrackQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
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
        </div>

        <div className="bg-[#121215] border border-zinc-800 rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left text-zinc-200">
              <thead className="bg-zinc-900/70 text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Invoice</th>
                  <th className="py-3 px-4">Pembeli / UID</th>
                  <th className="py-3 px-4">Game & Item</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-zinc-500 text-xs sm:text-sm"
                    >
                      Tidak ditemukan transaksi yang cocok dengan pencarian Anda.
                    </td>
                  </tr>
                ) : (
                  filtered.map((trx) => (
                    <tr
                      key={trx.id}
                      onClick={() => setSelectedOrder(trx)}
                      className="hover:bg-zinc-900/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-poppins-semi text-blue-400">
                        {trx.id}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-poppins-medium text-white">
                          {trx.customer}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          UID {maskUid(trx.uid)} ({trx.server})
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-zinc-100">{trx.item}</p>
                        <p className="text-[11px] text-zinc-500">{trx.game}</p>
                      </td>
                      <td className="py-3 px-4 font-poppins-semi text-zinc-100">
                        {formatIDR(trx.amount)}
                      </td>
                      <td className="py-3 px-4">
                        {renderStatusBadge(trx.status)}
                      </td>
                      <td className="py-3 px-4 text-xs text-zinc-400">
                        {trx.date}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrder(trx);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-zinc-900 border border-zinc-700 hover:border-blue-500 text-[11px] text-zinc-200 hover:text-white transition-colors"
                        >
                          <ReceiptText className="w-3 h-3 text-blue-400" />
                          <span>Invoice</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal Detail Invoice */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121215] border border-zinc-800 rounded-md max-w-md w-full p-5 space-y-4 shadow-2xl text-left"
          >
            <div className="flex items-start justify-between border-b border-zinc-800 pb-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-poppins-medium">
                  Detail Invoice Transaksi
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <h3 className="text-base font-poppins-semi text-white">
                    {selectedOrder.id}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyInvoice(selectedOrder.id)}
                    className="p-1 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                    title="Salin kode invoice"
                  >
                    {copiedId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-sm bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                aria-label="Tutup invoice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-zinc-950 border border-zinc-800/80 rounded-md p-3">
              <div>
                <p className="text-zinc-500 text-[11px]">Status</p>
                <div className="mt-1">
                  {renderStatusBadge(selectedOrder.status)}
                </div>
              </div>
              <div>
                <p className="text-zinc-500 text-[11px]">Waktu Order</p>
                <p className="text-zinc-200 font-poppins-medium mt-1">
                  {selectedOrder.date}
                </p>
              </div>
              <div>
                <p className="text-zinc-500 text-[11px]">Pembeli</p>
                <p className="text-zinc-200 font-poppins-medium mt-0.5">
                  {selectedOrder.customer}
                </p>
              </div>
              <div>
                <p className="text-zinc-500 text-[11px]">UID & Server</p>
                <p className="text-zinc-200 font-poppins-medium mt-0.5">
                  {maskUid(selectedOrder.uid)} ({selectedOrder.server})
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-[11px] font-poppins-semi text-zinc-400 uppercase tracking-wider">
                Rincian Item
              </p>
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-md p-3 space-y-2">
                {selectedOrder.itemsDetail &&
                selectedOrder.itemsDetail.length > 0 ? (
                  selectedOrder.itemsDetail.map((it, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-zinc-100 truncate">
                          {it.name} x{it.qty}
                        </p>
                        <p className="text-[10px] text-zinc-500">{it.game}</p>
                      </div>
                      <span className="text-zinc-200 font-poppins-medium flex-shrink-0">
                        {formatIDR(it.price * it.qty)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-between items-center gap-2">
                    <div>
                      <p className="text-zinc-100">{selectedOrder.item}</p>
                      <p className="text-[10px] text-zinc-500">
                        {selectedOrder.game}
                      </p>
                    </div>
                    <span className="text-zinc-200 font-poppins-medium">
                      {formatIDR(selectedOrder.subTotal)}
                    </span>
                  </div>
                )}

                <div className="border-t border-zinc-800 pt-2 space-y-1">
                  <div className="flex justify-between text-zinc-400">
                    <span>Sub Total</span>
                    <span>{formatIDR(selectedOrder.subTotal)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>
                      Diskon
                      {selectedOrder.couponCode
                        ? ` (+ Kupon ${selectedOrder.couponCode})`
                        : ""}
                    </span>
                    <span className="text-emerald-400">
                      -{formatIDR(selectedOrder.discount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-poppins-semi text-white pt-1.5 border-t border-zinc-800">
                    <span>Total Bayar</span>
                    <span>{formatIDR(selectedOrder.amount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href={`https://wa.me/${storeConfig.waNumber}?text=${encodeURIComponent(
                  `Halo Admin SAYNOTE, saya ingin cek status pesanan dengan Invoice *${selectedOrder.id}* (${selectedOrder.item}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 ui-btn-primary h-9 text-xs gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Tanya Admin via WA</span>
              </a>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="ui-btn-secondary h-9 px-4 text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default RiwayatPage;
