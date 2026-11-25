"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import {
  useInstantNav,
  AppView,
  InstantRouterProvider,
  InstantLink as Link,
} from "@/context/InstantNav";
import HomePage from "@/components/pages/HomePage";
import CartPage from "@/components/pages/CartPage";
import LoginPage from "@/components/pages/LoginPage";
import RegisterPage from "@/components/pages/RegisterPage";
import ResetPasswordPage from "@/components/pages/ResetPasswordPage";
import RiwayatPage from "@/components/pages/RiwayatPage";
import CekOrderPage from "@/components/pages/CekOrderPage";
import ProfilePage from "@/components/pages/ProfilePage";
import CategoryPage from "@/components/pages/CategoryPage";
import FloatingWhatsApp from "@/components/Elements/FloatingWhatsApp";
import FloatingCartBar from "@/components/Elements/FloatingCartBar";
import ToastContainer from "@/components/Elements/ToastContainer";
import { useAppSelector } from "@/store/ReduxProvider";
import { Wrench, WhatsappLogo, Lock } from "@phosphor-icons/react/dist/ssr";

// Hanya Dashboard Admin (~120KB) yang dipisah dari bundle awal storefront,
// lalu di-preload otomatis di background saat user berstatus Admin agar buka tanpa kedip
const DashboardPage = dynamic(() => import("@/components/pages/DashboardPage"), {
  loading: () => <div className="min-h-screen bg-[#09090b]" />,
});

function ActiveView() {
  const { view } = useInstantNav();
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const maintenanceMode = useAppSelector((s) => s.catalog.config.maintenanceMode);
  const storeName = useAppSelector((s) => s.catalog.config.storeName);
  const announcement = useAppSelector((s) => s.catalog.config.announcement);
  const waNumber = useAppSelector((s) => s.catalog.config.waNumber);
  const userRole = useAppSelector((s) => s.auth.user?.role);

  useEffect(() => {
    if (userRole !== "Admin") return;
    const timer = setTimeout(() => {
      import("@/components/pages/DashboardPage").catch(() => {});
    }, 150);
    return () => clearTimeout(timer);
  }, [userRole]);

  const isMaintenanceBlocked =
    hydrated &&
    maintenanceMode &&
    view !== "dashboard" &&
    view !== "login" &&
    view !== "register" &&
    view !== "reset-password" &&
    userRole !== "Admin";

  if (isMaintenanceBlocked) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-4">
        <div className="bg-[#111114] border border-zinc-800 rounded-lg p-8 max-w-md w-full text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-md bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center">
            <Wrench className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-poppins-medium">
              {storeName}
            </p>
            <h1 className="text-lg sm:text-xl font-poppins-semi text-white">
              Toko Sedang Maintenance
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {announcement ||
                "Slot joki sedang tutup sementara saat pemeliharaan patch game. Silakan hubungi admin WA atau kembali beberapa saat lagi."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                "Halo Admin SAYNOTE, kapan toko buka kembali?"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 ui-btn-primary h-10 text-xs gap-1.5"
            >
              <WhatsappLogo className="w-4 h-4" />
              <span>Hubungi Admin WA</span>
            </a>
            <Link
              href="/login"
              className="ui-btn-secondary h-10 px-4 text-xs gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Login Admin</span>
            </Link>
          </div>
        </div>
        <ToastContainer />
      </div>
    );
  }

  const renderPage = () => {
    switch (view) {
      case "cart":
        return <CartPage />;
      case "login":
        return <LoginPage />;
      case "register":
        return <RegisterPage />;
      case "reset-password":
        return <ResetPasswordPage />;
      case "dashboard":
        return <DashboardPage />;
      case "riwayat":
        return <RiwayatPage />;
      case "cek-order":
        return <CekOrderPage />;
      case "profil":
        return <ProfilePage />;
      case "kategori":
        return <CategoryPage />;
      case "home":
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      {renderPage()}
      {(view === "home" || view === "kategori") && <FloatingCartBar />}
      {view !== "dashboard" &&
        view !== "login" &&
        view !== "register" &&
        view !== "reset-password" && <FloatingWhatsApp />}
      <ToastContainer />
    </>
  );
}

export default function AppShell({ initialView }: { initialView?: AppView }) {
  return (
    <InstantRouterProvider initialView={initialView}>
      <ActiveView />
    </InstantRouterProvider>
  );
}
