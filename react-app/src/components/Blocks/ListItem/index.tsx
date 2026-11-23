"use client";

import React, { useState, useEffect } from "react";
import Item from "./Item";
import ItemCheckout from "./ItemCheckout";
import Title from "@/components/Elements/Title";
import { ShoppingBag, ArrowLeft, Trash } from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  removeFromCart,
  updateCartQty,
  clearCart,
} from "@/store/ReduxProvider";

const ListItem: React.FC = () => {
  const dispatch = useAppDispatch();
  const reduxItems = useAppSelector((s) => s.cart.items);
  const storeConfig = useAppSelector((s) => s.catalog.config);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const items = mounted ? reduxItems : [];

  const totalQty = items.reduce((acc, it) => acc + (it.qty || 0), 0);
  const subTotal = items.reduce((acc, it) => acc + it.price * (it.qty || 0), 0);
  const discount = items.length > 0 ? storeConfig.promoDiscount : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-14">
      {/* Header Halaman Keranjang */}
      <div className="mb-6 pb-4 border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Title>Keranjang Belanja</Title>
          <p className="text-xs text-zinc-400 mt-0.5">
            {items.length > 0
              ? `${items.length} jenis produk (${totalQty} item) siap diproses.`
              : "Belum ada item di keranjang kamu."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="h-9 px-3 rounded-md bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 text-zinc-400 hover:text-rose-400 text-xs font-poppins-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kosongkan</span>
            </button>
          )}
          <Link href="/home" className="ui-btn-secondary h-9 px-3.5 text-xs gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Tambah Item</span>
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#111114] border border-zinc-800/80 rounded-lg p-12 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center justify-center mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-base font-poppins-semi text-zinc-100 mb-1">
            Keranjang Belanja Kosong
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 mb-6 max-w-sm">
            Belum ada item yang dipilih. Yuk jelajahi katalog item dan top-up favoritmu!
          </p>
          <Link href="/home" className="ui-btn-primary px-6">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Kolom Kiri (7/12): Daftar Item Keranjang */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {items.map((it) => (
              <Item
                key={it.id}
                id={it.id}
                name={it.name}
                game={it.game}
                price={it.price}
                image={it.image}
                initialQuantity={it.qty}
                onDelete={(id) => dispatch(removeFromCart(id))}
                onQuantityChange={(val) =>
                  dispatch(updateCartQty({ id: it.id, qty: val }))
                }
              />
            ))}
          </div>

          {/* Kolom Kanan (5/12): Panel Akun, Tiket Kupon & Ringkasan */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <ItemCheckout
              items={items}
              subTotal={subTotal}
              discount={discount}
              waNumber={storeConfig.waNumber}
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default ListItem;
