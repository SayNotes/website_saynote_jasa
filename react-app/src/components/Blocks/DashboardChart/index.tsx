"use client";

import React, { useState } from "react";

interface ChartDataSet {
  label: string;
  bars: number[];
  values: string[];
}

const dataSets: Record<string, ChartDataSet> = {
  all: {
    label: "Semua Game",
    bars: [55, 72, 64, 88, 76, 96, 85],
    values: ["1.8Jt", "2.4Jt", "2.1Jt", "3.1Jt", "2.6Jt", "3.8Jt", "3.2Jt"],
  },
  hsr: {
    label: "Honkai Star Rail",
    bars: [60, 80, 70, 90, 75, 100, 88],
    values: ["850Rb", "1.1Jt", "980Rb", "1.4Jt", "1.1Jt", "1.7Jt", "1.4Jt"],
  },
  genshin: {
    label: "Genshin Impact",
    bars: [50, 65, 55, 78, 68, 85, 75],
    values: ["620Rb", "780Rb", "640Rb", "950Rb", "820Rb", "1.2Jt", "990Rb"],
  },
  endfield: {
    label: "Arknights: Endfield",
    bars: [40, 58, 62, 82, 79, 92, 90],
    values: ["330Rb", "520Rb", "480Rb", "750Rb", "680Rb", "900Rb", "810Rb"],
  },
};

interface DashboardChartProps {
  className?: string;
}

const DashboardChart: React.FC<DashboardChartProps> = ({ className = "" }) => {
  const [selectedGame, setSelectedGame] = useState<string>("all");
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const current = dataSets[selectedGame];

  return (
    <section
      className={`bg-[#121215] p-5 sm:p-6 rounded-md border border-zinc-800 flex flex-col justify-between ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base sm:text-lg font-poppins-semi text-zinc-100">
            Statistik Penjualan Mingguan
          </h2>
          <p className="text-xs text-zinc-500">
            Performa transaksi 7 hari terakhir ({current.label})
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", name: "Semua" },
            { id: "hsr", name: "HSR" },
            { id: "genshin", name: "Genshin" },
            { id: "endfield", name: "Endfield" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedGame(tab.id)}
              className={`text-xs px-2.5 py-1 rounded-sm border font-poppins-medium transition-colors ${
                selectedGame === tab.id
                  ? "bg-blue-600 border-blue-500 text-white"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 sm:gap-4 h-48 pt-6 px-2 border-b border-zinc-800">
        {current.bars.map((height, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center flex-1 gap-1.5 h-full justify-end group"
          >
            <span className="text-[10px] text-zinc-400 font-poppins-medium group-hover:text-blue-400">
              {current.values[idx]}
            </span>
            <div
              className="w-full max-w-[36px] rounded-t-sm bg-blue-600/85 group-hover:bg-blue-500 transition-all duration-300"
              style={{ height: `${height}%` }}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-between gap-2 sm:gap-4 pt-3 px-2">
        {days.map((day, idx) => (
          <span
            key={idx}
            className="flex-1 text-center text-xs text-zinc-500 font-poppins-regular"
          >
            {day}
          </span>
        ))}
      </div>
    </section>
  );
};

export default DashboardChart;
