"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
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
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import {
  CartItemState,
  StoreOrder,
  useAppDispatch,
  useAppSelector,
  useHydrated,
  clearCart,
  createOrder,
  incrementCouponUsage,
  pushToast,
  defaultManagedProducts,
} from "@/store/ReduxProvider";

import {
  placeValidatedOrderDb,
  readLocalUidPrefs,
  saveLocalUidPrefs,
} from "@/lib/supabase/api";
import { saveRecentLocalInvoice } from "@/lib/localInvoices";
import { buildOrderWaUrl, NotaItem } from "@/lib/orderNota";

const SLOT_FULL_MESSAGE =
  "Maaf slot penuh, silakan kembali lagi, good luck kak!";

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

/** Samakan ke format internasional tanpa "+": 0812…, 812…, dan +62 0812… menjadi 62812… */
const normalizeWhatsappNumber = (raw: string): string => {
  const isInternational = /^\s*(\+|00)/.test(raw);
  const digits = raw.replace(/\D/g, "").replace(/^00/, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("620")) return `62${digits.slice(3)}`;
  if (!isInternational && digits.startsWith("8")) return `62${digits}`;
  return digits;
};

/** Pesan kesalahan untuk nomor WA; kosong = nomor bisa dipakai */
const getWhatsappError = (raw: string): string => {
  if (!raw.trim()) return "Isi nomor WhatsApp dulu ya kak.";
  const number = normalizeWhatsappNumber(raw);
  const isValid = number.startsWith("62")
    ? /^628\d{7,11}$/.test(number)
    : /^[1-9]\d{8,14}$/.test(number);
  return isValid
    ? ""
    : "Nomornya belum benar. Contoh: 081234567890. Nomor luar negeri diawali +kode negara.";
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
  const reduxProducts = useAppSelector((s) => s.catalog.products);
  const hydrated = useHydrated();
  const catalogProducts = hydrated ? reduxProducts : defaultManagedProducts;

  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [whatsappError, setWhatsappError] = useState("");
  const whatsappInputRef = useRef<HTMLInputElement>(null);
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
  const totalDiscount = Math.min(sub, Math.max(0, promoDis + couponDis));
  const afterDiscount = Math.max(0, sub - totalDiscount);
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

  const slotCheck = useMemo(() => {
    const qtyByProduct = new Map<number, number>();
    items.forEach((it) => {
      if (it.bannerId) return;
      const pid = it.productId ?? it.id;
      qtyByProduct.set(pid, (qtyByProduct.get(pid) || 0) + (it.qty || 1));
    });

    const fullNames: string[] = [];
    const exceeded: Array<{ name: string; stock: number }> = [];

    qtyByProduct.forEach((requestedQty, pid) => {
      const prod = catalogProducts.find((p) => p.id === pid);
      if (!prod || !prod.hasSlot) return;
      if (prod.stock <= 0) {
        fullNames.push(prod.name);
      } else if (requestedQty > prod.stock) {
        exceeded.push({ name: prod.name, stock: prod.stock });
      }
    });

    return { fullNames, exceeded };
  }, [items, catalogProducts]);

  const handleOpenCheckout = () => {
    if (items.length === 0) return;
    if (slotCheck.fullNames.length > 0) {
      setErrorMsg("");
      dispatch(pushToast({ message: SLOT_FULL_MESSAGE, type: "info" }));
      return;
    }
    if (slotCheck.exceeded.length > 0) {
      const first = slotCheck.exceeded[0];
      const msg = `Sisa slot untuk ${first.name} hanya ${first.stock} slot. Kurangi jumlah di keranjang dulu ya kak.`;
      setErrorMsg(msg);
      dispatch(pushToast({ message: msg, type: "info" }));
      return;
    }
    const waError = getWhatsappError(customerWhatsapp);
    if (waError) {
      setErrorMsg("");
      setWhatsappError(waError);
      whatsappInputRef.current?.focus({ preventScroll: true });
      whatsappInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    setErrorMsg("");
    setShowModal(true);
  };

  const buildWhatsAppUrl = (
    invoiceId: string,
    customerLabel: string,
    finalSub = sub,
    finalDiscount = totalDiscount,
    finalTotal = total,
    finalItems?: NotaItem[]
  ) =>
    buildOrderWaUrl(waNumber, {
      invoiceId,
      customer: customerLabel,
      paymentMethod: "QRIS",
      items:
        finalItems && finalItems.length > 0
          ? finalItems
          : items.map((it) => ({
              name: it.name,
              game: it.game,
              qty: it.qty,
              price: it.price,
            })),
      subTotal: finalSub,
      discount: finalDiscount,
      couponCode: appliedCoupon?.code,
      total: finalTotal,
      notes: requestNotes,
    });

  const handleConfirmOrder = async () => {
    if (submittingOrder) return;
    setSubmittingOrder(true);
    setErrorMsg("");

    const waWindow =
      typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;

    try {
      const buyerWa = normalizeWhatsappNumber(customerWhatsapp);

      const customerLabel =
        authUser?.username || `Guest_${buyerWa.slice(-4)}`;

      const created = await placeValidatedOrderDb({
        customerName: customerLabel,
        userEmail: authUser?.email,
        customerWhatsapp: buyerWa,
        gameUid: "Koordinasi WA",
        gameServer: "Via WA",
        loginMethod: "Koordinasi WA",
        safePlayHours: "Sesuai Chat WA",
        notes: requestNotes.trim() || undefined,
        paymentMethod: "QRIS",
        couponCode: appliedCoupon?.code,
        items: items.map((it) => ({
          id: it.id,
          productId: it.bannerId ? undefined : it.productId ?? it.id,
          bannerId: it.bannerId,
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
        Number(created.amount),
        created.items
      );

      if (waWindow && !waWindow.closed) {
        waWindow.opener = null;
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
        customerWhatsapp: buyerWa,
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
      // Pembeli yang login cukup mengisi nomor sekali (tersimpan seperti dari halaman Profil)
      if (authUser) saveLocalUidPrefs({ savedWhatsapp: `+${buyerWa}` });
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
      const rawMsg =
        err instanceof Error
          ? err.message
          : "Gagal memproses pesanan. Silakan coba lagi.";
      const isZeroSlotError = /sisa slot .*hanya 0 slot/i.test(rawMsg);
      const msg = isZeroSlotError ? SLOT_FULL_MESSAGE : rawMsg;
      setErrorMsg(msg);
      dispatch(
        pushToast({ message: msg, type: isZeroSlotError ? "info" : "error" })
      );
      setShowModal(false);
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="sticker-panel w-full p-4 sm:p-6 flex flex-col gap-4 text-left">
      <h3 className="flex items-center gap-2 text-base font-poppins-semi text-fg tracking-tight">
        <span className="inline-block w-2.5 h-2.5 rotate-45 rounded-[2px] bg-spark" aria-hidden="true" />
        Ringkasan Pesanan
      </h3>

      {/* Nomor WA pembeli (wajib) agar admin bisa mengabari progres */}
      <div>
        <label
          htmlFor="checkout-whatsapp"
          className="block text-xs text-zinc-200 font-poppins-medium mb-1.5"
        >
          Nomor WhatsApp <span className="text-zinc-400">(wajib)</span>
        </label>
        <input
          ref={whatsappInputRef}
          id="checkout-whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={24}
          value={customerWhatsapp}
          onChange={(e) => {
            setCustomerWhatsapp(e.target.value);
            if (whatsappError) setWhatsappError("");
          }}
          onBlur={() => {
            if (customerWhatsapp.trim()) {
              setWhatsappError(getWhatsappError(customerWhatsapp));
            }
          }}
          placeholder="Contoh: 081234567890"
          aria-required="true"
          aria-invalid={Boolean(whatsappError)}
          aria-describedby="checkout-whatsapp-info"
          className={`w-full h-11 px-3.5 text-base sm:text-sm rounded-xl bg-zinc-950 border-2 text-zinc-100 placeholder:text-zinc-500 tabular-nums focus:outline-none transition-colors ${
            whatsappError
              ? "border-rose-500/70 focus:border-rose-400"
              : "border-line focus:border-brand"
          }`}
        />
        <p
          id="checkout-whatsapp-info"
          role={whatsappError ? "alert" : undefined}
          className={`mt-1.5 text-[11px] leading-snug ${
            whatsappError ? "text-rose-300" : "text-zinc-400"
          }`}
        >
          {whatsappError || "Untuk kabar progres. Tidak ditampilkan ke publik."}
        </p>
      </div>

      {/* Catatan Lipat (Progressive Disclosure) */}
      <div>
        {!showNoteInput && !requestNotes ? (
          <button
            type="button"
            onClick={() => setShowNoteInput(true)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 font-poppins-medium transition-colors pt-0.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah catatan</span>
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
                  className="text-[11px] text-zinc-400 hover:text-zinc-300"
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
      <div className="rounded-xl bg-zinc-950 border-2 border-line p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
              <QrCode className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs font-poppins-semi text-zinc-100 truncate">Bayar via QRIS</p>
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
      <div className="flex flex-col w-full font-poppins-regular gap-2 pt-3.5 border-t-2 border-dashed border-line">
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
        <div className="flex justify-between items-center mt-2 -mx-1 px-4 py-3 rounded-xl bg-ink border-2 border-brand/30 font-poppins-semi">
          <span className="text-[#c8f3fc] text-xs uppercase tracking-[0.18em]">Total Bayar</span>
          <ItemPrice className="text-[#7ddcf3] text-xl">{total}</ItemPrice>
        </div>
      </div>

      {slotCheck.fullNames.length > 0 && (
        <div className="rounded-xl bg-amber-500/10 border-2 border-amber-500/35 px-3.5 py-3 flex items-start gap-2.5 text-xs text-amber-300">
          <WarningCircle
            className="w-4 h-4 flex-shrink-0 mt-0.5"
            weight="fill"
          />
          <div className="space-y-0.5 leading-snug">
            <p className="font-poppins-semi">{SLOT_FULL_MESSAGE}</p>
            <p className="text-[11px] text-zinc-400">
              Slot habis: {slotCheck.fullNames.join(", ")}. Hapus item ini dulu jika ingin checkout layanan lainnya.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs font-poppins-medium flex items-start gap-2 ${
            errorMsg === SLOT_FULL_MESSAGE
              ? "bg-amber-500/10 border-2 border-amber-500/35 text-amber-300"
              : "bg-rose-500/10 border border-rose-500/30 text-rose-300"
          }`}
        >
          {errorMsg === SLOT_FULL_MESSAGE && (
            <WarningCircle className="w-4 h-4 flex-shrink-0 mt-0.5" weight="fill" />
          )}
          <span>{errorMsg}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleOpenCheckout}
        className="ui-btn-primary w-full h-12 text-[15px] gap-2"
      >
        <MessageCircle className="w-4 h-4" weight="fill" />
        <span>Pesan via WhatsApp</span>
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
              className="sticker-panel text-zinc-100 p-5 sm:p-6 max-w-md w-full text-left space-y-4 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-base sm:text-lg font-poppins-semi text-fg">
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
                      <span className="font-price text-zinc-100 flex-shrink-0">
                        {formatIDR(it.price * it.qty)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800 text-sm font-poppins-semi text-fg">
                  <span>Total Bayar</span>
                  <span className="font-price text-brand">{formatIDR(total)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-zinc-400">Kabar progres dikirim ke</span>
                <span className="font-poppins-semi text-zinc-100 tabular-nums">
                  +{normalizeWhatsappNumber(customerWhatsapp)}
                </span>
              </div>

              {/* Pengingat Keamanan Singkat */}
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-zinc-200 leading-relaxed">
                <ShieldCheck
                  className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5"
                  weight="fill"
                />
                <span>Detail akun dikirim <strong className="text-fg font-poppins-semi">hanya via WhatsApp Admin</strong>.</span>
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
