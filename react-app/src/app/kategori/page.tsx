import type { Metadata } from "next";
import React from "react";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Katalog Layanan Joki Game",
  description:
    "Jelajahi seluruh kategori layanan joki manual SayNote Jasa: Rawat Akun, Eksplorasi Map 100%, Story & Quest, Event Permanen, Farming Material, hingga Endgame Clear.",
  alternates: {
    canonical: "/kategori",
  },
};

export default function KategoriRoutePage() {
  return <AppShell initialView="kategori" />;
}
