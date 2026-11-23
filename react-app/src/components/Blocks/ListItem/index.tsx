"use client";

import React, { useState, useEffect } from "react";
import Item from "./Item";
import ItemCheckout from "./ItemCheckout";
import Title from "@/components/Elements/Title";
import { ShoppingBag } from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  removeFromCart,
  updateCartQty,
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

  const subTotal = items.reduce((acc, it) => acc + it.price * (it.qty || 0), 0);
  const discount = items.length > 0 ? storeConfig.promoDiscount : 0;


  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-22 sm:pt-26 pb-12">
      <div className="mb-6 flex items-center justify-between">
        <Title>Keranjang Belanja ({items.length})</Title>
        <Link href="/home" className="ui-btn-secondary h-9 px-3 text-xs">
          + Tambah Item Lain
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#121215] border border-zinc-800 rounded-md p-12 flex flex-col items-center justify-center text-center">
          <div className="p-4 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 mb-4">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h3 className="text-base sm:text-lg font-poppins-semi text-zinc-100 mb-1">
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 flex flex-col gap-3">
            {items.map((it) => (
              <Item
                key={it.id}
                id={it.id}
                name={`${it.name} (${it.game})`}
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

          <div className="lg:col-span-1 lg:sticky lg:top-24">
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
