import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Live Pembelian & Riwayat Transaksi",
  description:
    "Pantau transaksi terbaru layanan joki Genshin Impact, Wuthering Waves, Arknights: Endfield, dan Honkai: Star Rail di SayNote Jasa secara transparan.",
  alternates: {
    canonical: "/riwayat",
  },
};

export default function RiwayatRoute() {
  return <AppShell initialView="riwayat" />;
}
