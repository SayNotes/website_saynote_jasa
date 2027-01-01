import type { Metadata } from "next";
import localFont from "next/font/local";
import "../index.css";
import { ReduxProvider } from "@/store/ReduxProvider";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { fetchStorefrontSeed } from "@/lib/supabase/storefrontServer";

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

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://saynotejasa.my.id";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SayNote Jasa",
    template: "%s · SayNote Jasa",
  },
  description:
    "Jasa Joki Game 100% Manual, Aman, & Transparan untuk Wuthering Waves, Genshin Impact, Honkai Star Rail, dan Arknights: Endfield. Rawat akun, quest, eksplorasi map, & farming material.",
  keywords: [
    "jasa joki wuthering waves",
    "jasa joki genshin impact",
    "jasa joki honkai star rail",
    "jasa joki arknights endfield",
    "rawat akun genshin",
    "rawat akun wuwa",
    "saynote jasa",
    "saynote joki",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "SayNote Jasa",
    title: "SayNote Jasa — Jasa Joki Game 100% Manual & Aman",
    description:
      "Rawat akun harian/bulanan, Archon & Main Quest, Endgame Clear, dan Farming Material dengan pelacakan status real-time.",
    images: [
      {
        url: "/images/banner-wuwa.jpg",
        width: 1920,
        height: 1080,
        alt: "SayNote Jasa — Layanan Joki Game",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SayNote Jasa — Jasa Joki Game 100% Manual",
    description:
      "Layanan joki Wuthering Waves, Genshin Impact, Honkai Star Rail, & Arknights: Endfield dengan lacak order real-time.",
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

// HTML toko diambil ulang dari database paling lama tiap 60 detik
// (harus angka literal, samakan dengan STOREFRONT_REVALIDATE_SECONDS).
export const revalidate = 60;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const storefrontSeed = await fetchStorefrontSeed();

  return (
    <html lang="id" className={`${poppins.variable} dark`} suppressHydrationWarning>
      <head>
        {/* Pasang tema (terang/gelap) sebelum halaman tampil agar tidak berkedip */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ReduxProvider storefrontSeed={storefrontSeed}>{children}</ReduxProvider>
      </body>
    </html>
  );
}
