"use client";

import React, { useState } from "react";
import ItemPrice from "./ItemPrice";
import { MessageCircle } from "lucide-react";
import { CartItemState, useAppDispatch, clearCart } from "@/store/ReduxProvider";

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
  const [showModal, setShowModal] = useState(false);
  const [uid, setUid] = useState("");
  const [server, setServer] = useState("Asia");
  const [errorMsg, setErrorMsg] = useState("");

  const sub = Number(subTotal);
  const dis = Number(discount);
  const total = sub - dis < 0 ? 0 : sub - dis;

  const handleOpenCheckout = () => {
    if (!uid.trim()) {
      setErrorMsg("Masukkan User ID (UID) akun game Anda terlebih dahulu.");
      return;
    }
    setErrorMsg("");
    setShowModal(true);
  };

  const buildWhatsAppUrl = () => {
    const itemLines = items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.name} (${it.game}) x${it.qty} = ${formatIDR(
            it.price * it.qty
          )}`
      )
      .join("\n");

    const message = [
      `Halo Admin SAYNOTE, saya ingin order Top-Up:`,
      ``,
      `*UID:* ${uid.trim()}`,
      `*Server:* ${server}`,
      ``,
      `*Daftar Pesanan:*`,
      itemLines,
      ``,
      `Sub Total: ${formatIDR(sub)}`,
      `Diskon: -${formatIDR(dis)}`,
      `*Total Bayar: ${formatIDR(total)}*`,
    ].join("\n");

    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="w-full bg-[#121215] border border-zinc-800 p-5 flex flex-col gap-4 rounded-md">
      <h3 className="text-sm sm:text-base font-poppins-semi text-zinc-100 border-b border-zinc-800 pb-3 text-left">
        Data Akun & Ringkasan
      </h3>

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

      {/* Ringkasan Nominal */}
      <div className="flex flex-col w-full font-poppins-regular gap-2.5 pt-3 border-t border-zinc-800">
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-xs sm:text-sm">Sub Total</span>
          <ItemPrice>{sub}</ItemPrice>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-zinc-400 text-xs sm:text-sm">Diskon Promo</span>
          <ItemPrice>{dis}</ItemPrice>
        </div>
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
            <h4 className="text-base font-poppins-semi mb-2 text-white">
              Konfirmasi Pesanan
            </h4>
            <p className="text-xs sm:text-sm text-zinc-400 mb-6">
              Pesanan untuk UID <span className="text-zinc-100 font-poppins-semi">{uid}</span> ({server}) akan dikirim ke WhatsApp admin.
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
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setTimeout(() => {
                    setShowModal(false);
                    dispatch(clearCart());
                  }, 200);
                }}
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
