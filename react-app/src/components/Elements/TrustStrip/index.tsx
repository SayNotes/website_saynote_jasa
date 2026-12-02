import React from "react";
import {
  ShieldCheck,
  QrCode,
  ListMagnifyingGlass,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";

const points = [
  { icon: ShieldCheck, title: "100% Manual", desc: "Tanpa cheat, bot & script" },
  { icon: QrCode, title: "QRIS Rp 0 Admin", desc: "E-wallet & m-banking" },
  { icon: ListMagnifyingGlass, title: "Lacak Real-time", desc: "Progres + bukti screenshot" },
  { icon: WhatsappLogo, title: "Koordinasi WA", desc: "Data akun tak diisi di web" },
];

const TrustStrip: React.FC = () => (
  <ul className="mt-4 sm:mt-5 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
    {points.map(({ icon: Icon, title, desc }) => (
      <li
        key={title}
        className="flex items-start sm:items-center gap-2.5 sm:gap-3 rounded-lg border border-zinc-800/80 bg-[#0f1418]/80 backdrop-blur-sm px-3 py-2.5 sm:px-4 sm:py-3 min-w-0"
      >
        <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-brand/10 border border-brand/25 text-brand flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" weight="duotone" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs sm:text-sm font-poppins-semi text-zinc-100 truncate">{title}</span>
          <span className="block text-[11px] sm:text-xs text-zinc-400 leading-snug line-clamp-2">{desc}</span>
        </span>
      </li>
    ))}
  </ul>
);

export default TrustStrip;
