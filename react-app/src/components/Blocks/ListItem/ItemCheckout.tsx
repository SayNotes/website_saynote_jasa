"use client";

import React, { useState } from "react";
import ItemPrice from "./ItemPrice";
import { MessageCircle } from "lucide-react";

interface ItemCheckoutProps {
  subTotal?: number;
  discount?: number;
  waNumber: string;
}

const ItemCheckout: React.FC<ItemCheckoutProps> = ({
  subTotal = 0,
  discount = 0,
  waNumber,
}) => {
  const [showModal, setShowModal] = useState(false);

  const sub = Number(subTotal);
  const dis = Number(discount);
  const total = sub - dis < 0 ? 0 : sub - dis;

  return (
    <div className="w-full bg-[#121215] border border-zinc-800 p-5 flex flex-col gap-4 rounded-md">
      <h3 className="text-sm sm:text-base font-poppins-semi text-zinc-100 border-b border-zinc-800 pb-3 text-left">
        Ringkasan Pesanan
      </h3>

      <div className="flex flex-col w-full font-poppins-regular gap-3">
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
        onClick={() => setShowModal(true)}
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
              Anda akan dialihkan ke WhatsApp untuk menyelesaikan pemesanan dengan admin.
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
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTimeout(() => setShowModal(false), 100)}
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
