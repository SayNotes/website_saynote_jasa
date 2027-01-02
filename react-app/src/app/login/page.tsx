import type { Metadata } from "next";
import AppShell from "@/components/Layouts/AppShell";

export const metadata: Metadata = {
  title: "Masuk Akun",
  robots: { index: false, follow: false },
};

export default function LoginRoute() {
  return <AppShell initialView="login" />;
}
