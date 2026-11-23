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
    <div className="w-full bg-[#111114] border border-zinc-800/90 p-5 flex flex-col gap-5 rounded-lg">
      {/* Header Data Akun */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <h3 className="text-sm font-poppins-semi text-zinc-100 text-left">
          Data Akun & Ringkasan
        </h3>
        {authUser?.savedUid && (
          <button
            type="button"
            onClick={() => {
              setUid(authUser.savedUid || "");
              if (authUser.savedServer) setServer(authUser.savedServer);
            }}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-300 hover:text-white font-poppins-medium transition-colors"
            title="Isi dari profil tersimpan"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Isi dari Profil</span>
          </button>
        )}
      </div>

      {/* Form UID & Server sejajar 2 kolom agar panel ringkas & tidak terlalu tinggi */}
      <div className="space-y-2 text-left">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <div className="sm:col-span-3">
            <label className="block text-[11px] text-zinc-400 mb-1">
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
              className="w-full h-9 px-3 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] text-zinc-400 mb-1">
              Server
            </label>
            <select
              value={server}
              onChange={(e) => setServer(e.target.value)}
              className="w-full h-9 px-2.5 text-xs rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-zinc-500 transition-colors"
            >
              <option value="Asia">Asia</option>
              <option value="Global">Global</option>
              <option value="America">America</option>
              <option value="Europe">Europe</option>
              <option value="TW, HK, MO">TW, HK, MO</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <p className="text-[11px] text-rose-400 font-poppins-medium">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Fitur Kupon Bentuk Tiket */}
      <CouponTicketSection
        subTotal={sub}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
      />

      {/* Ringkasan Nominal */}
      <div className="flex flex-col w-full font-poppins-regular gap-2 pt-4 border-t border-zinc-800/80">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-xs">Sub Total</span>
          <ItemPrice className="text-zinc-200">{sub}</ItemPrice>
        </div>
        {promoDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-400 text-xs">Diskon Promo</span>
            <ItemPrice negative className="text-emerald-400">
              {promoDis}
            </ItemPrice>
          </div>
        )}
        {appliedCoupon && couponDis > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-zinc-300 text-xs font-poppins-medium">
              Kupon ({appliedCoupon.code})
            </span>
            <ItemPrice negative className="text-emerald-400">
              {couponDis}
            </ItemPrice>
          </div>
        )}
        <div className="flex justify-between items-center pt-3 mt-1 border-t border-zinc-800/80 font-poppins-semi">
          <span className="text-zinc-100 text-sm">Total Pembayaran</span>
          <ItemPrice className="text-white text-base">{total}</ItemPrice>
        </div>
      </div>

      <button
        type="button"
        onClick={handleOpenCheckout}
        className="ui-btn-primary h-10 w-full gap-2 text-xs sm:text-sm"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Checkout via WhatsApp</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/75 backdrop-blur-sm z-50 px-4">
          <div className="bg-[#121215] border border-zinc-800 text-zinc-100 p-6 rounded-lg shadow-xl max-w-sm w-full text-center">
            <h4 className="text-base font-poppins-semi mb-1 text-white">
              Konfirmasi Pesanan
            </h4>
            <p className="text-[11px] font-poppins-medium text-zinc-400 mb-3 tabular-nums">
              Invoice: <span className="text-zinc-100">{pendingInvoiceId}</span>
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 mb-6 leading-relaxed">
              Pesanan untuk UID{" "}
              <span className="text-zinc-100 font-poppins-semi">{uid}</span> (
              {server}) senilai{" "}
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
