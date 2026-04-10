import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SessionProvider from "@/components/providers/SessionProvider";
import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/layout/PageTransition";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Dong Anh Esports",
  description: "Nen tang quan ly giai dau esports Dong Anh",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={inter.className}>
        <SessionProvider>
          <Navbar />
          <main>
            <PageTransition>{children}</PageTransition>
          </main>
        </SessionProvider>
      </body>
    </html>
  );
}
