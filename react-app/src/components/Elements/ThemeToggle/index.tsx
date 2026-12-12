"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "@phosphor-icons/react/dist/ssr";
import {
  Theme,
  THEME_EVENT,
  readStoredTheme,
  setTheme,
} from "@/lib/theme";

interface ThemeToggleProps {
  className?: string;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = "" }) => {
  // null sampai terpasang di browser, agar ikon tidak beda antara server & klien
  const [theme, setThemeState] = useState<Theme | null>(null);

  useEffect(() => {
    setThemeState(readStoredTheme());
    const onChange = (e: Event) =>
      setThemeState((e as CustomEvent<Theme>).detail);
    window.addEventListener(THEME_EVENT, onChange);
    return () => window.removeEventListener(THEME_EVENT, onChange);
  }, []);

  const isDark = theme === "dark";
  const label = isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`nav-icon-btn w-9 ${className}`}
      aria-label={label}
      title={label}
    >
      {theme === null ? (
        <span className="h-4 w-4" aria-hidden="true" />
      ) : isDark ? (
        <Sun className="h-4 w-4" weight="bold" />
      ) : (
        <Moon className="h-4 w-4" weight="bold" />
      )}
    </button>
  );
};

export default ThemeToggle;
