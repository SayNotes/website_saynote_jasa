"use client";

import React, { useState, useEffect, useRef } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import ProofGalleryModal from "@/components/Elements/ProofGalleryModal";
import {
  MagnifyingGlass as Search,
  ArrowLeft,
  CheckCircle,
  Clock,
  PlayCircle,
  Hourglass,
  XCircle,
  Images,
  WhatsappLogo,
  X,
  Receipt,
  LockSimple,
  QrCode,
  DownloadSimple,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link, useInstantNav } from "@/context/InstantNav";
import {
  useAppSelector,
  useHydrated,
  StoreOrder,
  OrderStatus,
} from "@/store/ReduxProvider";
import {
  lookupPublicOrdersDb,
  fetchUserPersonalOrders,
} from "@/lib/supabase/api";
import {
  readRecentLocalInvoices,
  removeRecentLocalInvoice,
  SavedLocalInvoice,
} from "@/lib/localInvoices";
import { useLang } from "@/lib/i18n";

const GAME_ICON: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
};

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const STAGES: Array<{ key: OrderStatus; label: string }> = [
  { key: "WaitingPayment", label: "Bayar" },
  { key: "Queued", label: "Antrian" },
  { key: "InProgress", label: "Dikerjakan" },
  { key: "Completed", label: "Selesai" },
];

const renderStatusBadge = (status: OrderStatus) => {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
        <CheckCircle className="w-3.5 h-3.5" weight="fill" />
        Selesai
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-sky-500/10 border-sky-500/30 text-sky-400 text-xs font-poppins-medium">
        <PlayCircle className="w-3.5 h-3.5" weight="fill" />
        Dikerjakan
      </span>
    );
  }
  if (status === "Queued") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-amber-500/10 border-amber-500/30 text-amber-400 text-xs font-poppins-medium">
        <Hourglass className="w-3.5 h-3.5" />
        Antrian
      </span>
    );
  }
  if (status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-rose-500/10 border-rose-500/30 text-rose-400 text-xs font-poppins-medium">
        <XCircle className="w-3.5 h-3.5" weight="fill" />
        Batal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border bg-zinc-800 border-zinc-700 text-zinc-300 text-xs font-poppins-medium">
      <Clock className="w-3.5 h-3.5" />
      Menunggu Bayar
    </span>
  );
};

const CekOrderPage: React.FC = () => {
  const { query } = useInstantNav();
  const waNumber = useAppSelector((s) => s.catalog.config.waNumber);
  const authUser = useAppSelector((s) => s.auth.user);
  const hydrated = useHydrated();
  const [keyword, setKeyword] = useState("");
  const { isEn } = useLang();
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [matchedOrders, setMatchedOrders] = useState<StoreOrder[]>([]);
  const [searching, setSearching] = useState(false);
  const [proofModalOrder, setProofModalOrder] = useState<StoreOrder | null>(
    null
  );
  const [openQrisOrderId, setOpenQrisOrderId] = useState<string | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<SavedLocalInvoice[]>([]);
  const [accountInvoices, setAccountInvoices] = useState<SavedLocalInvoice[]>(
    []
  );

  useEffect(() => {
    setRecentInvoices(readRecentLocalInvoices());
  }, []);

  useEffect(() => {
    if (!hydrated || !authUser?.email) {
      setAccountInvoices([]);
      return;
    }
    let active = true;
    fetchUserPersonalOrders(authUser.email)
      .then((rows) => {
        if (!active) return;
        setAccountInvoices(
          rows.slice(0, 8).map((r) => ({
            invoice: r.id,
            game: r.game,
            item: r.item,
            date: r.date,
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [hydrated, authUser?.email]);

  const savedInvoiceChips = React.useMemo(() => {
    const map = new Map<
      string,
      SavedLocalInvoice & { fromLocal: boolean; fromAccount: boolean }
    >();
    recentInvoices.forEach((inv) => {
      map.set(inv.invoice.toUpperCase(), {
        ...inv,
        fromLocal: true,
        fromAccount: false,
      });
    });
    accountInvoices.forEach((inv) => {
      const key = inv.invoice.toUpperCase();
      const existing = map.get(key);
      if (existing) {
        existing.fromAccount = true;
      } else {
        map.set(key, { ...inv, fromLocal: false, fromAccount: true });
      }
    });
    return Array.from(map.values()).slice(0, 8);
  }, [recentInvoices, accountInvoices]);

  const latestLookupRef = useRef("");
  const runLookup = async (rawKw: string) => {
    const clean = rawKw.trim();
    latestLookupRef.current = clean;
    setSubmittedKeyword(clean);
    if (clean.length < 4) {
      setMatchedOrders([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    try {
      const results = await lookupPublicOrdersDb(clean);
      if (latestLookupRef.current === clean) setMatchedOrders(results);
    } finally {
      if (latestLookupRef.current === clean) setSearching(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(query);
    const presetId = params.get("id");
    if (presetId) {
      setKeyword(presetId);
      runLookup(presetId);
    }
  }, [query]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runLookup(keyword);
  };

  return (
    <div className="min-h-screen bg-page text-zinc-100 flex flex-col justify-between">
      <Header linked="/cart" iconName="cart" />

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-14 space-y-6">
        {/* Header */}
        <div>
          <div>
            <Link href="/home" className="inline-flex items-center gap-1 mb-2 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"><ArrowLeft className="w-3.5 h-3.5" /><span>{isEn ? "Catalog" : "Katalog"}</span></Link>
            <Title>{isEn ? "Track Your Order Status" : "Cek Status Pesanan Joki"}</Title>
            <p className="text-sm text-zinc-400 mt-1">
              {isEn
                ? "Track live progress, booster notes, and screenshot proofs without logging in."
                : "Lacak tahap pengerjaan, catatan harian penjoki, dan bukti screenshot tanpa perlu login."}
            </p>
          </div>
        </div>

        {/* Form Pencarian Invoice / UID */}
        <section className="bg-card border border-zinc-800/90 rounded-xl p-5 sm:p-6 space-y-4">
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={isEn ? "Example: JOK-A1B2C3" : "Contoh: JOK-A1B2C3"}
                className="w-full h-11 pl-10 pr-9 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword("");
                    setSubmittedKeyword("");
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={searching}
              className="ui-btn-primary h-11 px-6 text-sm gap-2 flex-shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>{searching ? (isEn ? "Searching..." : "Mencari...") : (isEn ? "Track Order" : "Lacak Order")}</span>
            </button>
          </form>

          {savedInvoiceChips.length > 0 && (
            <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500">
                {hydrated && authUser
                  ? isEn
                    ? "Saved on this device & Google Account:"
                    : "Tersimpan di HP & Akun Google:"
                  : isEn
                  ? "Saved on this device:"
                  : "Tersimpan di perangkat ini:"}
              </span>
              {savedInvoiceChips.map((inv) => (
                <div
                  key={inv.invoice}
                  className="inline-flex items-center rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs text-zinc-200 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setKeyword(inv.invoice);
                      runLookup(inv.invoice);
                    }}
                    className="px-2.5 py-1 font-poppins-medium tabular-nums hover:text-fg"
                    title={`${inv.game} — ${inv.item}`}
                  >
                    {inv.invoice}
                  </button>
                  {inv.fromLocal && !inv.fromAccount && (
                    <button
                      type="button"
                      onClick={() => {
                        removeRecentLocalInvoice(inv.invoice);
                        setRecentInvoices(readRecentLocalInvoices());
                      }}
                      className="pr-2 pl-0.5 py-1 text-zinc-500 hover:text-rose-400"
                      aria-label={`Hapus ${inv.invoice} dari riwayat perangkat`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Hasil Pelacakan */}
        {!submittedKeyword ? (
          <div className="bg-card border border-zinc-800/80 rounded-xl p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center">
              <Receipt className="w-6 h-6" />
            </div>
            <h2 className="text-base font-poppins-semi text-zinc-100">
              {isEn
                ? "Track Orders with Your Official Invoice Code"
                : "Lacak Pesanan dengan Kode Invoice Resmi"}
            </h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              {isEn ? (
                <>Your Invoice Code (e.g. <span className="text-zinc-200 font-poppins-medium tabular-nums">JOK-A1B2C3</span>) is automatically created and saved on this device or your Google account after checkout.</>
              ) : (
                <>Kode Invoice (contoh <span className="text-zinc-200 font-poppins-medium tabular-nums">JOK-A1B2C3</span>) otomatis dibuat &amp; tersimpan di perangkat ini maupun akun Google Anda setelah checkout.</>
              )}
            </p>
          </div>
        ) : searching ? (
          <div className="bg-card border border-zinc-800/80 rounded-xl p-10 text-center text-sm text-zinc-400">
            Memeriksa status pesanan di database...
          </div>
        ) : matchedOrders.length === 0 ? (
          <div className="bg-card border border-zinc-800/80 rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-poppins-semi text-zinc-100">
              Pesanan tidak ditemukan
            </p>
            <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              {submittedKeyword.length < 4 ? (
                <>Masukkan minimal 4 karakter Kode Invoice (contoh: JOK-A1B2C3).</>
              ) : (
                <>
                  Tidak ada order joki yang cocok dengan{" "}
                  <span className="text-zinc-100 font-poppins-medium">&ldquo;{submittedKeyword}&rdquo;</span>
                  . Periksa kembali penulisan Kode Invoice Anda (contoh: JOK-A1B2C3).
                </>
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {matchedOrders.map((o) => {
              const currentIdx = STAGES.findIndex((s) => s.key === o.status);
              const hasProofs = Boolean(
                o.proofImages && o.proofImages.length > 0
              );
              const isPrivacyMasked = o.id.includes("*") || o.uid.includes("*");
              const iconSrc =
                GAME_ICON[o.game] || "/images/e52da5a31de788599378924f0e639557.webp";
              const waHelpUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
                `Halo Admin SAYNOTE JOKI, saya ingin menanyakan update untuk Invoice ${o.id} (${o.item}).`
              )}`;

              return (
                <div
                  key={o.id}
                  className="bg-card border border-zinc-800/90 rounded-xl p-5 sm:p-6 space-y-5"
                >
                  {/* Atas: Identitas Order & Status */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-zinc-800/80">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <AppImage
                        src={iconSrc}
                        alt={o.game}
                        width={48}
                        height={48}
                        sizes="48px"
                        className="w-12 h-12 rounded-lg object-cover border border-zinc-800 flex-shrink-0"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-poppins-semi text-orange-400 tabular-nums">
                            {o.id}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {o.game} / {o.date}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-poppins-semi text-fg">
                          {o.item}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Pemesan: <span className="text-zinc-200">{o.customer}</span>
                          {o.uid &&
                          o.uid !== "-" &&
                          o.uid !== "Koordinasi WA" ? (
                            <>
                              {" "}
                              / UID{" "}
                              <span className="text-zinc-200 tabular-nums">
                                {o.uid}
                              </span>{" "}
                              ({o.server})
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      {renderStatusBadge(o.status)}
                      <span className="text-base font-poppins-semi text-fg tabular-nums">
                        {formatIDR(o.amount)}
                      </span>
                    </div>
                  </div>

                  {/* Tahap Pengerjaan 4 Langkah (Tanpa Persentase) */}
                  {o.status !== "Cancelled" && (
                    <div className="space-y-2">
                      <p className="text-xs text-zinc-400 font-poppins-medium">
                        Tahap Pengerjaan
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {STAGES.map((st, idx) => {
                          const isDone = currentIdx >= idx;
                          const isCurrent = currentIdx === idx;
                          return (
                            <div
                              key={st.key}
                              className={`px-3 py-2.5 rounded-lg border text-center text-xs font-poppins-medium transition-colors ${
                                isCurrent
                                  ? "ui-chip-active"
                                  : isDone
                                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                  : "bg-zinc-950 border-zinc-800/80 text-zinc-500"
                              }`}
                            >
                              {idx + 1}. {st.label}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Informasi Operasional Joki */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-3">
                      <p className="text-zinc-500">Penjoki Bertugas</p>
                      <p className="text-sm font-poppins-medium text-zinc-100 mt-0.5">
                        {o.workerName || "Menunggu penugasan"}
                      </p>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-3">
                      <p className="text-zinc-500">Estimasi / Target</p>
                      <p className="text-sm font-poppins-medium text-zinc-100 mt-0.5">
                        {o.deadline || "Sesuai jadwal antrian"}
                      </p>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-3">
                      <p className="text-zinc-500">Koordinasi Akun</p>
                      <p className="text-sm font-poppins-medium text-zinc-100 mt-0.5 truncate">
                        {!o.loginMethod || o.loginMethod === "Koordinasi WA"
                          ? "Via WhatsApp Resmi"
                          : `${o.loginMethod} / ${o.safePlayHours || "Bebas"}`}
                      </p>
                    </div>
                  </div>

                  {/* Catatan Update Terbaru */}
                  {o.progressNote && (
                    <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg px-4 py-3 text-sm text-zinc-200 leading-relaxed">
                      <span className="text-xs uppercase tracking-wider text-zinc-500 font-poppins-medium block mb-1">
                        Update Terbaru dari Penjoki
                      </span>
                      {o.progressNote}
                    </div>
                  )}

                  {isPrivacyMasked && !hasProofs && (
                    <div className="flex items-start gap-2 rounded-lg bg-zinc-950 border border-zinc-800/80 px-3.5 py-2.5 text-xs text-zinc-400">
                      <LockSimple className="w-4 h-4 text-zinc-400 flex-shrink-0 mt-0.5" />
                      <span>
                        Demi privasi akun, masukkan{" "}
                        <strong className="text-zinc-200 font-poppins-medium">
                          Kode Invoice lengkap (JOK-XXXXXX)
                        </strong>{" "}
                        atau masuk ke akun Anda untuk melihat lampiran foto bukti screenshot.
                      </span>
                    </div>
                  )}

                  {/* Aksi Bawah: Bukti Screenshot & Tanya WA */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80">
                    <div className="text-xs text-zinc-400">
                      Metode bayar:{" "}
                      <span className="text-zinc-200 font-poppins-medium">
                        {o.paymentMethod || "QRIS"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {o.status === "WaitingPayment" &&
                        (o.paymentMethod || "QRIS") === "QRIS" && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenQrisOrderId((prev) =>
                                prev === o.id ? null : o.id
                              )
                            }
                            className="h-9 px-3.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-300 text-xs font-poppins-semi inline-flex items-center gap-1.5 transition-colors"
                          >
                            <QrCode className="w-4 h-4" />
                            <span>
                              {openQrisOrderId === o.id
                                ? "Tutup QRIS"
                                : "Bayar via QRIS"}
                            </span>
                          </button>
                        )}
                      {hasProofs && (
                        <button
                          type="button"
                          onClick={() => setProofModalOrder(o)}
                          className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5"
                        >
                          <Images className="w-4 h-4" />
                          <span>Lihat Bukti ({o.proofImages?.length})</span>
                        </button>
                      )}
                      <a
                        href={waHelpUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-btn-secondary h-9 px-3.5 text-xs gap-1.5"
                      >
                        <WhatsappLogo className="w-4 h-4 text-emerald-400" />
                        <span>Tanya Admin WA</span>
                      </a>
                    </div>
                  </div>

                  {openQrisOrderId === o.id &&
                    o.status === "WaitingPayment" &&
                    (o.paymentMethod || "QRIS") === "QRIS" && (
                      <div className="rounded-lg bg-zinc-950 border border-zinc-800 p-4 text-center space-y-2.5">
                        <p className="text-xs font-poppins-semi text-zinc-200">
                          Scan QRIS TOKO SAYNOTE — Total {formatIDR(o.amount)} (Bebas Biaya Admin)
                        </p>
                        <img
                          src="/images/qris-saynote.jpg"
                          alt="QRIS TOKO SAYNOTE"
                          className="w-52 h-auto mx-auto rounded-lg bg-white p-2 border border-zinc-700"
                        />
                        <div className="flex justify-center">
                          <a
                            href="/images/qris-saynote.jpg"
                            download="QRIS-TOKO-SAYNOTE.jpg"
                            className="ui-btn-secondary h-8 px-3 text-xs gap-1.5"
                          >
                            <DownloadSimple className="w-3.5 h-3.5" />
                            <span>Unduh QRIS</span>
                          </a>
                        </div>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal Bukti Screenshot */}
      <ProofGalleryModal
        order={proofModalOrder}
        onClose={() => setProofModalOrder(null)}
      />

      <Footer />
    </div>
  );
};

export default CekOrderPage;
