import type { Metadata } from "next";
import localFont from "next/font/local";
import "../index.css";
import { ReduxProvider } from "@/store/ReduxProvider";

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

export const metadata: Metadata = {
  title: "SAYNOTE JOKI | Jasa Joki Wuthering Waves, Genshin Impact, Honkai Star Rail & Arknights: Endfield",
  description: "Jasa Joki Game 100% Manual, Aman, & Transparan",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={poppins.variable}>
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
