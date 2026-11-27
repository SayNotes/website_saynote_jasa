"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const MAIN_ROUTES = ["/home", "/cart", "/cek-order", "/login", "/dashboard"];

export default function RoutePreloader() {
  const router = useRouter();

  useEffect(() => {
    // Eagerly prefetch all core routes after initial mount so transitions are instant
    const timer = setTimeout(() => {
      MAIN_ROUTES.forEach((route) => {
        router.prefetch(route);
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [router]);

  return null;
}
