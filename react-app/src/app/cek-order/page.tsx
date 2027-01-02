import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Cek Status Order & Lacak Invoice",
  description:
    "Lacak status pengerjaan dan lihat bukti screenshot hasil joki game Anda secara real-time menggunakan Kode Invoice SayNote Jasa tanpa perlu login.",
  alternates: {
    canonical: "/cek-order",
  },
};

export default function CekOrderRoute() {
  return <AppShell initialView="cek-order" />;
}
