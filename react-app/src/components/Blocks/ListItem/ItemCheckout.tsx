"use client";

import React, { useState, useEffect } from "react";
import ItemPrice from "./ItemPrice";
import CouponTicketSection, {
  CouponData,
  calculateCouponDiscount,
} from "./CouponTicket";
import {
  WhatsappLogo as MessageCircle,
  UserCheck,
  CreditCard,
} from "@phosphor-icons/react/dist/ssr";
import {
  CartItemState,
  StoreOrder,
  useAppDispatch,
  useAppSelector,
  clearCart,
  createOrder,
  incrementCouponUsage,
  decrementProductStocks,
  pushToast,
} from "@/store/ReduxProvider";

export interface CompletedOrderSummary {
  order: StoreOrder;
  waUrl: string;
}

interface PaymentOption {
  id: string;
  label: string;
  shortDesc: string;
  feeType: "percent" | "flat";
  feeValue: number;
}

const PAYMENT_METHODS: PaymentOption[] = [
  {
    id: "qris",
    label: "QRIS",
    shortDesc: "Biaya 0,7%",
    feeType: "percent",
    feeValue: 0.7,
  },
  {
    id: "dana",
    label: "DANA",
    shortDesc: "Biaya 1,5%",
    feeType: "percent",
    feeValue: 1.5,
  },
  {
    id: "ewallet",
    label: "OVO / GoPay",
    shortDesc: "Biaya 2%",
    feeType: "percent",
    feeValue: 2,
  },
  {
    id: "bca_va",
    label: "BCA VA",
    shortDesc: "+Rp 4.000",
    feeType: "flat",
    feeValue: 4000,
  },
  {
    id: "bank_va",
    label: "Mandiri / BRI",
    shortDesc: "+Rp 3.500",
    feeType: "flat",
    feeValue: 3500,
  },
];

interface ItemCheckoutProps {
  items?: CartItemState[];
  subTotal?: number;
  discount?: number;
  waNumber: string;
  onOrderSuccess?: (summary: CompletedOrderSummary) => void;
}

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
  const existingOrders = useAppSelector((s) => s.catalog.orders);

  const [showModal, setShowModal] = useState(false);
  const [uid, setUid] = useState("");
  const [server, setServer] = useState("Asia");
  const [loginMethod, setLoginMethod] = useState("HoYoverse Account");
  const [safePlayHours, setSafePlayHours] = useState("22:00 – 07:00 WIB");
  const [requestNotes, setRequestNotes] = useState("");
  const [paymentId, setPaymentId] = useState("qris");
  const [errorMsg, setErrorMsg] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [pendingInvoiceId, setPendingInvoiceId] = useState("");

  useEffect(() => {
    if (authUser?.savedUid && !uid) {
      setUid(authUser.savedUid);
    }
    if (authUser?.savedServer) {
      setServer(authUser.savedServer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser?.savedUid, authUser?.savedServer]);

  const primaryGame = items[0]?.game || "Honkai Star Rail";
  const requiresNineDigits =
    primaryGame === "Honkai Star Rail" ||
    primaryGame === "Genshin Impact" ||
    primaryGame === "Wuthering Waves";

  useEffect(() => {
    if (primaryGame === "Wuthering Waves") {
      setServer((prev) => (prev === "Asia" ? "SEA" : prev));
      setLoginMethod((prev) =>
        prev === "HoYoverse Account" ? "Kuro Games Account" : prev
      );
    } else if (primaryGame === "Arknights: Endfield") {
      setServer((prev) => (prev === "Asia" ? "Global" : prev));
      setLoginMethod((prev) =>
        prev === "HoYoverse Account" ? "Gryphline Account" : prev
      );
    }
  }, [primaryGame]);

  const selectedPayment =
    PAYMENT_METHODS.find((m) => m.id === paymentId) || PAYMENT_METHODS[0];

  const sub = Number(subTotal);
  const promoDis = Number(discount);
  const couponDis = calculateCouponDiscount(appliedCoupon, sub);
  const totalDiscount = promoDis + couponDis;
  const afterDiscount = sub - totalDiscount < 0 ? 0 : sub - totalDiscount;
  const paymentFee =
    afterDiscount > 0
      ? selectedPayment.feeType === "percent"
        ? Math.round((afterDiscount * selectedPayment.feeValue) / 100)
        : selectedPayment.feeValue
      : 0;
  const total = afterDiscount + paymentFee;

  useEffect(() => {
    if (appliedCoupon && sub < appliedCoupon.minSubtotal) {
      setAppliedCoupon(null);
    }
  }, [sub, appliedCoupon]);

  const generateInvoiceId = () => {
    const nextNum = 1092 + existingOrders.length;
    return `JOK-${nextNum}`;
  };

  const validateUid = (rawUid: string): string | null => {
    const clean = rawUid.trim();
    if (!clean) {
      return "Masukkan User ID (UID) akun game Anda terlebih dahulu.";
    }
    if (requiresNineDigits && !/^\d{9}$/.test(clean)) {
      return `UID ${primaryGame} harus terdiri dari tepat 9 digit angka (contoh: 801234912).`;
    }
    if (!requiresNineDigits && !/^[A-Za-z0-9]{6,14}$/.test(clean)) {
      return `UID ${primaryGame} harus terdiri dari 6–14 karakter huruf/angka tanpa spasi.`;
    }
    return null;
  };

  const handleOpenCheckout = () => {
    const uidError = validateUid(uid);
    if (uidError) {
      setErrorMsg(uidError);
      return;
    }
    setErrorMsg("");
    setPendingInvoiceId(generateInvoiceId());
    setShowModal(true);
  };

  const buildWhatsAppUrl = (invoiceId: string) => {
    const itemLines = items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.name} (${it.game}) x${it.qty} = ${formatIDR(
            it.price * it.qty
          )}`
      )
      .join("\n");

    const messageLines = [
      `Halo Admin SAYNOTE JOKI, saya ingin order Jasa Joki:`,
      ``,
      `*Invoice:* ${invoiceId}`,
      `*UID:* ${uid.trim()}`,
      `*Server:* ${server}`,
      `*Metode Login:* ${loginMethod}`,
      `*Jam Aman Login:* ${safePlayHours}`,
      `*Catatan / Pantangan:* ${requestNotes.trim() || "Tidak ada catatan khusus"}`,
      `*Metode Bayar:* ${selectedPayment.label}`,
      ``,
      `*Daftar Layanan Joki:*`,
      itemLines,
      ``,
      `Sub Total: ${formatIDR(sub)}`,
      `Diskon Promo: -${formatIDR(promoDis)}`,
    ];

    if (appliedCoupon && couponDis > 0) {
      messageLines.push(
        `Kupon (${appliedCoupon.code}): -${formatIDR(couponDis)}`
      );
    }

    if (paymentFee > 0) {
      messageLines.push(
        `Biaya Admin (${selectedPayment.label}): +${formatIDR(paymentFee)}`
      );
    }

    messageLines.push(`*Total Bayar: ${formatIDR(total)}*`);

    return `https://wa.me/${waNumber}?text=${encodeURIComponent(
      messageLines.join("\n")
    )}`;
  };

  const handleConfirmOrder = () => {
    const invoiceId = pendingInvoiceId || generateInvoiceId();
    const waUrl = buildWhatsAppUrl(invoiceId);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const mainItem = items[0];
    const itemSummary =
      items.length > 1
        ? `${mainItem.name} (+${items.length - 1} item)`
        : mainItem?.name || "Top-Up Game";

    const newOrder: StoreOrder = {
      id: invoiceId,
      customer: authUser?.username || `Guest_${uid.trim().slice(-3)}`,
      uid: uid.trim(),
      server,
      game: mainItem?.game || "Honkai Star Rail",
      item: itemSummary,
      itemsDetail: items.map((it) => ({
        name: it.name,
        game: it.game,
        qty: it.qty,
        price: it.price,
      })),
      subTotal: sub,
      discount: totalDiscount,
      couponCode: appliedCoupon?.code,
      paymentMethod: selectedPayment.label,
      paymentFee,
      amount: total,
      status: "WaitingPayment",
      date: `Hari ini, ${hh}:${mm}`,
      userEmail: authUser?.email,
      loginMethod,
      safePlayHours,
      requestNotes: requestNotes.trim() || undefined,
      progressNote: "Menunggu konfirmasi pembayaran & koordinasi login via WhatsApp.",
      deadline: "Menunggu jadwal",
      proofImages: [],
    };

    dispatch(createOrder(newOrder));
    dispatch(
      decrementProductStocks(
        items.map((it) => ({
          id: it.productId ?? it.id,
          qty: it.unitLabel ? 1 : it.qty,
        }))
      )
    );

    if (appliedCoupon && couponDis > 0) {
      dispatch(incrementCouponUsage(appliedCoupon.code));
    }

    dispatch(
      pushToast({
        message: `Pesanan ${invoiceId} berhasil dibuat!`,
        type: "success",
      })
    );

    setTimeout(() => {
      setShowModal(false);
      setAppliedCoupon(null);
      dispatch(clearCart());
      onOrderSuccess?.({ order: newOrder, waUrl });
    }, 180);
  };

  return (
    <div className="w-full bg-[#111114] border border-zinc-800/90 p-5 sm:p-6 flex flex-col gap-5 rounded-xl">
      {/* Header Data Akun */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3.5">
        <h3 className="text-base font-poppins-semi text-zinc-100 text-left tracking-tight">
          Data Akun Joki & Pembayaran
        </h3>
        {authUser?.savedUid && (
          <button
            type="button"
            onClick={() => {
              setUid(authUser.savedUid || "");
              if (authUser.savedServer) setServer(authUser.savedServer);
              if (errorMsg) setErrorMsg("");
            }}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white font-poppins-medium transition-colors"
            title="Isi dari profil tersimpan"
          >
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Isi dari Profil</span>
          </button>
        )}
      </div>

      {/* Form UID & Server + Validasi Format */}
      <div className="space-y-2.5 text-left">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
              User ID (UID) Game
            </label>
            <input
              type="text"
              inputMode={requiresNineDigits ? "numeric" : "text"}
              value={uid}
              onChange={(e) => {
                setUid(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder={
                requiresNineDigits ? "9 digit (mis. 801234912)" : "Contoh: 550192831"
              }
              className="w-full h-10 px-3.5 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
              Server
            </label>
            <select
              value={server}
              onChange={(e) => setServer(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              <option value="Asia">Asia</option>
              <option value="SEA">SEA (Wuthering Waves)</option>
              <option value="Global">Global (Endfield)</option>
              <option value="America">America</option>
              <option value="Europe">Europe</option>
              <option value="TW, HK, MO">TW, HK, MO</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-zinc-400">
          {requiresNineDigits
            ? `Format ${primaryGame}: tepat 9 digit angka.`
            : `Format ${primaryGame}: 6–14 karakter UID tanpa spasi.`}
        </p>

        {/* Field Khusus Operasional Jasa Joki */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div>
            <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
              Metode Login
            </label>
            <select
              value={loginMethod}
              onChange={(e) => setLoginMethod(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              <option value="HoYoverse Account">HoYoverse Account</option>
              <option value="Kuro Games Account">Kuro Games Account (WuWa)</option>
              <option value="QR Code Login">QR Code Login</option>
              <option value="Google Login">Google Login</option>
              <option value="Gryphline Account">Gryphline Account (Endfield)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
              Jam Aman Login
            </label>
            <select
              value={safePlayHours}
              onChange={(e) => setSafePlayHours(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              <option value="22:00 – 07:00 WIB">22:00 – 07:00 WIB (Malam)</option>
              <option value="09:00 – 17:00 WIB">09:00 – 17:00 WIB (Siang)</option>
              <option value="18:00 – 22:00 WIB">18:00 – 22:00 WIB (Sore)</option>
              <option value="Bebas (Konfirmasi WA dulu)">Bebas (Konfirmasi WA)</option>
            </select>
          </div>
        </div>

        <div className="pt-1">
          <label className="block text-xs text-zinc-300 font-poppins-medium mb-1.5">
            Catatan / Pantangan Joki (Opsional)
          </label>
          <textarea
            rows={2}
            value={requestNotes}
            onChange={(e) => setRequestNotes(e.target.value)}
            placeholder="Contoh: Jangan pakai Fragile Resin, jangan gacha banner, fokus farming artifact Furina..."
            className="w-full px-3.5 py-2 text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
          />
          <p className="text-[11px] text-zinc-500 mt-1">
            Password/OTP tidak diisi di sini — koordinasi akses dilakukan langsung via WhatsApp resmi admin.
          </p>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-400 font-poppins-medium">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Pilihan Metode Pembayaran */}
      <div className="space-y-3 pt-4 border-t border-zinc-800/80 text-left">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-poppins-semi text-zinc-100">
            <CreditCard className="w-4 h-4 text-zinc-400" />
            <span>Metode Pembayaran</span>
          </span>
          <span className="text-xs text-zinc-400 font-poppins-medium">
            {selectedPayment.label}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PAYMENT_METHODS.map((method) => {
            const isActive = method.id === paymentId;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setPaymentId(method.id)}
                className={`px-3 py-2.5 rounded-lg border text-left transition-colors ${
                  isActive
                    ? "bg-zinc-100 border-zinc-100 text-zinc-950"
                    : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-white"
                }`}
              >
                <p className="text-xs sm:text-[13px] font-poppins-semi truncate">
                  {method.label}
                </p>
                <p
                  className={`text-xs truncate mt-0.5 ${
                    isActive ? "text-zinc-700" : "text-zinc-400"
                  }`}
                >
                  {method.shortDesc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fitur Kupon Bentuk Tiket */}
      <CouponTicketSection
        subTotal={sub}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
      />

      {/* Ringkasan Nominal */}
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
        {paymentFee > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-sm">
              Biaya Admin ({selectedPayment.label})
            </span>
            <ItemPrice className="text-zinc-300">{paymentFee}</ItemPrice>
          </div>
        )}
        <div className="flex justify-between items-center pt-3.5 mt-1 border-t border-zinc-800/80 font-poppins-semi">
          <span className="text-zinc-100 text-base">Total Pembayaran</span>
          <ItemPrice className="text-white text-lg">{total}</ItemPrice>
        </div>
      </div>

      <button
        type="button"
        onClick={handleOpenCheckout}
        className="ui-btn-primary h-11 w-full gap-2 text-sm"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Checkout via WhatsApp</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/75 backdrop-blur-sm z-50 px-4">
          <div className="bg-[#121215] border border-zinc-800 text-zinc-100 p-6 rounded-xl shadow-xl max-w-sm w-full text-center">
            <h4 className="text-lg font-poppins-semi mb-1 text-white">
              Konfirmasi Pesanan
            </h4>
            <p className="text-xs font-poppins-medium text-zinc-400 mb-3 tabular-nums">
              Invoice: <span className="text-zinc-100">{pendingInvoiceId}</span>
            </p>
            <p className="text-sm text-zinc-300 mb-6 leading-relaxed">
              Pesanan untuk UID{" "}
              <span className="text-zinc-100 font-poppins-semi">{uid}</span> (
              {server}) via{" "}
              <span className="text-zinc-100 font-poppins-semi">
                {selectedPayment.label}
              </span>{" "}
              senilai{" "}
              <span className="text-zinc-100 font-poppins-semi">
                {formatIDR(total)}
              </span>{" "}
              akan dikirim ke WhatsApp admin.
            </p>
            <div className="flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 ui-btn-secondary"
              >
                Batal
              </button>
              <a
                href={buildWhatsAppUrl(pendingInvoiceId)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleConfirmOrder}
                className="flex-1 ui-btn-primary"
              >
                Lanjutkan
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemCheckout;
