import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

const poppins = localFont({
  src: [
    { path: "../fonts/poppins-400.woff2", weight: "400" },
    { path: "../fonts/poppins-500.woff2", weight: "500" },
    { path: "../fonts/poppins-600.woff2", weight: "600" },
    { path: "../fonts/poppins-700.woff2", weight: "700" },
    { path: "../fonts/poppins-800.woff2", weight: "800" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://saji-nusantara-catering.vercel.app"),
  title: { default: "Saji Nusantara, restoran dan katering", template: "%s | Saji Nusantara" },
  description: "Masakan rumah yang dimasak hari ini. Pesan makanan, reservasi meja, dan katering acara di Malang.",
  openGraph: { images: ["/foto/koki.jpg"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#4a030c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={poppins.variable}>
      <body>
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
