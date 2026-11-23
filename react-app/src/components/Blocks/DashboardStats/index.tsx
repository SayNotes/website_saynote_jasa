import React from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  PlayCircle,
  CheckCircle,
  Wallet,
  Coins,
} from "@phosphor-icons/react/dist/ssr";

interface DashboardStatsProps {
  activeOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  totalOrders: number;
  grossRevenue: string;
  workerCommissionTotal: string;
  netProfit: string;
  marginPercent: number;
}

interface StatCard {
  label: string;
  value: string | number;
  sub: string;
  icon: Icon;
  iconColor: string;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({
  activeOrders,
  inProgressOrders,
  completedOrders,
  totalOrders,
  grossRevenue,
  workerCommissionTotal,
  netProfit,
  marginPercent,
}) => {
  const stats: StatCard[] = [
    {
      label: "Antrian & Dikerjakan",
      value: activeOrders,
      sub: `${inProgressOrders} sedang dikerjakan saat ini`,
      icon: PlayCircle,
      iconColor: "text-sky-400",
    },
    {
      label: "Order Joki Selesai",
      value: completedOrders,
      sub: `Dari ${totalOrders} total pesanan masuk`,
      icon: CheckCircle,
      iconColor: "text-emerald-400",
    },
    {
      label: "Omzet Kotor (Selesai)",
      value: grossRevenue,
      sub: `Fee penjoki: ${workerCommissionTotal}`,
      icon: Wallet,
      iconColor: "text-zinc-200",
    },
    {
      label: "Profit Bersih Toko",
      value: netProfit,
      sub: `Margin bersih ~${marginPercent}%`,
      icon: Coins,
      iconColor: "text-amber-400",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            key={i}
            className="bg-[#121215] border border-zinc-800/90 hover:border-zinc-700 p-4 sm:p-5 rounded-xl transition-colors flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <h3 className="text-zinc-400 text-xs font-poppins-medium">
                {item.label}
              </h3>
              <p className="text-xl sm:text-2xl font-poppins-semi mt-1 text-white tabular-nums tracking-tight truncate">
                {item.value}
              </p>
              <span className="inline-block text-xs text-zinc-500 mt-1 truncate max-w-full">
                {item.sub}
              </span>
            </div>
            <div
              className={`p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex-shrink-0 ${item.iconColor}`}
            >
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default DashboardStats;
