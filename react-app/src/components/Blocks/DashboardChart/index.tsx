"use client";

import React, { useState } from "react";
import { StoreOrder } from "@/store/ReduxProvider";

interface DashboardChartProps {
  orders?: StoreOrder[];
  className?: string;
}

const formatShortIDR = (num: number) => {
  if (num >= 1000000) return `Rp ${(num / 1000000).toFixed(1)}Jt`;
  if (num >= 1000) return `Rp ${Math.round(num / 1000)}Rb`;
  return `Rp ${num}`;
};

const DashboardChart: React.FC<DashboardChartProps> = ({
  orders = [],
  className = "",
}) => {
  const [mode, setMode] = useState<"game" | "status">("game");

  const completedCount = orders.filter((o) => o.status === "Completed").length;

  const gameBars = [
    {
      label: "Wuthering Waves",
      short: "WuWa",
      color: "bg-zinc-200/85 group-hover:bg-white",
      orders: orders.filter(
        (o) => o.game === "Wuthering Waves" && o.status === "Completed"
      ),
    },
    {
      label: "Genshin Impact",
      short: "Genshin",
      color: "bg-zinc-300/80 group-hover:bg-white",
      orders: orders.filter(
        (o) => o.game === "Genshin Impact" && o.status === "Completed"
      ),
    },
    {
      label: "Honkai Star Rail",
      short: "HSR",
      color: "bg-zinc-400/80 group-hover:bg-zinc-100",
      orders: orders.filter(
        (o) => o.game === "Honkai Star Rail" && o.status === "Completed"
      ),
    },
    {
      label: "Arknights: Endfield",
      short: "Endfield",
      color: "bg-zinc-500/80 group-hover:bg-zinc-200",
      orders: orders.filter(
        (o) => o.game === "Arknights: Endfield" && o.status === "Completed"
      ),
    },
  ].map((g) => {
    const revenue = g.orders.reduce((sum, o) => sum + o.amount, 0);
    return {
      label: g.short,
      valueText: formatShortIDR(revenue),
      subText: `${g.orders.length} order`,
      numeric: revenue,
      color: g.color,
    };
  });

  const statusBars = [
    {
      label: "Menunggu",
      count: orders.filter((o) => o.status === "WaitingPayment").length,
      color: "bg-zinc-500/85 group-hover:bg-zinc-400",
    },
    {
      label: "Antrian",
      count: orders.filter((o) => o.status === "Queued").length,
      color: "bg-amber-400/85 group-hover:bg-amber-400",
    },
    {
      label: "Dikerjakan",
      count: orders.filter((o) => o.status === "InProgress").length,
      color: "bg-sky-400/85 group-hover:bg-sky-400",
    },
    {
      label: "Selesai",
      count: orders.filter((o) => o.status === "Completed").length,
      color: "bg-emerald-400/85 group-hover:bg-emerald-400",
    },
    {
      label: "Batal",
      count: orders.filter((o) => o.status === "Cancelled").length,
      color: "bg-rose-400/85 group-hover:bg-rose-400",
    },
  ].map((s) => ({
    label: s.label,
    valueText: `${s.count} order`,
    subText: "",
    numeric: s.count,
    color: s.color,
  }));

  const activeBars = mode === "game" ? gameBars : statusBars;
  const maxVal = Math.max(1, ...activeBars.map((b) => b.numeric));

  return (
    <section
      className={`bg-[#0f1418] p-5 sm:p-6 rounded-xl border border-zinc-800/80 flex flex-col justify-between ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base font-poppins-semi text-zinc-100 tracking-tight">
            {mode === "game"
              ? "Distribusi Omzet per Game"
              : "Distribusi Status Antrian"}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
            {mode === "game"
              ? `Dihitung dari ${completedCount} pesanan selesai`
              : `Dihitung dari ${orders.length} data pesanan di sistem`}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-950 border border-zinc-800 w-fit">
          <button
            type="button"
            onClick={() => setMode("game")}
            className={`text-xs px-3 h-7 rounded-md font-poppins-medium transition-colors ${
              mode === "game"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Per Game
          </button>
          <button
            type="button"
            onClick={() => setMode("status")}
            className={`text-xs px-3 h-7 rounded-md font-poppins-medium transition-colors ${
              mode === "status"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Per Status
          </button>
        </div>
      </div>

      <div className="flex items-end justify-between gap-3 sm:gap-5 h-48 pt-6 px-2 border-b border-zinc-800">
        {activeBars.map((bar, idx) => {
          const pct =
            bar.numeric === 0
              ? 6
              : Math.max(14, Math.round((bar.numeric / maxVal) * 100));
          return (
            <div
              key={idx}
              className="flex flex-col items-center flex-1 gap-1.5 h-full justify-end group"
            >
              <span className="text-[11px] text-zinc-300 font-poppins-medium tabular-nums whitespace-nowrap">
                {bar.valueText}
              </span>
              <div
                className={`w-full max-w-[44px] rounded-t-md transition-all duration-300 ${bar.color}`}
                style={{ height: `${pct}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-between gap-3 sm:gap-5 pt-3 px-2">
        {activeBars.map((bar, idx) => (
          <div key={idx} className="flex-1 text-center">
            <span className="block text-xs text-zinc-300 font-poppins-medium">
              {bar.label}
            </span>
            {bar.subText && (
              <span className="block text-[11px] text-zinc-500 tabular-nums">
                {bar.subText}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default DashboardChart;
