import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  if (!browserClient) {
    browserClient = createBrowserClient(url, key);
  }
  return browserClient;
}

export async function signInWithGoogleOAuth(nextPath?: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const supabase = getSupabaseBrowserClient();
  if (!url || !key || !supabase) {
    throw new Error("Koneksi autentikasi belum terkonfigurasi.");
  }

  const safeNext =
    nextPath &&
    nextPath.startsWith("/") &&
    !nextPath.startsWith("//") &&
    !nextPath.includes("\\")
      ? nextPath
      : "";

  // First-party Google OAuth flow on our own domain (hides *.supabase.co from Google prompt)
  if (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    const directUrl = safeNext
      ? `/auth/google?next=${encodeURIComponent(safeNext)}`
      : "/auth/google";
    window.location.assign(directUrl);
    return;
  }

  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    if (res.ok) {
      const settings = (await res.json()) as {
        external?: Record<string, boolean>;
      };
      if (settings.external && settings.external.google === false) {
        throw new Error(
          "Provider Google belum diaktifkan di Supabase Dashboard (Authentication → Sign In / Providers → Google)."
        );
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes("Provider Google")) {
      throw err;
    }
  }

  const callbackBase = `${window.location.origin}/auth/callback`;
  const redirectTo = safeNext
    ? `${callbackBase}?next=${encodeURIComponent(safeNext)}`
    : callbackBase;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error) {
    throw new Error(error.message || "Gagal menghubungkan ke akun Google.");
  }
}
