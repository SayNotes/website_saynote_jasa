import type { Metadata } from "next";
import React from "react";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Profil & Riwayat Pesanan",
  robots: { index: false, follow: false },
};

export default function ProfilRoutePage() {
  return <AppShell initialView="profil" />;
}
