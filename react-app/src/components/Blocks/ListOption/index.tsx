"use client";

import React from "react";
import { ExternalLink, ShoppingBag, ArrowRight } from "lucide-react";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  setSelectedGame,
} from "@/store/ReduxProvider";

interface GameOption {
  name: string;
  icon: string;
  subtitle: string;
  tag: string;
}

interface LivePurchaseItem {
  buyer: string;
  item: string;
  game: string;
  time: string;
}

const FACEBOOK_TESTIMONI_URL = "https://www.facebook.com";

const livePurchases: LivePurchaseItem[] = [
  {
    buyer: "Sultan A.",
    item: "6480 + 1600 Oneiric Shard",
    game: "HSR",
    time: "Baru saja",
  },
  {
    buyer: "Endmin_01",
    item: "Talos-II Pioneer Pass",
    game: "Endfield",
    time: "1m lalu",
  },
  {
    buyer: "Lumine_ID",
    item: "Blessing of the Welkin Moon",
    game: "Genshin",
    time: "2m lalu",
  },
  {
    buyer: "Perlica_T2",
    item: "3280 Originium Prime",
    game: "Endfield",
    time: "4m lalu",
  },
  {
    buyer: "Kafka_H",
    item: "Express Supply Pass",
    game: "HSR",
    time: "5m lalu",
  },
  {
    buyer: "Wriothesley",
    item: "1980 Genesis Crystal",
    game: "Genshin",
    time: "8m lalu",
  },
];

const ListOption: React.FC = () => {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.filter.selectedGame);

  const pic1 = "54795ec619ebda94c86d00184861c96f.webp";
  const pic2 = "e52da5a31de788599378924f0e639557.webp";
  const pic3 = "the_herta_demo_transparent_by_taemuepuan_diylwj6.png";

  const games: GameOption[] = [
    {
      name: "Genshin Impact",
      icon: `/images/${pic1}`,
      subtitle: "Teyvat World",
      tag: "RPG",
    },
    {
      name: "Honkai Star Rail",
      icon: `/images/${pic2}`,
      subtitle: "Astral Express",
      tag: "Turn-Based",
    },
    {
      name: "Arknights: Endfield",
      icon: `/images/${pic3}`,
      subtitle: "Talos-II Frontier",
      tag: "3D Action",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-2.5 h-full">
      {/* Daftar Pilihan Game */}
      <div className="bg-[#121215] border border-zinc-800 rounded-md p-3 flex flex-col gap-2 flex-none">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-xs font-poppins-semi text-zinc-200">
            Pilih Game
          </span>
          {selected !== "Semua" && (
            <button
              type="button"
              onClick={() => dispatch(setSelectedGame(selected))}
              className="text-[10px] text-blue-400 hover:text-blue-300 font-poppins-medium"
            >
              Tampilkan Semua
            </button>
          )}
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 font-poppins-regular">
          {games.map((game, index) => {
            const isSelected = selected === game.name;
            return (
              <li key={index} className="w-full">
                <button
                  type="button"
                  className={`w-full px-2.5 py-2 rounded-md border flex items-center gap-2.5 transition-colors duration-150 text-left ${
                    isSelected
                      ? "bg-blue-600/15 border-blue-500 text-white"
                      : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                  }`}
                  onClick={() => dispatch(setSelectedGame(game.name))}
                >
                  <img
                    className={`h-8 w-8 rounded-sm object-cover flex-shrink-0 border ${
                      isSelected
                        ? "border-blue-500"
                        : "border-zinc-800 opacity-85"
                    }`}
                    src={game.icon}
                    alt={game.name}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="text-xs font-poppins-semi truncate">
                        {game.name}
                      </h3>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-sm border font-poppins-medium flex-shrink-0 ${
                          isSelected
                            ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
                            : "bg-zinc-900 text-zinc-400 border-zinc-800"
                        }`}
                      >
                        {game.tag}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 truncate">
                      {isSelected ? "Filter aktif" : game.subtitle}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Tombol Testimoni Facebook (ukuran ringkas, tidak melar) */}
      <a
        href={FACEBOOK_TESTIMONI_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex-none bg-[#121215] border border-zinc-800 hover:border-blue-500 hover:bg-zinc-900 rounded-md px-3 py-2 flex items-center justify-between gap-2.5 transition-colors group"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-md bg-blue-600/15 border border-blue-500/30 text-blue-400 flex-shrink-0">
            <svg
              className="w-4 h-4 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
            </svg>
          </div>
          <div className="min-w-0 text-left">
            <p className="text-xs font-poppins-semi text-zinc-100 truncate">
              Testimoni Facebook
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              Lihat ulasan di Facebook
            </p>
          </div>
        </div>
        <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-400 flex-shrink-0" />
      </a>

      {/* Livestream Notif Pembelian (Scrollable & Klik ke /riwayat) */}
      <Link
        href="/riwayat"
        className="w-full flex-1 min-h-[140px] lg:min-h-0 bg-[#121215] border border-zinc-800 hover:border-blue-500 rounded-md p-2.5 flex flex-col gap-2 transition-colors group overflow-hidden"
      >
        <div className="flex items-center justify-between flex-none px-0.5">
          <span className="text-[10px] font-poppins-semi text-emerald-400 uppercase tracking-wider">
            Live Pembelian
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400 group-hover:text-blue-400 font-poppins-medium">
            <span>Riwayat</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>

        <div className="flex-1 min-h-0 max-h-40 lg:max-h-none overflow-y-auto space-y-1.5 pr-1 no-scrollbar">
          {livePurchases.map((live, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-zinc-950 border border-zinc-800/80 rounded-sm px-2 py-1.5"
            >
              <ShoppingBag className="w-3 h-3 text-blue-400 flex-shrink-0" />
              <p className="text-[10px] text-zinc-300 truncate flex-1 text-left">
                <span className="font-poppins-semi text-white">
                  {live.buyer}
                </span>{" "}
                beli{" "}
                <span className="text-blue-400">{live.item}</span>
              </p>
              <span className="text-[9px] text-zinc-500 flex-shrink-0">
                {live.time}
              </span>
            </div>
          ))}
        </div>
      </Link>
    </div>
  );
};

export default ListOption;
