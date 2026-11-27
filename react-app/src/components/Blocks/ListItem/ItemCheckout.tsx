"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import ItemPrice from "./ItemPrice";
import CouponTicketSection, {
  CouponData,
  calculateCouponDiscount,
} from "./CouponTicket";
import {
  WhatsappLogo as MessageCircle,
  QrCode,
  ShieldCheck,
  Plus,
  CaretRight,
} from "@phosphor-icons/react/dist/ssr";
import {
  CartItemState,
  StoreOrder,
  useAppDispatch,
  useAppSelector,
  clearCart,
  createOrder,
  incrementCouponUsage,
  pushToast,
} from "@/store/ReduxProvider";
import {
  placeValidatedOrderDb,
  readLocalUidPrefs,
  saveLocalUidPrefs,
} from "@/lib/supabase/api";
import { saveRecentLocalInvoice } from "@/lib/localInvoices";

export interface CompletedOrderSummary {
  order: StoreOrder;
  waUrl: string;
}

interface ItemCheckoutProps {
  items?: CartItemState[];
  subTotal?: number;
  discount?: number;
  waNumber: string;
  onOrderSuccess?: (summary: CompletedOrderSummary) => void;
}

const normalizeWhatsappNumber = (raw: string): string => {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
};

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const ItemCheckout: React.FC<ItemCheckoutProps> = ({
  items = [],
  subTotal = 0,
  discount = 0,
  waNumber,
  onOrderSuccess,
}) => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);

  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [requestNotes, setRequestNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [showQrisPreview, setShowQrisPreview] = useState(false);
  const [showNoteInput, setShowNoteInput] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prefs = readLocalUidPrefs();
    if (prefs.savedWhatsapp) {
      setCustomerWhatsapp((prev) => prev || prefs.savedWhatsapp || "");
    }
  }, []);

  const sub = Number(subTotal);
  const promoDis = Number(discount);
  const couponDis = calculateCouponDiscount(appliedCoupon, sub);
  const totalDiscount = promoDis + couponDis;
  const afterDiscount = sub - totalDiscount < 0 ? 0 : sub - totalDiscount;
  const total = afterDiscount;

  useEffect(() => {
    if (!authUser && appliedCoupon) {
      setAppliedCoupon(null);
    }
  }, [authUser, appliedCoupon]);

  useEffect(() => {
    if (appliedCoupon && sub < appliedCoupon.minSubtotal) {
      setAppliedCoupon(null);
    }
  }, [sub, appliedCoupon]);

  const handleOpenCheckout = () => {
    if (items.length === 0) return;
    const rawWa = customerWhatsapp.trim();
    if (rawWa) {
      const digits = rawWa.replace(/\D/g, "");
      if (digits.length < 9 || digits.length > 15) {
        setErrorMsg(
          "Nomor WhatsApp tidak valid (masukkan 9–15 digit angka, atau kosongkan jika ingin langsung lanjut)."
        );
        return;
      }
    }
    setErrorMsg("");
    setShowModal(true);
  };

  const buildWhatsAppUrl = (
    invoiceId: string,
    customerLabel: string,
    finalSub = sub,
    finalDiscount = totalDiscount,
    finalTotal = total
  ) => {
    const itemLines = items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.name} (${it.game}) x${it.qty} = ${formatIDR(
            it.price * it.qty
          )}`
      )
      .join("\n");

    const messageLines = [
      `Halo Admin SAYNOTE JOKI, saya ingin konfirmasi pesanan Jasa Joki:`,
      ``,
      `*Kode Invoice:* ${invoiceId}`,
      `*Pemesan:* ${customerLabel}`,
      `*Catatan Pesanan:* ${requestNotes.trim() || "Tidak ada catatan khusus"}`,
      `*Metode Bayar:* QRIS All-Payment (Rp 0 Biaya Admin)`,
      ``,
      `*Daftar Layanan Joki:*`,
      itemLines,
      ``,
      `Sub Total: ${formatIDR(finalSub)}`,
      `Total Potongan: -${formatIDR(finalDiscount)}`,
    ];

    if (appliedCoupon) {
      messageLines.push(`Kode Kupon: ${appliedCoupon.code}`);
    }

    messageLines.push(`*Total Bayar: ${formatIDR(finalTotal)}*`);
    messageLines.push(``);
    messageLines.push(
      `_Halo kak, detail informasi akun game & jadwal main aman saya sampaikan langsung di chat ini ya._`
    );

    return `https://wa.me/${waNumber}?text=${encodeURIComponent(
      messageLines.join("\n")
    )}`;
  };

  const handleConfirmOrder = async () => {
    if (submittingOrder) return;
    setSubmittingOrder(true);
    setErrorMsg("");

    const waWindow =
      typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;

    try {
      const cleanBuyerWa = normalizeWhatsappNumber(customerWhatsapp);
      if (cleanBuyerWa) {
        saveLocalUidPrefs({ savedWhatsapp: customerWhatsapp.trim() });
      }

      const customerLabel =
        authUser?.username ||
        (cleanBuyerWa ? `Guest_${cleanBuyerWa.slice(-4)}` : "Pelanggan WA");

      const created = await placeValidatedOrderDb({
        customerName: customerLabel,
        userEmail: authUser?.email,
        customerWhatsapp: cleanBuyerWa || undefined,
        gameUid: "Koordinasi WA",
        gameServer: "Via WA",
        loginMethod: "Koordinasi WA",
        safePlayHours: "Sesuai Chat WA",
        notes: requestNotes.trim() || undefined,
        paymentMethod: "QRIS",
        couponCode: appliedCoupon?.code,
        items: items.map((it) => ({
          id: it.id,
          productId: it.productId ?? it.id,
          variantId: it.variantId,
          name: it.name,
          qty: it.qty,
        })),
      });

      const invoiceId = created.invoice_code;
      const waUrl = buildWhatsAppUrl(
        invoiceId,
        customerLabel,
        Number(created.subtotal),
        Number(created.discount_amount),
        Number(created.amount)
      );

      if (waWindow && !waWindow.closed) {
        waWindow.location.href = waUrl;
      }

      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");

      const newOrder: StoreOrder = {
        id: invoiceId,
        customer: customerLabel,
        uid: "Koordinasi WA",
        server: "Via WA",
        game: created.game || items[0]?.game || "Wuthering Waves",
        item: created.item_summary,
        itemsDetail: created.items,
        subTotal: Number(created.subtotal),
        discount: Number(created.discount_amount),
        couponCode: created.coupon_code || undefined,
        paymentMethod: "QRIS",
        paymentFee: Number(created.payment_fee),
        amount: Number(created.amount),
        status: "WaitingPayment",
        date: `Hari ini, ${hh}:${mm}`,
        userEmail: authUser?.email,
        customerWhatsapp: cleanBuyerWa || undefined,
        loginMethod: "Koordinasi WA",
        safePlayHours: "Sesuai Chat WA",
        requestNotes: requestNotes.trim() || undefined,
        workerId: created.worker_id ?? undefined,
        workerName: created.worker_name ?? undefined,
        workerCommission:
          created.worker_commission !== null &&
          created.worker_commission !== undefined
            ? Number(created.worker_commission)
            : undefined,
        progressNote:
          "Pesanan diterima, menunggu konfirmasi pembayaran & koordinasi akun di WhatsApp.",
        deadline: "Sesuai estimasi layanan",
        proofImages: [],
      };

      dispatch(createOrder(newOrder));
      saveRecentLocalInvoice({
        invoice: invoiceId,
        game: newOrder.game,
        item: newOrder.item,
        date: newOrder.date,
      });

      if (appliedCoupon && created.coupon_code) {
        dispatch(incrementCouponUsage(appliedCoupon.code));
      }

      dispatch(
        pushToast({
          message: `Pesanan ${invoiceId} berhasil dicatat!`,
          type: "success",
        })
      );

      setShowModal(false);
      setAppliedCoupon(null);
      dispatch(clearCart());
      onOrderSuccess?.({ order: newOrder, waUrl });
    } catch (err) {
      if (waWindow && !waWindow.closed) {
        waWindow.close();
      }
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memproses pesanan. Silakan coba lagi.";
      setErrorMsg(msg);
      dispatch(pushToast({ message: msg, type: "error" }));
      setShowModal(false);
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="w-full bg-[#111114] border border-zinc-800/90 p-5 sm:p-6 flex flex-col gap-4 rounded-xl text-left">
      {/* Header & Alur Singkat 1 Baris */}
      <div className="space-y-3 pb-3.5 border-b border-zinc-800/80">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-poppins-semi text-white tracking-tight">
            Ringkasan Pesanan
          </h3>
          <span className="text-[11px] text-zinc-400 font-poppins-medium">
            Tanpa Isi UID
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-zinc-950 border border-zinc-800/80 px-3 py-2 text-[11px] font-poppins-medium text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="text-emerald-400 font-poppins-semi tabular-nums">01</span>
            <span>Invoice</span>
          </span>
          <CaretRight className="w-3 h-3 text-zinc-600 flex-shrink-0" />
          <span className="inline-flex items-center gap-1.5">
            <span className="text-emerald-400 font-poppins-semi tabular-nums">02</span>
            <span>QRIS</span>
          </span>
          <CaretRight className="w-3 h-3 text-zinc-600 flex-shrink-0" />
          <span className="inline-flex items-center gap-1.5">
            <span className="text-emerald-400 font-poppins-semi tabular-nums">03</span>
            <span>WA Admin</span>
          </span>
        </div>
      </div>

      {/* Input Ringkas: Nomor WA + Catatan Lipat (Progressive Disclosure) */}
      <div className="space-y-2.5">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-zinc-200 font-poppins-medium">
              Nomor WhatsApp
            </label>
            <span className="text-[11px] text-zinc-500">Opsional</span>
          </div>
          <input
            type="tel"
            value={customerWhatsapp}
            onChange={(e) => {
              setCustomerWhatsapp(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="08xxxxxxxxxx (untuk info progres)"
            className="w-full h-10 px-3.5 text-sm rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors tabular-nums"
          />
        </div>

        {!showNoteInput && !requestNotes ? (
          <button
            type="button"
            onClick={() => setShowNoteInput(true)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 font-poppins-medium transition-colors pt-0.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah catatan pesanan</span>
          </button>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-zinc-200 font-poppins-medium">
                Catatan Pesanan
              </label>
              {!requestNotes && (
                <button
                  type="button"
                  onClick={() => setShowNoteInput(false)}
                  className="text-[11px] text-zinc-500 hover:text-zinc-300"
                >
                  Tutup
                </button>
              )}
            </div>
            <textarea
              rows={2}
              value={requestNotes}
              onChange={(e) => setRequestNotes(e.target.value)}
              placeholder="Request singkat untuk penjoki..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>
        )}
      </div>

      {/* Metode Pembayaran: 1 Kartu Ringkas */}
      <div className="rounded-lg bg-zinc-950 border border-zinc-800/90 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
              <QrCode className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-poppins-semi text-zinc-100 truncate">
                QRIS All-Payment
              </p>
              <p className="text-[11px] text-zinc-400 truncate">
                TOKO SAYNOTE · Bebas Biaya Admin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowQrisPreview((prev) => !prev)}
            className="h-7 px-2.5 rounded bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-[11px] text-zinc-200 font-poppins-medium flex-shrink-0 transition-colors"
          >
            {showQrisPreview ? "Tutup" : "Lihat QR"}
          </button>
        </div>

        {showQrisPreview && (
          <div className="pt-2.5 border-t border-zinc-800/70 text-center">
            <img
              src="/images/qris-saynote.jpg"
              alt="QRIS TOKO SAYNOTE"
              className="w-44 h-auto mx-auto rounded-lg bg-white p-1.5 border border-zinc-700"
            />
          </div>
        )}
      </div>

      {/* Kupon Diskon */}
      <CouponTicketSection
        subTotal={sub}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
      />

      {/* Rincian Tagihan */}
      <div className="flex flex-col w-full font-poppins-regular gap-2 pt-3.5 border-t border-zinc-800/80">
        <div className="flex justify-between items-center text-sm">
          <span className="text-zinc-400">Sub Total</span>
          <ItemPrice className="text-zinc-200">{sub}</ItemPrice>
        </div>
        {promoDis > 0 && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-400">Diskon Promo</span>
            <ItemPrice negative className="text-emerald-400">
              {promoDis}
            </ItemPrice>
          </div>
        )}
        {appliedCoupon && couponDis > 0 && (
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-200 font-poppins-medium">
              Kupon ({appliedCoupon.code})
            </span>
            <ItemPrice negative className="text-emerald-400">
              {couponDis}
            </ItemPrice>
          </div>
        )}
        <div className="flex justify-between items-center text-sm">
          <span className="text-zinc-400">Biaya Admin</span>
          <span className="text-xs font-poppins-medium text-emerald-400 tabular-nums">
            Rp 0
          </span>
        </div>
        <div className="flex justify-between items-center pt-3 mt-1 border-t border-zinc-800/80 font-poppins-semi">
          <span className="text-zinc-100 text-base">Total Bayar</span>
          <ItemPrice className="text-white text-lg">{total}</ItemPrice>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300 font-poppins-medium">
          {errorMsg}
        </div>
      )}

      <button
        type="button"
        onClick={handleOpenCheckout}
        className="w-full h-11 px-4 rounded-lg bg-white hover:bg-zinc-100 active:scale-[0.99] text-zinc-950 font-poppins-semi text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
      >
        <MessageCircle className="w-4 h-4" weight="fill" />
        <span>Pesan &amp; Lanjut ke WhatsApp</span>
      </button>

      {/* Modal Konfirmasi Ringkas & Jelas */}
      {mounted &&
        showModal &&
        createPortal(
          <div
            className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-[120] px-4 py-6 overflow-y-auto"
            onClick={() => {
              if (!submittingOrder) setShowModal(false);
            }}
          >
            <div
              className="bg-[#121215] border border-zinc-800 text-zinc-100 p-5 sm:p-6 rounded-xl shadow-2xl max-w-md w-full text-left space-y-4 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-base sm:text-lg font-poppins-semi text-white">
                Konfirmasi Pesanan
              </h4>

              {/* Ringkasan Item & Nominal */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3.5 space-y-2 text-xs">
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-start justify-between gap-3"
                    >
                      <span className="text-zinc-300 line-clamp-1">
                        {it.name}{" "}
                        <span className="text-zinc-500">×{it.qty}</span>
                      </span>
                      <span className="text-zinc-100 font-poppins-medium tabular-nums flex-shrink-0">
                        {formatIDR(it.price * it.qty)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800 text-sm font-poppins-semi text-white">
                  <span>Total Bayar (QRIS)</span>
                  <span className="tabular-nums">{formatIDR(total)}</span>
                </div>
              </div>

              {/* Pengingat Keamanan Singkat */}
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-zinc-200 leading-relaxed">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5"
                  weight="fill"
                />
                <span>
                  Detail akun game &amp; jadwal main hanya dikoordinasikan melalui{" "}
                  <strong className="text-white font-poppins-semi">
                    WhatsApp resmi Admin
                  </strong>{" "}
                  setelah ini.
                </span>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={() => setShowModal(false)}
                  className="flex-1 ui-btn-secondary h-10 text-sm"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={handleConfirmOrder}
                  className="flex-1 ui-btn-primary h-10 text-sm gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submittingOrder ? "Memproses..." : "Lanjut ke WhatsApp"}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ItemCheckout;
