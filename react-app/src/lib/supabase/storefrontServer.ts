import { createClient } from "@supabase/supabase-js";

/**
 * Data toko mentah (baris database) yang diambil di server saat render,
 * supaya HTML pertama dan Google langsung melihat katalog, banner, dan
 * status buka/tutup per game yang asli, bukan katalog bawaan di kode.
 * Pemetaan ke bentuk Redux dilakukan di ReduxProvider (client).
 */
export interface StorefrontSeed {
  settings: Record<string, unknown> | null;
  services: Record<string, unknown>[];
  banners: Record<string, unknown>[];
}

/** Berapa detik HTML toko boleh di-cache sebelum diambil ulang dari database.
 *  Perubahan dari Dashboard Admin tetap langsung segar via /api/revalidate-storefront. */
export const STOREFRONT_REVALIDATE_SECONDS = 3600;

export async function fetchStorefrontSeed(): Promise<StorefrontSeed | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  try {
    const supabase = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            next: {
              revalidate: STOREFRONT_REVALIDATE_SECONDS,
              tags: ["storefront"],
            },
          }),
      },
    });

    const [settingsRes, servicesRes, bannersRes] = await Promise.all([
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
    ]);

    if (settingsRes.error || servicesRes.error || bannersRes.error) {
      return null;
    }

    return {
      settings: (settingsRes.data as Record<string, unknown> | null) ?? null,
      services: (servicesRes.data as Record<string, unknown>[] | null) ?? [],
      banners: (bannersRes.data as Record<string, unknown>[] | null) ?? [],
    };
  } catch {
    // Database tidak terjangkau saat build/render: pakai katalog bawaan,
    // lalu browser tetap mengambil data asli setelah halaman dimuat.
    return null;
  }
}
