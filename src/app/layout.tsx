import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Saji Nusantara — Restoran & Catering",
  description: "Masakan rumah yang dimasak hari ini juga. Reservasi meja dan pesan catering acara.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${serif.variable} ${sans.variable}`}>
        <div className="aurora" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
