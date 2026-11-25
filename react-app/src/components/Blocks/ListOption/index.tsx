"use client";

import React, { useEffect } from "react";
import AppImage from "@/components/Elements/AppImage";
import {
  ArrowSquareOut as ExternalLink,
  ArrowRight,
  GameController as Gamepad2,
} from "@phosphor-icons/react/dist/ssr";
import { InstantLink as Link } from "@/context/InstantNav";
import {
  useAppDispatch,
  useAppSelector,
  setSelectedGame,
  defaultOrders,
  defaultGameAvailability,
} from "@/store/ReduxProvider";
import type { GameTitle } from "@/data/products";

interface GameOption {
  name: GameTitle;
  icon: string;
  subtitle: string;
  tag: string;
  activeClass: string;
  baseGradient: string;
  glowGradient: string;
}

const DEFAULT_FACEBOOK_URL = "https://www.facebook.com";

const ListOption: React.FC = () => {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.filter.selectedGame);
  const reduxOrders = useAppSelector((s) => s.catalog.orders);
  const reduxAvailability = useAppSelector(
    (s) => s.catalog.config.gameAvailability
  );
  const reduxFacebookUrl = useAppSelector(
    (s) => s.catalog.config.facebookUrl
  );
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const facebookUrl =
    (hydrated && reduxFacebookUrl?.trim()) || DEFAULT_FACEBOOK_URL;

  const gameAvailability = hydrated
    ? reduxAvailability || defaultGameAvailability
    : defaultGameAvailability;

  useEffect(() => {
    if (
      hydrated &&
      selected !== "Semua" &&
      gameAvailability[selected as GameTitle] === "hidden"
    ) {
      dispatch(setSelectedGame("Semua"));
    }
  }, [hydrated, selected, gameAvailability, dispatch]);

  const liveOrders = hydrated ? reduxOrders : defaultOrders;
  const isAllActive = selected === "Semua";

  const pic1 = "54795ec619ebda94c86d00184861c96f.webp";
  const pic2 = "e52da5a31de788599378924f0e639557.webp";
  const pic3 = "endfield-icon.jpg";
  const pic4 = "wuwa-icon.jpg";

  const games: GameOption[] = [
    {
      name: "Wuthering Waves",
      icon: `/images/${pic4}`,
      subtitle: "Solaris-3 World",
      tag: "Action RPG",
      // Base warna ikon resmi Yangyang: Midnight Obsidian-Slate ke Sapphire Blue & Cool Silver Mist
      activeClass:
        "border-sky-400/55 text-white shadow-[0_6px_20px_rgba(56,189,248,0.22)]",
      baseGradient:
        "linear-gradient(115deg, #0b0e14 0%, #151e30 38%, #1f3564 60%, #2f559e 78%, #7aa7e8 91%, #e2ecfb 100%)",
      glowGradient:
        "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(226, 236, 251, 0.88) 0%, rgba(122, 167, 232, 0.50) 38%, transparent 72%), radial-gradient(ellipse 46% 90% at 74% 0%, rgba(56, 189, 248, 0.32) 0%, transparent 62%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(30, 58, 138, 0.36) 0%, transparent 65%)",
    },
    {
      name: "Genshin Impact",
      icon: `/images/${pic1}`,
      subtitle: "Teyvat World",
      tag: "RPG",
      // Base warna ikon Paimon: Celestial Indigo-Cobalt + aksen halus Starlight Gold (harmoni komplementer lembut)
      activeClass:
        "border-indigo-400/55 text-white shadow-[0_6px_20px_rgba(79,107,219,0.24)]",
      baseGradient:
        "linear-gradient(115deg, #0b0d17 0%, #131830 38%, #22306b 60%, #3b55b8 78%, #6488ea 91%, #dbeafe 100%)",
      glowGradient:
        "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(219, 234, 254, 0.85) 0%, rgba(99, 134, 240, 0.55) 38%, transparent 72%), radial-gradient(ellipse 46% 90% at 74% 0%, rgba(250, 204, 21, 0.28) 0%, transparent 62%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(67, 94, 196, 0.36) 0%, transparent 65%)",
    },
    {
      name: "Honkai Star Rail",
      icon: `/images/${pic2}`,
      subtitle: "Astral Express",
      tag: "Turn-Based",
      // Base warna ikon March 7th: Sakura Rose-Magenta + pendaran Ice Sky-Cyan (harmoni analog-split khas ikon)
      activeClass:
        "border-pink-400/55 text-white shadow-[0_6px_20px_rgba(236,72,153,0.24)]",
      baseGradient:
        "linear-gradient(115deg, #120c14 0%, #231326 38%, #5b1d4e 60%, #b82d7a 78%, #f472b6 91%, #fce7f3 100%)",
      glowGradient:
        "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(252, 231, 243, 0.85) 0%, rgba(244, 114, 182, 0.55) 38%, transparent 72%), radial-gradient(ellipse 50% 95% at 72% 4%, rgba(56, 189, 248, 0.48) 0%, transparent 66%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(219, 39, 119, 0.34) 0%, transparent 65%)",
    },
    {
      name: "Arknights: Endfield",
      icon: `/images/${pic3}`,
      subtitle: "Talos-II Frontier",
      tag: "3D Action",
      // Base warna ikon Perlica: Industrial Charcoal-Olive ke Volt Yellow-Gold (monokromatik hangat bebas kusam)
      activeClass:
        "border-yellow-400/55 text-white shadow-[0_6px_20px_rgba(234,179,8,0.22)]",
      baseGradient:
        "linear-gradient(115deg, #11110d 0%, #222010 38%, #4d430d 60%, #9a840c 78%, #e2c914 91%, #fef08a 100%)",
      glowGradient:
        "radial-gradient(ellipse 55% 120% at 96% 18%, rgba(254, 249, 195, 0.88) 0%, rgba(234, 208, 22, 0.55) 38%, transparent 72%), radial-gradient(ellipse 46% 90% at 72% 0%, rgba(202, 178, 12, 0.50) 0%, transparent 64%), radial-gradient(ellipse 40% 80% at 10% 105%, rgba(161, 138, 10, 0.32) 0%, transparent 65%)",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-2.5 h-full">
      {/* Daftar Pilihan Game */}
      <div className="bg-[#121215]/95 border border-zinc-800/90 rounded-lg p-3 flex flex-col gap-2.5 flex-none">
        <div className="flex items-center justify-between px-0.5">
          <span className="inline-flex items-center gap-1.5 text-sm font-poppins-semi text-zinc-100 tracking-tight">
            <Gamepad2 className="w-4 h-4 text-zinc-400" />
            <span>Pilih Game</span>
          </span>
          <button
            type="button"
            onClick={() => dispatch(setSelectedGame("Semua"))}
            className={`px-2 py-0.5 rounded text-xs transition-colors ${
              isAllActive
                ? "bg-zinc-100 text-zinc-950 font-poppins-semi"
                : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 font-poppins-medium"
            }`}
          >
            Semua
          </button>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 font-poppins-regular">
          {games
            .filter((g) => (gameAvailability[g.name] || "active") !== "hidden")
            .map((game) => {
              const mode = gameAvailability[game.name] || "active";
              const isUnavailable = mode === "unavailable";
              const isActive = !isUnavailable && (isAllActive || selected === game.name);
              const isSelectedUnavailable = isUnavailable && selected === game.name;
              return (
                <li key={game.name} className="w-full">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        setSelectedGame(
                          selected === game.name ? "Semua" : game.name
                        )
                      )
                    }
                    className={`relative overflow-hidden w-full px-2.5 py-2 rounded-md border flex items-center gap-2.5 transition-all duration-200 text-left ${
                      isUnavailable
                        ? isSelectedUnavailable
                          ? "bg-zinc-900/90 border-zinc-600 text-zinc-400"
                          : "bg-zinc-950/70 border-zinc-800/70 text-zinc-500 hover:border-zinc-700"
                        : isActive
                        ? game.activeClass
                        : "bg-zinc-950/80 border-zinc-800/80 text-zinc-400 hover:bg-zinc-900/60 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    {/* Gradasi Sesuai Base Warna Ikon & Prinsip Harmoni Warna */}
                    {isActive && (
                      <>
                        <span
                          aria-hidden="true"
                          className="block absolute inset-0 pointer-events-none"
                          style={{ background: game.baseGradient }}
                        />
                        <span
                          aria-hidden="true"
                          className="block absolute inset-0 pointer-events-none"
                          style={{ background: game.glowGradient }}
                        />
                      </>
                    )}

                    <AppImage
                      src={game.icon}
                      alt={game.name}
                      width={36}
                      height={36}
                      sizes="36px"
                      className={`relative z-10 h-9 w-9 rounded-md object-cover flex-shrink-0 border ${
                        isUnavailable
                          ? "border-zinc-800 grayscale opacity-50"
                          : isActive
                          ? "border-white/40 shadow-sm"
                          : "border-zinc-800 opacity-75"
                      }`}
                    />
                    <div className="relative z-10 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3
                          className={`text-[13px] font-poppins-semi truncate leading-snug ${
                            isUnavailable
                              ? "text-zinc-400"
                              : isActive
                              ? "text-white"
                              : "text-zinc-300"
                          }`}
                        >
                          {game.name}
                        </h3>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-poppins-medium flex-shrink-0 ${
                            isUnavailable
                              ? "bg-zinc-900 text-zinc-500 border-zinc-800"
                              : isActive
                              ? "bg-black/55 backdrop-blur-sm text-white border-white/25"
                              : "bg-zinc-900/80 text-zinc-400 border-zinc-800"
                          }`}
                        >
                          {isUnavailable ? "Tutup" : game.tag}
                        </span>
                      </div>
                      <p
                        className={`text-xs truncate leading-snug mt-0.5 ${
                          isUnavailable
                            ? "text-zinc-500"
                            : isActive
                            ? "text-zinc-100/90 font-poppins-medium"
                            : "text-zinc-500"
                        }`}
                      >
                        {isUnavailable
                          ? "Layanan sedang tutup"
                          : isActive
                          ? "Aktif"
                          : game.subtitle}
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
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex-none bg-[#121215]/95 border border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-900 rounded-lg px-3 py-2.5 flex items-center justify-between gap-2.5 transition-colors group"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-200 flex-shrink-0">
            <svg
              className="w-4 h-4 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
            </svg>
          </div>
          <div className="min-w-0 text-left">
            <p className="text-[13px] font-poppins-semi text-zinc-100 truncate leading-snug">
              Testimoni Facebook
            </p>
            <p className="text-xs text-zinc-400 truncate">
              Lihat ulasan di Facebook
            </p>
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 flex-shrink-0" />
      </a>

      {/* Livestream Notif Pembelian */}
      <Link
        href="/riwayat"
        className="w-full flex-1 min-h-[168px] lg:min-h-0 bg-[#121215]/95 border border-zinc-800/90 hover:border-zinc-700 rounded-lg p-3 flex flex-col gap-2.5 transition-colors group overflow-hidden"
      >
        <div className="flex items-center justify-between flex-none px-0.5 pb-1.5 border-b border-zinc-800/70">
          <span className="inline-flex items-center gap-2 text-xs font-poppins-semi text-zinc-100 tracking-tight">
            <span className="relative flex h-2 w-2 flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>Live Pembelian</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-400 group-hover:text-zinc-100 font-poppins-medium transition-colors">
            <span>Semua</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>

        <div className="relative flex-1 min-h-0 overflow-hidden">
          {liveOrders.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center px-3 py-6">
              <p className="text-xs text-zinc-500 leading-relaxed">
                Transaksi terbaru pelanggan akan tampil otomatis secara real-time di sini.
              </p>
            </div>
          ) : (
            <>
              <div className="h-full max-h-48 lg:max-h-none overflow-y-auto space-y-1.5 pr-0.5 pb-5 no-scrollbar">
                {liveOrders.slice(0, 12).map((live) => {
                  const matchedGame = games.find((g) => g.name === live.game);
                  const iconSrc = matchedGame?.icon || `/images/${pic2}`;
                  const shortTime = live.date.replace(/^Hari ini,\s*/i, "");
                  const dotColor =
                    live.status === "Completed"
                      ? "bg-emerald-400"
                      : live.status === "InProgress"
                      ? "bg-sky-400"
                      : live.status === "Cancelled"
                      ? "bg-rose-400"
                      : "bg-amber-400";

                  return (
                    <div
                      key={live.id}
                      className="flex items-center gap-2.5 bg-zinc-950/90 border border-zinc-800/80 hover:border-zinc-700/90 rounded-md px-2.5 py-2 transition-colors"
                    >
                      <div className="relative flex-shrink-0">
                        <AppImage
                          src={iconSrc}
                          alt={live.game}
                          width={28}
                          height={28}
                          sizes="28px"
                          className="w-7 h-7 rounded-md object-cover border border-zinc-800"
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ${dotColor} ring-2 ring-zinc-950`}
                        />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-poppins-semi text-zinc-100 truncate leading-snug">
                            {live.customer}
                          </span>
                          <span className="text-[11px] text-zinc-500 flex-shrink-0 tabular-nums">
                            {shortTime}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 truncate leading-snug">
                          {live.item}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* Soft fade di tepi bawah agar daftar tidak terpotong kasar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#121215] via-[#121215]/75 to-transparent"
              />
            </>
          )}
        </div>
      </Link>
    </div>
  );
};

export default ListOption;
