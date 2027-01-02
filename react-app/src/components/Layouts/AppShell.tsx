"use client";

import React, { useEffect } from "react";
import { applyTheme, readStoredTheme } from "@/lib/theme";
import dynamic from "next/dynamic";
import {
  useInstantNav,
  AppView,
  InstantRouterProvider,
  InstantLink as Link,
} from "@/context/InstantNav";
import HomePage from "@/components/pages/HomePage";
import FloatingWhatsApp from "@/components/Elements/FloatingWhatsApp";
import FloatingCartBar from "@/components/Elements/FloatingCartBar";
import ToastContainer from "@/components/Elements/ToastContainer";
import { useAppSelector, useHydrated } from "@/store/ReduxProvider";
import { Wrench, WhatsappLogo, Lock } from "@phosphor-icons/react/dist/ssr";

// Halaman selain beranda dipisah dari bundle awal (lebih ringan di setiap halaman),
// lalu dimuat diam-diam saat browser senggang agar pindah halaman tetap instan.
const viewFallback = () => <div className="min-h-screen bg-page" />;
const loadCart = () => import("@/components/pages/CartPage");
const loadLogin = () => import("@/components/pages/LoginPage");
const loadRiwayat = () => import("@/components/pages/RiwayatPage");
const loadCekOrder = () => import("@/components/pages/CekOrderPage");
const loadProfile = () => import("@/components/pages/ProfilePage");
const loadCategory = () => import("@/components/pages/CategoryPage");
const CartPage = dynamic(loadCart, { loading: viewFallback });
const LoginPage = dynamic(loadLogin, { loading: viewFallback });
const RiwayatPage = dynamic(loadRiwayat, { loading: viewFallback });
const CekOrderPage = dynamic(loadCekOrder, { loading: viewFallback });
const ProfilePage = dynamic(loadProfile, { loading: viewFallback });
const CategoryPage = dynamic(loadCategory, { loading: viewFallback });

// Hanya Dashboard Admin (~120KB) yang dipisah dari bundle awal storefront,
// lalu di-preload otomatis di background saat user berstatus Admin agar buka tanpa kedip
const DashboardPage = dynamic(() => import("@/components/pages/DashboardPage"), {
  loading: () => <div className="min-h-screen bg-page" />,
});

function ActiveView() {
  const { view } = useInstantNav();
  const hydrated = useHydrated();
  const maintenanceMode = useAppSelector((s) => s.catalog.config.maintenanceMode);
  const storeName = useAppSelector((s) => s.catalog.config.storeName);
  const announcement = useAppSelector((s) => s.catalog.config.announcement);
  const waNumber = useAppSelector((s) => s.catalog.config.waNumber);
  const userRole = useAppSelector((s) => s.auth.user?.role);

  // Prefetch halaman lain saat browser senggang (setelah halaman pertama tampil)
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const prefetch = () => {
      [loadCategory, loadCart, loadCekOrder, loadRiwayat, loadProfile, loadLogin].forEach(
        (load) => load().catch(() => {})
      );
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(prefetch, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(prefetch, 2500);
    return () => clearTimeout(t);
  }, []);

  // Dashboard admin selalu gelap; halaman lain mengikuti pilihan pengguna
  useEffect(() => {
    applyTheme(view === "dashboard" ? "dark" : readStoredTheme());
  }, [view]);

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
    userRole !== "Admin";

  if (isMaintenanceBlocked) {
    return (
      <div className="min-h-screen bg-page text-zinc-100 flex items-center justify-center p-4">
        <div className="bg-card border border-zinc-800 rounded-lg p-8 max-w-md w-full text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-md bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center">
            <Wrench className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-poppins-medium">
              {storeName}
            </p>
            <h1 className="text-lg sm:text-xl font-poppins-semi text-fg">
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
      {/* Di keranjang sudah ada tombol "Pesan via WhatsApp", jadi tombol melayang disembunyikan */}
      {view !== "dashboard" && view !== "login" && view !== "cart" && (
        <FloatingWhatsApp />
      )}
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
