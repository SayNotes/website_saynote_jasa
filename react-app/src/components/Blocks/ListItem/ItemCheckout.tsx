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
  Receipt,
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

export interface CheckoutGameAccount {
  game: string;
  uid: string;
  server: string;
  loginMethod: string;
}

export interface CompletedOrderSummary {
  order: StoreOrder;
  waUrl: string;
  accounts?: CheckoutGameAccount[];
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
    <div className="w-full bg-[#111114] border border-zinc-800/90 p-5 sm:p-6 flex flex-col gap-5 rounded-xl">
      {/* Header Ringkasan Pesanan & Alur 3 Langkah Resmi */}
      <div className="space-y-4 text-left">
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-zinc-800/80">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-zinc-300" />
            <h3 className="text-base font-poppins-semi text-white tracking-tight">
              Ringkasan Pesanan
            </h3>
          </div>
          <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-poppins-medium">
            Express Checkout
          </span>
        </div>

        {/* Alur Jelas 3 Langkah (Bikin Pembeli Yakin Sebelum Klik) */}
        <div className="rounded-lg bg-zinc-950 border border-zinc-800/90 divide-y divide-zinc-800/70">
          <div className="px-3.5 py-2.5 flex items-center gap-3 text-xs">
            <span className="text-emerald-400 font-poppins-semi tabular-nums flex-shrink-0">
              01
            </span>
            <span className="text-zinc-200 font-poppins-medium">
              Dapatkan Kode Invoice Resmi
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex items-center gap-3 text-xs">
            <span className="text-emerald-400 font-poppins-semi tabular-nums flex-shrink-0">
              02
            </span>
            <span className="text-zinc-200 font-poppins-medium">
              Scan QRIS (Rp 0 Admin)
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex items-center gap-3 text-xs">
            <span className="text-emerald-400 font-poppins-semi tabular-nums flex-shrink-0">
              03
            </span>
            <span className="text-zinc-200 font-poppins-medium">
              Koordinasi Akun Aman di WA Admin
            </span>
          </div>
        </div>

        {/* 2 Input Simpel: Nomor WhatsApp & Catatan Pesanan */}
        <div className="space-y-3 pt-0.5">
          <div>
            <label className="block text-xs text-zinc-200 font-poppins-medium mb-1.5">
              Nomor WhatsApp Anda{" "}
              <span className="text-zinc-500 font-poppins-regular">
                (untuk update progres 1-klik dari Admin)
              </span>
            </label>
            <input
              type="tel"
              value={customerWhatsapp}
              onChange={(e) => {
                setCustomerWhatsapp(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="Contoh: 081234567890"
              className="w-full h-10 px-3.5 text-sm rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-200 font-poppins-medium mb-1.5">
              Catatan Pesanan{" "}
              <span className="text-zinc-500 font-poppins-regular">
                (Opsional)
              </span>
            </label>
            <textarea
              rows={2}
              value={requestNotes}
              onChange={(e) => setRequestNotes(e.target.value)}
              placeholder="Tulis request singkat (mis. jangan pakai Fragile Resin, jadwal main malam)..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Metode Pembayaran QRIS All-Payment */}
      <div className="space-y-2.5 pt-4 border-t border-zinc-800/80 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-poppins-semi text-zinc-100">
            <QrCode className="w-4 h-4 text-emerald-400" />
            <span>Metode Pembayaran</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-poppins-medium">
            Biaya Admin Rp 0
          </span>
        </div>

        <div className="rounded-lg bg-zinc-950 border border-zinc-800/90 p-3.5 space-y-2.5">
          <div className="space-y-1">
            <p className="text-xs sm:text-[13px] font-poppins-semi text-zinc-100">
              QRIS Resmi TOKO SAYNOTE (All-Payment)
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Mendukung scan dari DANA, GoPay, OVO, ShopeePay, SeaBank, BCA, Mandiri, BRI, dan seluruh M-Banking tanpa biaya tambahan.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/70 text-xs">
            <span className="text-zinc-500 tabular-nums">
              NMID: ID1023258891473
            </span>
            <button
              type="button"
              onClick={() => setShowQrisPreview((prev) => !prev)}
              className="text-zinc-200 hover:text-white font-poppins-semi underline underline-offset-2 flex-shrink-0"
            >
              {showQrisPreview ? "Tutup QRIS" : "Lihat QRIS"}
            </button>
          </div>

          {showQrisPreview && (
            <div className="pt-2 text-center space-y-2 border-t border-zinc-800/70">
              <img
                src="/images/qris-saynote.jpg"
                alt="QRIS TOKO SAYNOTE"
                className="w-48 h-auto mx-auto rounded-lg bg-white p-1.5 border border-zinc-700"
              />
              <p className="text-[11px] text-zinc-400">
                QRIS ukuran penuh juga tampil di struk setelah konfirmasi pesanan.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Kupon & Ringkasan Nominal */}
      <CouponTicketSection
        subTotal={sub}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
      />

      <div className="flex flex-col w-full font-poppins-regular gap-2.5 pt-4 border-t border-zinc-800/80">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-sm">Sub Total</span>
          <ItemPrice className="text-zinc-200">{sub}</ItemPrice>
        </div>
        {promoDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">Diskon Promo</span>
            <ItemPrice negative className="text-emerald-400">
              {promoDis}
            </ItemPrice>
          </div>
        )}
        {appliedCoupon && couponDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-200 text-sm font-poppins-medium">
              Kupon ({appliedCoupon.code})
            </span>
            <ItemPrice negative className="text-emerald-400">
              {couponDis}
            </ItemPrice>
          </div>
        )}
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-sm">Biaya Admin (QRIS)</span>
          <span className="text-xs font-poppins-medium text-emerald-400">
            Gratis (Rp 0)
          </span>
        </div>
        <div className="flex justify-between items-center pt-3.5 mt-1 border-t border-zinc-800/80 font-poppins-semi">
          <span className="text-zinc-100 text-base">Total Pembayaran</span>
          <ItemPrice className="text-white text-lg">{total}</ItemPrice>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300 font-poppins-medium text-left">
          {errorMsg}
        </div>
      )}

      <div className="space-y-2">
        <button
          type="button"
          onClick={handleOpenCheckout}
          className="w-full h-11 px-4 rounded-lg bg-white hover:bg-zinc-100 active:scale-[0.99] text-zinc-950 font-poppins-semi text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
        >
          <MessageCircle className="w-4 h-4" weight="fill" />
          <span>Buat Pesanan &amp; Lanjut ke WhatsApp</span>
        </button>
        <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
          Kode Invoice resmi (<span className="text-zinc-300 tabular-nums">JOK-XXXXXX</span>) otomatis tersimpan di perangkat ini
          {authUser ? " & akun Google Anda" : ""} untuk dilacak kapan saja di Cek Order.
        </p>
      </div>

      {/* Modal Konfirmasi & Keamanan Sebelum ke WhatsApp */}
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
              <div>
                <h4 className="text-lg font-poppins-semi text-white">
                  Konfirmasi Pesanan
                </h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Kode Invoice resmi akan dibuat otomatis sebelum membuka WhatsApp Admin.
                </p>
              </div>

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
                  <span>Total Bayar (QRIS · Rp 0)</span>
                  <span className="tabular-nums">{formatIDR(total)}</span>
                </div>
              </div>

              {/* Pesan Keamanan Akun Game */}
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3.5 flex items-start gap-2.5">
                <ShieldCheck
                  className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"
                  weight="fill"
                />
                <div className="space-y-1">
                  <p className="text-xs font-poppins-semi text-emerald-300">
                    Demi Keamanan Akun Game Anda
                  </p>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    Website ini tidak pernah meminta UID, Email, Password, maupun kode OTP. Silakan berikan informasi akun game &amp; jadwal main{" "}
                    <strong className="text-white font-poppins-semi">
                      hanya melalui chat WhatsApp resmi Admin
                    </strong>{" "}
                    setelah ini.
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={() => setShowModal(false)}
                  className="flex-1 ui-btn-secondary h-10 text-sm"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={handleConfirmOrder}
                  className="flex-1 ui-btn-primary h-10 text-sm gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {submittingOrder ? "Memproses..." : "Mengerti & Lanjut ke WA"}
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
