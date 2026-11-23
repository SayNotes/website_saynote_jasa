"use client";

import React, { useState, useEffect } from "react";
import ItemPrice from "./ItemPrice";
import CouponTicketSection, {
  CouponData,
  calculateCouponDiscount,
} from "./CouponTicket";
import { WhatsappLogo as MessageCircle, UserCheck } from "@phosphor-icons/react/dist/ssr";
import {
  CartItemState,
  useAppDispatch,
  useAppSelector,
  clearCart,
  createOrder,
  incrementCouponUsage,
} from "@/store/ReduxProvider";

interface ItemCheckoutProps {
  items?: CartItemState[];
  subTotal?: number;
  discount?: number;
  waNumber: string;
}

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const ItemCheckout: React.FC<ItemCheckoutProps> = ({
  items = [],
  subTotal = 0,
  discount = 0,
  waNumber,
}) => {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const existingOrders = useAppSelector((s) => s.catalog.orders);

  const [showModal, setShowModal] = useState(false);
  const [uid, setUid] = useState("");
  const [server, setServer] = useState("Asia");
  const [errorMsg, setErrorMsg] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponData | null>(null);
  const [pendingInvoiceId, setPendingInvoiceId] = useState("");

  // Isi otomatis UID & Server dari profil user jika tersimpan
  useEffect(() => {
    if (authUser?.savedUid && !uid) {
      setUid(authUser.savedUid);
    }
    if (authUser?.savedServer) {
      setServer(authUser.savedServer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser?.savedUid, authUser?.savedServer]);

  const sub = Number(subTotal);
  const promoDis = Number(discount);
  const couponDis = calculateCouponDiscount(appliedCoupon, sub);
  const totalDiscount = promoDis + couponDis;
  const total = sub - totalDiscount < 0 ? 0 : sub - totalDiscount;

  // Lepas kupon otomatis jika subtotal turun di bawah syarat minimal kupon
  useEffect(() => {
    if (appliedCoupon && sub < appliedCoupon.minSubtotal) {
      setAppliedCoupon(null);
    }
  }, [sub, appliedCoupon]);

  const generateInvoiceId = () => {
    const nextNum = 1092 + existingOrders.length;
    return `TRX-${nextNum}`;
  };

  const handleOpenCheckout = () => {
    if (!uid.trim()) {
      setErrorMsg("Masukkan User ID (UID) akun game Anda terlebih dahulu.");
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
      `Halo Admin SAYNOTE, saya ingin order Top-Up:`,
      ``,
      `*Invoice:* ${invoiceId}`,
      `*UID:* ${uid.trim()}`,
      `*Server:* ${server}`,
      ``,
      `*Daftar Pesanan:*`,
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

    messageLines.push(`*Total Bayar: ${formatIDR(total)}*`);

    return `https://wa.me/${waNumber}?text=${encodeURIComponent(
      messageLines.join("\n")
    )}`;
  };

  const handleConfirmOrder = () => {
    const invoiceId = pendingInvoiceId || generateInvoiceId();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const mainItem = items[0];
    const itemSummary =
      items.length > 1
        ? `${mainItem.name} (+${items.length - 1} item)`
        : mainItem?.name || "Top-Up Game";

    dispatch(
      createOrder({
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
        amount: total,
        status: "Pending",
        date: `Hari ini, ${hh}:${mm}`,
        userEmail: authUser?.email,
      })
    );

    if (appliedCoupon && couponDis > 0) {
      dispatch(incrementCouponUsage(appliedCoupon.code));
    }

    setTimeout(() => {
      setShowModal(false);
      setAppliedCoupon(null);
      dispatch(clearCart());
    }, 200);
  };

  return (
    <div className="w-full bg-[#121215] border border-zinc-800 p-5 flex flex-col gap-4 rounded-md">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h3 className="text-sm sm:text-base font-poppins-semi text-zinc-100 text-left">
          Data Akun & Ringkasan
        </h3>
        {authUser?.savedUid && (
          <button
            type="button"
            onClick={() => {
              setUid(authUser.savedUid || "");
              if (authUser.savedServer) setServer(authUser.savedServer);
            }}
            className="inline-flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 font-poppins-medium"
            title="Isi dari profil tersimpan"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Isi dari Profil</span>
          </button>
        )}
      </div>

      {/* Form UID & Server */}
      <div className="space-y-3 text-left">
        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            User ID (UID) Game
          </label>
          <input
            type="text"
            value={uid}
            onChange={(e) => {
              setUid(e.target.value);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="Contoh: 801234912"
            className="w-full px-3 py-2 text-xs sm:text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Server Region
          </label>
          <select
            value={server}
            onChange={(e) => setServer(e.target.value)}
            className="w-full px-3 py-2 text-xs sm:text-sm rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-blue-500"
          >
            <option value="Asia">Asia</option>
            <option value="Global">Global (Arknights: Endfield)</option>
            <option value="America">America</option>
            <option value="Europe">Europe</option>
            <option value="TW, HK, MO">TW, HK, MO</option>
          </select>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-400 font-poppins-medium">{errorMsg}</p>
        )}
      </div>

      {/* Fitur Kupon Bentuk Tiket */}
      <CouponTicketSection
        subTotal={sub}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
      />

      {/* Ringkasan Nominal */}
      <div className="flex flex-col w-full font-poppins-regular gap-2.5 pt-3 border-t border-zinc-800">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-xs sm:text-sm">Sub Total</span>
          <ItemPrice>{sub}</ItemPrice>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-xs sm:text-sm">Diskon Promo</span>
          <ItemPrice>{promoDis}</ItemPrice>
        </div>
        {appliedCoupon && couponDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-blue-400 text-xs sm:text-sm font-poppins-medium">
              Kupon ({appliedCoupon.code})
            </span>
            <ItemPrice>{couponDis}</ItemPrice>
          </div>
        )}
        <div className="flex justify-between items-center pt-3 border-t border-zinc-800 font-poppins-semi">
          <span className="text-zinc-100 text-sm sm:text-base">
            Total Pembayaran
          </span>
          <ItemPrice>{total}</ItemPrice>
        </div>
      </div>

      <button
        type="button"
        onClick={handleOpenCheckout}
        className="ui-btn-primary h-10 w-full gap-2 text-sm"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Checkout via WhatsApp</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/75 backdrop-blur-sm z-50 px-4">
          <div className="bg-[#121215] border border-zinc-800 text-zinc-100 p-6 rounded-md shadow-xl max-w-sm w-full text-center">
            <h4 className="text-base font-poppins-semi mb-1 text-white">
              Konfirmasi Pesanan
            </h4>
            <p className="text-[11px] font-poppins-semi text-blue-400 mb-3">
              Invoice: {pendingInvoiceId}
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 mb-6">
              Pesanan untuk UID{" "}
              <span className="text-zinc-100 font-poppins-semi">{uid}</span> (
              {server}) akan dicatat ke Riwayat dan dikirim ke WhatsApp admin.
            </p>
            <div className="flex justify-center gap-3">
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
