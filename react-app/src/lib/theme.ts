// Tema website: gelap (default) atau terang. Disimpan di localStorage.
// Dashboard admin selalu gelap.

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "sn-theme";
export const THEME_EVENT = "sn-theme-change";

export function readStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // mode privat / storage penuh: tetap ganti tampilan untuk sesi ini
  }
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
}

/**
 * Script kecil yang dijalankan di <head> sebelum halaman tampil,
 * supaya tidak ada kedip putih/gelap saat pertama dibuka.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var d=location.pathname.indexOf('/dashboard')===0;var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(!d&&t==='light'){document.documentElement.classList.remove('dark')}}catch(e){}})();`;
