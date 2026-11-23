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
  | "register"
  | "dashboard"
  | "testimoni"
  | "riwayat"
  | "profil";

interface NavContextType {
  view: AppView;
  navigate: (to: string) => void;
}

const NavContext = createContext<NavContextType>({
  view: "home",
  navigate: () => {},
});

export const useInstantNav = () => useContext(NavContext);

function pathToView(pathname: string): AppView {
  const clean = pathname.split("?")[0].replace(/\/+$/, "") || "/";
  if (clean === "/cart") return "cart";
  if (clean === "/login") return "login";
  if (clean === "/register") return "register";
  if (clean === "/dashboard") return "dashboard";
  if (clean === "/testimoni") return "testimoni";
  if (clean === "/riwayat") return "riwayat";
  if (clean === "/profil") return "profil";
  return "home";
}

export function InstantRouterProvider({
  initialView,
  children,
}: {
  initialView?: AppView;
  children: React.ReactNode;
}) {
  const [view, setView] = useState<AppView>(() => {
    if (initialView) return initialView;
    if (typeof window !== "undefined") {
      return pathToView(window.location.pathname);
    }
    return "home";
  });

  useEffect(() => {
    setView(pathToView(window.location.pathname));

    const handlePopState = () => {
      setView(pathToView(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const targetView = pathToView(to);
    setView(targetView);
    if (typeof window !== "undefined") {
      const targetPath = targetView === "home" && to === "/" ? "/" : `/${targetView}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, "", targetPath);
      }
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  return (
    <NavContext.Provider value={{ view, navigate }}>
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
  const { navigate } = useInstantNav();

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
    if (href.startsWith("/")) {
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
