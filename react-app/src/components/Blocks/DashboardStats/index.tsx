import React from "react";
import type { Icon } from "@phosphor-icons/react";
import {
  Users,
  ShoppingBag,
  Wallet,
  TrendUp as TrendingUp,
} from "@phosphor-icons/react/dist/ssr";

interface DashboardStatsProps {
  totalUsers?: number;
  totalOrders?: number;
  totalRevenue?: string;
  growth?: string;
}

interface StatCard {
  label: string;
  value: string | number;
  sub: string;
  icon: Icon;
  iconColor: string;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({
  totalUsers = 1240,
  totalOrders = 318,
  totalRevenue = "Rp 18.450.000",
  growth = "+24.5%",
}) => {
  const stats: StatCard[] = [
    {
      label: "Total Pengguna",
      value: totalUsers.toLocaleString("id-ID"),
      sub: "+48 minggu ini",
      icon: Users,
      iconColor: "text-blue-400",
    },
    {
      label: "Total Transaksi",
      value: totalOrders,
      sub: "98% sukses instan",
      icon: ShoppingBag,
      iconColor: "text-sky-400",
    },
    {
      label: "Total Pendapatan",
      value: totalRevenue,
      sub: "Bulan berjalan",
      icon: Wallet,
      iconColor: "text-emerald-400",
    },
    {
      label: "Pertumbuhan",
      value: growth,
      sub: "Dibanding bulan lalu",
      icon: TrendingUp,
      iconColor: "text-indigo-400",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            key={i}
            className="bg-[#121215] border border-zinc-800 hover:border-zinc-700 p-4 sm:p-5 rounded-md transition-colors flex items-start justify-between"
          >
            <div>
              <h3 className="text-zinc-400 text-xs font-poppins-regular">
                {item.label}
              </h3>
              <p className="text-xl sm:text-2xl font-poppins-semi mt-1 text-zinc-100">
                {item.value}
              </p>
              <span className="inline-block text-[11px] text-zinc-500 mt-1">
                {item.sub}
              </span>
            </div>
            <div
              className={`p-2 rounded-md bg-zinc-900 border border-zinc-800 ${item.iconColor}`}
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
