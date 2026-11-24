"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  useInstantNav,
  AppView,
  InstantRouterProvider,
  InstantLink as Link,
} from "@/context/InstantNav";
import HomePage from "@/components/pages/HomePage";
import FloatingWhatsApp from "@/components/Elements/FloatingWhatsApp";
import ToastContainer from "@/components/Elements/ToastContainer";
import { useAppSelector } from "@/store/ReduxProvider";
import { Wrench, WhatsappLogo, Lock } from "@phosphor-icons/react/dist/ssr";

const PageLoader = () => (
  <div className="min-h-screen bg-[#09090b] text-zinc-400 flex items-center justify-center text-sm">
    Memuat halaman...
  </div>
);

// Code-splitting halaman sekunder agar bundle awal & compile Next.js jauh lebih ringan
const CartPage = dynamic(() => import("@/components/pages/CartPage"), {
  loading: PageLoader,
});
const LoginPage = dynamic(() => import("@/components/pages/LoginPage"), {
  loading: PageLoader,
});
const RegisterPage = dynamic(() => import("@/components/pages/RegisterPage"), {
  loading: PageLoader,
});
const DashboardPage = dynamic(() => import("@/components/pages/DashboardPage"), {
  loading: PageLoader,
  ssr: false,
});
const TestimoniPage = dynamic(() => import("@/components/pages/TestimoniPage"), {
  loading: PageLoader,
});
const RiwayatPage = dynamic(() => import("@/components/pages/RiwayatPage"), {
  loading: PageLoader,
});
const CekOrderPage = dynamic(() => import("@/components/pages/CekOrderPage"), {
  loading: PageLoader,
});
const ProfilePage = dynamic(() => import("@/components/pages/ProfilePage"), {
  loading: PageLoader,
});
const CategoryPage = dynamic(() => import("@/components/pages/CategoryPage"), {
  loading: PageLoader,
});

function ActiveView() {
  const { view } = useInstantNav();
  const maintenanceMode = useAppSelector((s) => s.catalog.config.maintenanceMode);
  const storeName = useAppSelector((s) => s.catalog.config.storeName);
  const announcement = useAppSelector((s) => s.catalog.config.announcement);
  const waNumber = useAppSelector((s) => s.catalog.config.waNumber);
  const userRole = useAppSelector((s) => s.auth.user?.role);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isMaintenanceBlocked =
    mounted &&
    maintenanceMode &&
    view !== "dashboard" &&
    view !== "login" &&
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
      case "dashboard":
        return <DashboardPage />;
      case "testimoni":
        return <TestimoniPage />;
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
      {view !== "dashboard" && <FloatingWhatsApp />}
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
