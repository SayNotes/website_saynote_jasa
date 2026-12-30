"use client";

import React, { useState, useEffect, useRef } from "react";
import Header from "@/components/Blocks/Header";
import Footer from "@/components/Blocks/Footer";
import Title from "@/components/Elements/Title";
import AppImage from "@/components/Elements/AppImage";
import ProofGalleryModal from "@/components/Elements/ProofGalleryModal";
import OrderItemsList, { parseOrderItems } from "@/components/Elements/OrderItemsView";
import {
  MagnifyingGlass as Search,
  ArrowLeft,
  Check,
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

/** Garis tahap: selesai = centang, sedang berjalan = cyan penuh, belum = kosong */
const OrderSteps: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const currentIdx = STAGES.findIndex((s) => s.key === status);
  return (
    <ol className="grid grid-cols-4">
      {STAGES.map((st, idx) => {
        const isDone = idx < currentIdx || status === "Completed";
        const isCurrent = idx === currentIdx && !isDone;
        return (
          <li
            key={st.key}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            {idx < STAGES.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-[13px] left-1/2 w-full h-0.5 ${
                  idx < currentIdx ? "bg-brand-deep" : "bg-line"
                }`}
              />
            )}
            <span
              className={`relative w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-poppins-semi tabular-nums ${
                isCurrent
                  ? "bg-brand border-brand text-ink"
                  : isDone
                  ? "bg-card border-brand-deep text-brand"
                  : "bg-card border-line-strong text-zinc-500"
              }`}
            >
              {isDone ? <Check className="w-3.5 h-3.5" weight="bold" /> : idx + 1}
            </span>
            <span
              className={`text-xs ${
                isCurrent
                  ? "font-poppins-semi text-fg"
                  : isDone
                  ? "font-poppins-medium text-zinc-300"
                  : "text-zinc-500"
              }`}
            >
              {st.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const InfoItem: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="min-w-0">
    <dt className="text-xs text-zinc-400">{label}</dt>
    <dd className="mt-0.5 text-sm font-poppins-medium text-zinc-100 break-words">
      {children}
    </dd>
  </div>
);

const renderStatusBadge = (status: OrderStatus) => {
  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border whitespace-nowrap bg-emerald-500/10 border-emerald-500/30 text-emerald-400 text-xs font-poppins-medium">
        <CheckCircle className="w-3.5 h-3.5" weight="fill" />
        Selesai
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border whitespace-nowrap bg-sky-500/10 border-sky-500/30 text-sky-400 text-xs font-poppins-medium">
        <PlayCircle className="w-3.5 h-3.5" weight="fill" />
        Dikerjakan
      </span>
    );
  }
  if (status === "Queued") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border whitespace-nowrap bg-amber-500/10 border-amber-500/30 text-amber-400 text-xs font-poppins-medium">
        <Hourglass className="w-3.5 h-3.5" />
        Antrian
      </span>
    );
  }
  if (status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border whitespace-nowrap bg-rose-500/10 border-rose-500/30 text-rose-400 text-xs font-poppins-medium">
        <XCircle className="w-3.5 h-3.5" weight="fill" />
        Batal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border whitespace-nowrap bg-zinc-800 border-zinc-700 text-zinc-300 text-xs font-poppins-medium">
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

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-14 space-y-6">
        {/* Header */}
        <div>
          <Link
            href="/home"
            className="inline-flex items-center gap-1 mb-2 text-xs text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Katalog</span>
          </Link>
          <Title>Cek Status Pesanan Joki</Title>
          <p className="text-sm text-zinc-400 mt-1">
            Lacak tahap pengerjaan, catatan harian penjoki, dan bukti screenshot tanpa perlu login.
          </p>
        </div>

        {/* Form Pencarian Invoice / UID */}
        <section className="sticker-panel p-4 sm:p-6 space-y-4">
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Contoh: JOK-A1B2C3"
                aria-label="Kode Invoice"
                className="w-full h-11 pl-10 pr-11 text-sm rounded-xl bg-sunken border-2 border-line text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-brand-deep transition-colors"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword("");
                    setSubmittedKeyword("");
                  }}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-zinc-500 hover:text-zinc-200"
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
              <span>{searching ? "Mencari..." : "Lacak Order"}</span>
            </button>
          </form>

          {savedInvoiceChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-400 mr-1">
                {hydrated && authUser
                  ? "Tersimpan di HP & akun Google"
                  : "Tersimpan di perangkat ini"}
              </span>
              {savedInvoiceChips.map((inv) => (
                <div
                  key={inv.invoice}
                  className="inline-flex items-center rounded-lg bg-raised border border-line-strong hover:border-brand/60 text-xs text-zinc-200 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setKeyword(inv.invoice);
                      runLookup(inv.invoice);
                    }}
                    className="px-2.5 py-1.5 font-price hover:text-fg"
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
                      className="pr-2.5 pl-0.5 py-2 text-zinc-500 hover:text-rose-400"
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
          <div className="sticker-panel px-5 py-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center">
              <Receipt className="w-6 h-6" />
            </div>
            <h2 className="text-base font-poppins-semi text-zinc-100">
              Lacak Pesanan dengan Kode Invoice Resmi
            </h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              Kode Invoice (contoh <span className="text-zinc-200 font-poppins-medium tabular-nums">JOK-A1B2C3</span>) otomatis dibuat &amp; tersimpan di perangkat ini maupun akun Google Anda setelah checkout.
            </p>
          </div>
        ) : searching ? (
          <div className="sticker-panel px-5 py-10 text-center text-sm text-zinc-400">
            Memeriksa status pesanan di database...
          </div>
        ) : matchedOrders.length === 0 ? (
          <div className="sticker-panel px-5 py-10 text-center space-y-3">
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
          <div className="space-y-6">
            {matchedOrders.map((o) => {
              const currentIdx = STAGES.findIndex((s) => s.key === o.status);
              const hasProofs = Boolean(
                o.proofImages && o.proofImages.length > 0
              );
              const isPrivacyMasked = o.id.includes("*") || o.uid.includes("*");
              const iconSrc =
                GAME_ICON[o.game] || "/images/e52da5a31de788599378924f0e639557.webp";
              const parsed = parseOrderItems(o);
              const waHelpUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
                `Halo Admin SAYNOTE JOKI, saya ingin menanyakan update untuk Invoice ${o.id} (${parsed.shortLabel}).`
              )}`;

              return (
                <article
                  key={o.id}
                  className="sticker-panel divide-y divide-line"
                >
                  {/* Identitas order & status */}
                  <header className="flex items-start gap-3.5 p-4 sm:px-6 sm:py-5">
                    <AppImage
                      src={iconSrc}
                      alt=""
                      width={48}
                      height={48}
                      sizes="48px"
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-price text-base sm:text-lg text-fg leading-6 break-all">
                        {o.id}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        <span className="block sm:inline">{o.game}</span>
                        <span className="hidden sm:inline"> · </span>
                        <span className="block sm:inline">{o.date}</span>
                      </p>
                    </div>
                    <div className="flex-shrink-0">{renderStatusBadge(o.status)}</div>
                  </header>

                  {/* Tahap pengerjaan & update terbaru */}
                  {(o.status !== "Cancelled" || o.progressNote) && (
                    <div className="p-4 sm:px-6 sm:py-5 space-y-5">
                      {o.status !== "Cancelled" && <OrderSteps status={o.status} />}
                      {o.progressNote && (
                        <div>
                          <h3 className="text-xs text-zinc-400">
                            Update terbaru dari penjoki
                          </h3>
                          <p className="mt-1 text-sm text-zinc-100 leading-relaxed whitespace-pre-line break-words">
                            {o.progressNote}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Rincian layanan + total */}
                  <div className="p-4 sm:px-6 sm:py-5">
                    <OrderItemsList order={o} total={o.amount} discount={o.discount} />
                  </div>

                  {/* Info pesanan */}
                  <dl className="p-4 sm:px-6 sm:py-5 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
                    <InfoItem label="Pemesan">{o.customer}</InfoItem>
                    <InfoItem label="UID">
                      {o.uid === "Koordinasi WA"
                        ? "Via WhatsApp"
                        : !o.uid || o.uid === "-"
                        ? "-"
                        : `${o.uid} (${o.server})`}
                    </InfoItem>
                    <InfoItem label="Metode bayar">
                      {o.paymentMethod || "QRIS"}
                    </InfoItem>
                    <InfoItem label="Penjoki">
                      {o.workerName || "Menunggu penugasan"}
                    </InfoItem>
                    <InfoItem label="Estimasi">
                      {o.deadline || "Sesuai jadwal antrian"}
                    </InfoItem>
                    <InfoItem label="Koordinasi akun">
                      {!o.loginMethod || o.loginMethod === "Koordinasi WA"
                        ? "Via WhatsApp"
                        : `${o.loginMethod} / ${o.safePlayHours || "Bebas"}`}
                    </InfoItem>
                  </dl>

                  {/* Privasi, aksi, & QRIS */}
                  <div className="p-4 sm:px-6 sm:py-5 space-y-4">
                    {isPrivacyMasked && !hasProofs && (
                      <div className="flex items-start gap-2 text-xs text-zinc-400 leading-relaxed">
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

                    <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
                      {o.status === "WaitingPayment" &&
                        (o.paymentMethod || "QRIS") === "QRIS" && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenQrisOrderId((prev) =>
                                prev === o.id ? null : o.id
                              )
                            }
                            className="ui-btn-primary gap-2"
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
                          className="ui-btn-primary gap-2"
                        >
                          <Images className="w-4 h-4" />
                          <span>Lihat Bukti ({o.proofImages?.length})</span>
                        </button>
                      )}
                      <a
                        href={waHelpUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ui-btn-secondary gap-2"
                      >
                        <WhatsappLogo className="w-4 h-4 text-emerald-400" />
                        <span>Tanya Admin WA</span>
                      </a>
                    </div>

                    {openQrisOrderId === o.id &&
                      o.status === "WaitingPayment" &&
                      (o.paymentMethod || "QRIS") === "QRIS" && (
                        <div className="rounded-xl bg-sunken border border-line p-4 text-center space-y-3">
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
                </article>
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
