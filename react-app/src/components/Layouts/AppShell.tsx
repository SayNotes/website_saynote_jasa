"use client";

import React from "react";
import { useInstantNav, AppView, InstantRouterProvider } from "@/context/InstantNav";
import HomePage from "@/components/pages/HomePage";
import CartPage from "@/components/pages/CartPage";
import LoginPage from "@/components/pages/LoginPage";
import RegisterPage from "@/components/pages/RegisterPage";
import DashboardPage from "@/components/pages/DashboardPage";
import TestimoniPage from "@/components/pages/TestimoniPage";
import RiwayatPage from "@/components/pages/RiwayatPage";
import ProfilePage from "@/components/pages/ProfilePage";
import CategoryPage from "@/components/pages/CategoryPage";
import FloatingWhatsApp from "@/components/Elements/FloatingWhatsApp";

function ActiveView() {
  const { view } = useInstantNav();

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
