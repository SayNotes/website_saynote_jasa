import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/joki/",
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
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
