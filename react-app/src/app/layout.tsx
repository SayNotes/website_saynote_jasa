import type { Metadata } from "next";
import localFont from "next/font/local";
import "../index.css";
import { ReduxProvider } from "@/store/ReduxProvider";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { fetchStorefrontSeed } from "@/lib/supabase/storefrontServer";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@/data/seo";

const poppins = localFont({
  src: [
    {
      path: "../assets/font/Poppins-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../assets/font/Poppins-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../assets/font/Poppins-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "jasa joki genshin impact",
    "jasa joki wuthering waves",
    "jasa joki wuwa",
    "jasa joki arknights endfield",
    "jasa joki honkai star rail",
    "joki eksplorasi map genshin",
    "joki eksplorasi endfield",
    "joki oculi genshin",
    "rawat akun genshin",
    "rawat akun wuwa",
    "saynote jasa",
    "saynote joki",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/images/banner-wuwa.jpg",
        width: 1920,
        height: 1080,
        alt: "SayNote Jasa — Jasa Joki Game 100% Manual & Aman",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/banner-wuwa.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/images/sn-mark.png", type: "image/png" }],
    shortcut: ["/images/sn-mark.png"],
    apple: [{ url: "/images/sn-mark.png", type: "image/png" }],
  },
};

// HTML toko diambil ulang dari database paling lama tiap 1 jam;
// perubahan dari Dashboard Admin langsung segar otomatis via /api/revalidate-storefront.
// (harus angka literal, samakan dengan STOREFRONT_REVALIDATE_SECONDS).
export const revalidate = 3600;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const storefrontSeed = await fetchStorefrontSeed();
  const structuredData = [buildOrganizationJsonLd(), buildWebsiteJsonLd()];

  return (
    <html lang="id" className={`${poppins.variable} dark`} suppressHydrationWarning>
      <head>
        {/* Pasang tema (terang/gelap) sebelum halaman tampil agar tidak berkedip */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <ReduxProvider storefrontSeed={storefrontSeed}>{children}</ReduxProvider>
      </body>
    </html>
  );
}
