import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomeRoute() {
  return <AppShell initialView="home" />;
}
