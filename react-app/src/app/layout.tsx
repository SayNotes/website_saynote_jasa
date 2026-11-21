import type { Metadata } from "next";
import "../index.css";
import { ReduxProvider } from "@/store/ReduxProvider";

export const metadata: Metadata = {
  title: "SAYNOTE TOP-UP | Honkai Star Rail • Genshin Impact • Arknights: Endfield",
  description: "Top-Up Game Instan dengan Desain Neobrutalism",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
