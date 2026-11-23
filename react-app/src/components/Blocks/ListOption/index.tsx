"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowSquareOut as ExternalLink,
  ShoppingBag,
  ArrowRight,
  GameController as Gamepad2,
  Broadcast as Radio,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  setSelectedGame,
  defaultOrders,
} from "@/store/ReduxProvider";

interface GameOption {
  name: string;
  icon: string;
  subtitle: string;
  tag: string;
}

const FACEBOOK_TESTIMONI_URL = "https://www.facebook.com";

const ListOption: React.FC = () => {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.filter.selectedGame);
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const liveOrders = mounted ? reduxOrders : defaultOrders;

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
      <div className="bg-[#121215]/95 border border-zinc-800 rounded-md p-3 flex flex-col gap-2 flex-none">
        <div className="flex items-center justify-between px-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-poppins-semi text-zinc-200">
            <Gamepad2 className="w-3.5 h-3.5 text-zinc-400" />
            <span>Pilih Game</span>
          </span>
          {selected !== "Semua" && (
            <button
              type="button"
              onClick={() => dispatch(setSelectedGame("Semua"))}
              className="text-[10px] text-zinc-400 hover:text-zinc-100 font-poppins-medium transition-colors"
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
                  onClick={() => dispatch(setSelectedGame(game.name))}
                  className={`relative overflow-hidden w-full px-2.5 py-2 rounded-md border flex items-center gap-2.5 transition-all duration-200 text-left ${
                    isSelected
                      ? "border-violet-400/50 text-white shadow-[0_6px_20px_rgba(99,102,241,0.22)]"
                      : "bg-zinc-950/80 border-zinc-800/80 text-zinc-400 hover:bg-zinc-900/60 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  {/* Gradasi Matte Dark-Charcoal ke Indigo-Violet-Lilac seperti referensi kartu */}
                  {isSelected && (
                    <>
                      <span
                        aria-hidden="true"
                        className="block absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            "linear-gradient(115deg, #0d0f15 0%, #171b26 38%, #272343 60%, #4c2fc9 78%, #8b5cf6 90%, #d4b8ff 100%)",
                        }}
                      />
                      {/* Pendaran lembut lilac-violet di sisi kanan atas & aksen indigo halus di kiri bawah */}
                      <span
                        aria-hidden="true"
                        className="block absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(226, 204, 255, 0.82) 0%, rgba(139, 92, 246, 0.52) 38%, transparent 72%), radial-gradient(ellipse 48% 95% at 72% 0%, rgba(59, 68, 246, 0.55) 0%, transparent 65%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(79, 70, 229, 0.38) 0%, transparent 65%)",
                        }}
                      />
                    </>
                  )}

                  <img
                    className={`relative z-10 h-8 w-8 rounded-sm object-cover flex-shrink-0 border ${
                      isSelected
                        ? "border-white/35 shadow-sm"
                        : "border-zinc-800 opacity-75"
                    }`}
                    src={game.icon}
                    alt={game.name}
                  />
                  <div className="relative z-10 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3
                        className={`text-xs font-poppins-semi truncate ${
                          isSelected ? "text-white" : "text-zinc-300"
                        }`}
                      >
                        {game.name}
                      </h3>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-sm border font-poppins-medium flex-shrink-0 ${
                          isSelected
                            ? "bg-black/45 backdrop-blur-sm text-white border-white/25"
                            : "bg-zinc-900/70 text-zinc-500 border-zinc-800"
                        }`}
                      >
                        {game.tag}
                      </span>
                    </div>
                    <p
                      className={`text-[10px] truncate ${
                        isSelected
                          ? "text-zinc-200/90 font-poppins-medium"
                          : "text-zinc-500"
                      }`}
                    >
                      {isSelected ? "Aktif" : game.subtitle}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Tombol Testimoni Facebook */}
      <a
        href={FACEBOOK_TESTIMONI_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex-none bg-[#121215]/95 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 rounded-md px-3 py-2 flex items-center justify-between gap-2.5 transition-colors group"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-200 flex-shrink-0">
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
        <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-200 flex-shrink-0" />
      </a>

      {/* Livestream Notif Pembelian */}
      <Link
        href="/riwayat"
        className="w-full flex-1 min-h-[140px] lg:min-h-0 bg-[#121215]/95 border border-zinc-800 hover:border-zinc-700 rounded-md p-2.5 flex flex-col gap-2 transition-colors group overflow-hidden"
      >
        <div className="flex items-center justify-between flex-none px-0.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-poppins-semi text-emerald-400 uppercase tracking-wider">
            <Radio className="w-3 h-3" />
            <span>Live Pembelian</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400 group-hover:text-zinc-100 font-poppins-medium">
            <span>Riwayat</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>

        <div className="flex-1 min-h-0 max-h-40 lg:max-h-none overflow-y-auto space-y-1.5 pr-1 no-scrollbar">
          {liveOrders.slice(0, 12).map((live) => (
            <div
              key={live.id}
              className="flex items-center gap-2 bg-zinc-950 border border-zinc-800/80 rounded-sm px-2 py-1.5"
            >
              <ShoppingBag className="w-3 h-3 text-zinc-400 flex-shrink-0" />
              <p className="text-[10px] text-zinc-300 truncate flex-1 text-left">
                <span className="font-poppins-semi text-zinc-100">
                  {live.customer}
                </span>{" "}
                beli{" "}
                <span className="text-zinc-200">{live.item}</span>
              </p>
              <span className="text-[9px] text-zinc-500 flex-shrink-0">
                {live.date}
              </span>
            </div>
          ))}
        </div>
      </Link>
    </div>
  );
};

export default ListOption;
