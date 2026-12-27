"use client";

import React from "react";
import { InstantLink as Link } from "@/context/InstantNav";
import { ArrowRight, ShoppingBag } from "@phosphor-icons/react/dist/ssr";
import { useAppSelector, useHydrated } from "@/store/ReduxProvider";
import { useLang } from "@/lib/i18n";

const formatIDR = (num: number) =>
  "Rp " + new Intl.NumberFormat("id-ID").format(Number(num) || 0);

const FloatingCartBar: React.FC = () => {
  const cartItems = useAppSelector((s) => s.cart.items);
  const hydrated = useHydrated();
  const { isEn } = useLang();

  if (!hydrated || cartItems.length === 0) return null;

  const totalCount = cartItems.reduce((sum, item) => sum + (item.qty || 1), 0);
  const subTotal = cartItems.reduce(
    (sum, item) => sum + item.price * (item.qty || 1),
    0
  );

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md z-40 bg-card border border-zinc-700/90 rounded-xl px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.7)] flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-9 h-9 rounded-lg bg-brand/10 border border-brand/30 text-brand flex items-center justify-center flex-shrink-0">
          <ShoppingBag className="w-4 h-4" />
        </span>
        <div className="min-w-0 text-left">
          <p className="text-xs text-zinc-400 truncate tabular-nums">
            {cartItems.length} {isEn ? "services" : "layanan"} ({totalCount} item)
          </p>
          <p className="text-sm font-poppins-semi text-fg tabular-nums truncate">
            {formatIDR(subTotal)}
          </p>
        </div>
      </div>

      <Link
        href="/cart"
        className="ui-btn-primary h-9 px-3.5 text-xs gap-1.5 flex-shrink-0"
      >
        <span>Checkout</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
};

export default FloatingCartBar;
