"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import AppImage from "@/components/Elements/AppImage";
import { parseOrderItems } from "@/components/Elements/OrderItemsView";
import type { OrderStatus, StoreOrder } from "@/store/ReduxProvider";

const MAX_ORDERS = 5;
const MAX_ROWS = 4;
const MIN_ROW_HEIGHT = 44;
const INTERVAL_MS = 3000;
const MOTION: KeyframeAnimationOptions = {
  duration: 650,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
};

const GAME_ICON: Record<string, string> = {
  "Wuthering Waves": "/images/wuwa-icon.jpg",
  "Genshin Impact": "/images/54795ec619ebda94c86d00184861c96f.webp",
  "Honkai Star Rail": "/images/e52da5a31de788599378924f0e639557.webp",
  "Arknights: Endfield": "/images/endfield-icon.jpg",
};

/** Warna sama dengan label status di Live Pembelian & Cek Order */
const STATUS_PILL: Partial<Record<OrderStatus, { label: string; pill: string }>> = {
  InProgress: { label: "Dikerjakan", pill: "bg-brand text-ink" },
  Queued: { label: "Antrian", pill: "bg-spark text-ink" },
  Completed: { label: "Selesai", pill: "bg-emerald-400 text-ink" },
  WaitingPayment: { label: "Menunggu bayar", pill: "bg-zinc-800 text-zinc-300" },
};

const maskCustomer = (name: string): string => {
  const clean = (name || "Pelanggan").trim();
  if (clean.includes("*")) return clean;
  return `${clean.slice(0, clean.length <= 2 ? 1 : 3)}***`;
};

const orderTitle = (order: StoreOrder) => {
  const { groups } = parseOrderItems(order);
  return {
    name: groups[0]?.name || order.item || "Pesanan Joki",
    extra: Math.max(0, groups.length - 1),
  };
};

/** "30 Des 2026, 17.27" -> "30 Des, 17.27" agar muat di kartu sempit */
const shortDate = (date: string) => date.replace(/\s\d{4}(?=,)/, "");

/**
 * Pesanan terbaru yang berputar dari atas ke bawah: baris baru masuk dari atas,
 * baris paling bawah memudar keluar. Berhenti saat kursor di atasnya, saat tab
 * tidak terlihat, dan bila pengguna memilih pengurangan gerak.
 */
const LivePurchaseFeed: React.FC<{ orders: StoreOrder[] }> = ({ orders }) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [rows, setRows] = useState(2);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  const items = orders.filter((o) => o.status !== "Cancelled").slice(0, MAX_ORDERS);
  const count = items.length;
  const visible = Math.max(1, Math.min(rows, count));
  const canLoop = count > visible;
  const listKey = items.map((o) => `${o.id}|${o.date}|${o.item}`).join("~");

  // Jumlah baris mengikuti tinggi kartu yang tersedia
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const fit = Math.floor(entry.contentRect.height / MIN_ROW_HEIGHT);
      setRows(Math.min(MAX_ROWS, Math.max(1, fit)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pesanan baru masuk: mulai lagi dari yang paling baru
  useEffect(() => setTick(0), [listKey]);

  useEffect(() => {
    if (!canLoop || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [canLoop, paused, listKey]);

  // Gerakkan baris setiap giliran: masuk dari atas, geser turun, memudar di bawah
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el || tick === 0 || !canLoop) return;
    Array.from(el.children).forEach((row, i) => {
      const slot = (i + tick) % count;
      if (slot > visible) return;
      const from = slot === 0 ? -60 : (slot - 1) * 100;
      row.animate(
        [
          { transform: `translateY(${from}%)`, opacity: slot === 0 ? 0 : 1 },
          { transform: `translateY(${slot * 100}%)`, opacity: slot === visible ? 0 : 1 },
        ],
        MOTION
      );
    });
    // Hanya saat giliran berganti; perubahan ukuran kartu tidak perlu animasi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  return (
    <div
      ref={boxRef}
      className="relative h-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {items.map((order, i) => {
        const slot = (i + tick) % count;
        const isVisible = slot < visible;
        const title = orderTitle(order);
        const status = STATUS_PILL[order.status] || STATUS_PILL.WaitingPayment!;

        return (
          <div
            key={`${order.id}-${i}`}
            aria-hidden={!isVisible}
            className="absolute inset-x-0 top-0 px-3 flex items-center gap-2.5 border-t border-zinc-800/80"
            style={{
              height: `${100 / visible}%`,
              transform: `translateY(${slot * 100}%)`,
              opacity: isVisible ? 1 : 0,
            }}
          >
            <AppImage
              src={GAME_ICON[order.game] || GAME_ICON["Honkai Star Rail"]}
              alt=""
              width={32}
              height={32}
              sizes="32px"
              className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="flex gap-1 text-xs font-poppins-semi text-zinc-100 leading-[18px]">
                <span className="min-w-0 truncate">{title.name}</span>
                {title.extra > 0 && (
                  <span className="flex-shrink-0">+{title.extra} paket</span>
                )}
              </p>
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-[11px] text-zinc-400 leading-[18px]">
                  {maskCustomer(order.customer)} · {shortDate(order.date)}
                </p>
                <span
                  className={`flex-shrink-0 rounded-md px-1.5 text-[10px] leading-4 font-poppins-semi whitespace-nowrap ${status.pill}`}
                >
                  {status.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LivePurchaseFeed;
