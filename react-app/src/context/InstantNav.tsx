"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

export type AppView =
  | "home"
  | "cart"
  | "login"
  | "dashboard"
  | "riwayat"
  | "cek-order"
  | "profil"
  | "kategori";

interface NavContextType {
  view: AppView;
  query: string;
  hasProvider: boolean;
  navigate: (to: string) => void;
}

const NavContext = createContext<NavContextType>({
  view: "home",
  query: "",
  hasProvider: false,
  navigate: (to: string) => {
    if (typeof window !== "undefined") {
      window.location.assign(to);
    }
  },
});

export const useInstantNav = () => useContext(NavContext);

const SPA_PATHS = new Set([
  "/",
  "/home",
  "/cart",
  "/login",
  "/register",
  "/reset-password",
  "/dashboard",
  "/riwayat",
  "/cek-order",
  "/profil",
  "/kategori",
]);

function isSpaHref(href: string): boolean {
  const clean = href.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  return SPA_PATHS.has(clean);
}

function pathToView(pathname: string): AppView {
  const clean = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  if (clean === "/cart") return "cart";
  if (clean === "/login") return "login";
  if (clean === "/register") return "login";
  if (clean === "/reset-password") return "login";
  if (clean === "/dashboard") return "dashboard";
  if (clean === "/riwayat") return "riwayat";
  if (clean === "/cek-order") return "cek-order";
  if (clean === "/profil") return "profil";
  if (clean === "/kategori") return "kategori";
  return "home";
}

export function InstantRouterProvider({
  initialView,
  children,
}: {
  initialView?: AppView;
  children: React.ReactNode;
}) {
  const [view, setView] = useState<AppView>(() => initialView || "home");

  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    setView(pathToView(window.location.pathname));
    setQuery(window.location.search || "");

    const handlePopState = () => {
      setView(pathToView(window.location.pathname));
      setQuery(window.location.search || "");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (!isSpaHref(to)) {
      if (typeof window !== "undefined") {
        window.location.assign(to);
      }
      return;
    }
    const targetView = pathToView(to);
    const searchIndex = to.indexOf("?");
    const search = searchIndex !== -1 ? to.slice(searchIndex) : "";
    setView(targetView);
    setQuery(search);
    if (typeof window !== "undefined") {
      const basePath =
        targetView === "home" && to === "/" ? "/" : `/${targetView}`;
      const targetUrl = `${basePath}${search}`;
      if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
        window.history.pushState({}, "", targetUrl);
      }
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  return (
    <NavContext.Provider value={{ view, query, hasProvider: true, navigate }}>
      {children}
    </NavContext.Provider>
  );
}

interface InstantLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  prefetch?: boolean;
  children: React.ReactNode;
}

export const InstantLink: React.FC<InstantLinkProps> = ({
  href,
  onClick,
  children,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  prefetch: _prefetch,
  ...rest
}) => {
  const { hasProvider, navigate } = useInstantNav();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    if (hasProvider && href.startsWith("/") && isSpaHref(href)) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
