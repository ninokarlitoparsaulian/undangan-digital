import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TemuHari — Undangan Digital yang Berkesan",
  description: "Temukan desain undangan digital, personalisasikan ceritamu, dan bagikan momen spesial dengan mudah.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
