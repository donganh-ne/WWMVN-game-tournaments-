import type { Metadata } from "next";
import { Playfair_Display, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import SessionProvider from "@/components/providers/SessionProvider";
import Navbar from "@/components/layout/Navbar";
import FloatingParticles from "@/components/atmosphere/FloatingParticles";

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-display",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  variable: "--font-heading",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GVG Tournament",
  description: "Nền tảng quản lý giải đấu GVG",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body
        className={`${dmSans.className} ${playfairDisplay.variable} ${cormorantGaramond.variable}`}
      >
        <a href="#main-content" className="skip-to-content">
          Bỏ qua điều hướng
        </a>

        <div className="grain-overlay" aria-hidden />
        <FloatingParticles />

        <SessionProvider>
          <Navbar />
          <main id="main-content" className="pt-16">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
