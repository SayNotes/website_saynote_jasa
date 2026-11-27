import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://saynotejasa.my.id";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/home",
          "/kategori",
          "/cek-order",
          "/riwayat",
          "/privacy",
          "/terms",
        ],
        disallow: [
          "/dashboard",
          "/profil",
          "/cart",
          "/login",
          "/register",
          "/reset-password",
          "/auth/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
