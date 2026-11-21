"use client";

import React from "react";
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
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 gap-section">
      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-poppins-regular">
        {games.map((game, index) => {
          const isSelected = selected === game.name;
          return (
            <li key={index} className="w-full">
              <button
                type="button"
                className={`w-full p-3 rounded-md border flex items-center gap-3 transition-colors duration-150 text-left ${
                  isSelected
                    ? "bg-zinc-900 border-blue-500 text-white"
                    : "bg-[#121215] border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                }`}
                onClick={() => dispatch(setSelectedGame(game.name))}
              >
                <img
                  className={`h-10 w-10 sm:h-11 sm:w-11 rounded-sm object-cover flex-shrink-0 border ${
                    isSelected ? "border-blue-500" : "border-zinc-800 opacity-85"
                  }`}
                  src={game.icon}
                  alt={game.name}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-poppins-semi truncate">
                      {game.name}
                    </h3>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-sm border font-poppins-medium flex-shrink-0 ${
                        isSelected
                          ? "bg-blue-500/15 text-blue-400 border-blue-500/40"
                          : "bg-zinc-950 text-zinc-400 border-zinc-800"
                      }`}
                    >
                      {game.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                    {isSelected ? "Filter aktif (klik lagi untuk reset)" : game.subtitle}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ListOption;
