import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  robots: { index: false, follow: false },
};

export default function DashboardRoute() {
  return <AppShell initialView="dashboard" />;
}
