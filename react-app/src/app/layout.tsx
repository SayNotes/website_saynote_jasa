import type { Metadata } from "next";
import localFont from "next/font/local";
import "../index.css";
import { ReduxProvider } from "@/store/ReduxProvider";

const poppinsRegular = localFont({
  src: "../assets/font/Poppins-Regular.ttf",
  variable: "--font-poppins-regular",
  display: "swap",
});

const poppinsMedium = localFont({
  src: "../assets/font/Poppins-Medium.ttf",
  variable: "--font-poppins-medium",
  display: "swap",
});

const poppinsSemi = localFont({
  src: "../assets/font/Poppins-SemiBold.ttf",
  variable: "--font-poppins-semi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAYNOTE TOP-UP | Honkai Star Rail • Genshin Impact • Arknights: Endfield",
  description: "Top-Up Game Instan dan Resmi",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${poppinsRegular.variable} ${poppinsMedium.variable} ${poppinsSemi.variable}`}
    >
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
