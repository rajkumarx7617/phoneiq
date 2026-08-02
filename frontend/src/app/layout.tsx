import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Syne } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "PhoneIQ AI — Resale Profit Prediction for Mobile Traders",
  description:
    "AI-powered used smartphone intelligence. Fair market value, max buy price, expected profit, demand, liquidity, and buy/negotiate/skip decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${syne.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="atmosphere min-h-full flex flex-col">
        <SiteNav />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--line)] py-8 text-center text-sm text-[var(--muted)]">
          PhoneIQ AI · Profit prediction for smartphone resellers
        </footer>
      </body>
    </html>
  );
}
