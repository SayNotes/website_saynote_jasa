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
      sub: `${inProgressOrders} sedang dikerjakan`,
      icon: PlayCircle,
    },
    {
      label: "Order Selesai",
      value: completedOrders,
      sub: `Dari ${totalOrders} total pesanan`,
      icon: CheckCircle,
    },
    {
      label: "Omzet Kotor",
      value: grossRevenue,
      sub: `Komisi penjoki ${workerCommissionTotal}`,
      icon: Wallet,
    },
    {
      label: "Profit Bersih Toko",
      value: netProfit,
      sub: `Margin bersih ~${marginPercent}%`,
      icon: Coins,
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            key={i}
            className="bg-[#0f1418] border border-zinc-800/80 p-3.5 sm:p-4 rounded-xl flex flex-col justify-between gap-2.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-400 text-xs font-poppins-medium truncate">
                {item.label}
              </span>
              <Icon className="w-4 h-4 text-zinc-500 flex-shrink-0" />
            </div>
            <div>
              <p className="text-lg sm:text-xl font-poppins-semi text-white tabular-nums tracking-tight truncate">
                {item.value}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5 truncate">
                {item.sub}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default DashboardStats;
