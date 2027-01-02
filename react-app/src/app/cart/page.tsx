import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Keranjang Belanja",
  robots: { index: false, follow: false },
};

export default function CartRoute() {
  return <AppShell initialView="cart" />;
}
