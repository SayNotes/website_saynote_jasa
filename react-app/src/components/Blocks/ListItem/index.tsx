"use client";

import React, { useState } from "react";
import Item from "./Item";
import ItemCheckout from "./ItemCheckout";
import Title from "@/components/Elements/Title";
import { ShoppingBag } from "lucide-react";
import { InstantLink as Link } from "@/context/InstantNav";


interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
  image: string;
}

const ListItem: React.FC = () => {
  const [items, setItems] = useState<CartItem[]>([
    {
      id: 1,
      name: "Express Supply Pass (30 Hari)",
      price: 75000,
      qty: 1,
      image: "/images/e52da5a31de788599378924f0e639557.webp",
    },
    {
      id: 2,
      name: "Talos-II Pioneer Pass (Arknights: Endfield)",
      price: 79000,
      qty: 1,
      image: "/images/the_herta_demo_transparent_by_taemuepuan_diylwj6.png",
    },
    {
      id: 3,
      name: "1980 + 260 Oneiric Shard",
      price: 450000,
      qty: 1,
      image: "/images/image.png",
    },
  ]);

  const handleDelete = (id: number) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleQtyChange = (id: number, newQty: number) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, qty: newQty } : it))
    );
  };

  const subTotal = items.reduce((acc, it) => acc + it.price * (it.qty || 0), 0);
  const discount = items.length > 0 ? 15000 : 0;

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
                name={it.name}
                price={it.price}
                image={it.image}
                initialQuantity={it.qty}
                onDelete={handleDelete}
                onQuantityChange={(val) => handleQtyChange(it.id, val)}
              />
            ))}
          </div>

          <div className="lg:col-span-1 lg:sticky lg:top-24">
            <ItemCheckout
              subTotal={subTotal}
              discount={discount}
              waNumber="628986025862"
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default ListItem;
