import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "IvoireTech | Smartphones, ordinateurs et accessoires à Abidjan", template: "%s | IvoireTech" },
  description: "Smartphones, ordinateurs, TV et accessoires neufs à Abidjan. Boutique à Treichville, livraison et commande sur WhatsApp.",
  openGraph: { siteName: SITE.name, locale: "fr_CI", type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
