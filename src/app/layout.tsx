import type { Metadata, Viewport } from "next";
// @ts-ignore Next.js handles global CSS imports at build time.
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { CompareTray } from "@/components/storefront/CompareTray";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Qubee Electronics — Premium Computers & Technology in Addis Ababa",
    template: "%s | Qubee Electronics",
  },
  description:
    "Explore brand-new laptops, Dubai-used business machines, gaming systems, desktops, monitors, printers, SSDs, and accessories in Addis Ababa, Ethiopia. Inquire directly via WhatsApp.",
  keywords: [
    "Qubee Electronics",
    "laptops Addis Ababa",
    "Dubai used laptops Ethiopia",
    "gaming laptops Addis Ababa",
    "computers Ethiopia",
    "monitors printers SSD Addis Ababa",
  ],
  openGraph: {
    type: "website",
    locale: "en_ET",
    siteName: "Qubee Electronics",
    title: "Qubee Electronics — Premium Computers & Technology in Addis Ababa",
    description:
      "Curated brand-new and Dubai-used laptops, gaming machines, desktops, monitors, and accessories with direct WhatsApp consultation.",
    images: [{ url: "/images/hero-laptop.jpg", width: 1200, height: 675, alt: "Qubee Electronics" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Qubee Electronics — Addis Ababa",
    description:
      "Brand-new and Dubai-used laptops, gaming machines, desktops, monitors, and printers in Addis Ababa.",
    images: ["/images/hero-laptop.jpg"],
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: "#06080E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Ethiopic:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--color-gallery)] text-[var(--color-ink)] antialiased selection:bg-[#2563EB]/20 selection:text-[#0B0F19]">
        <MotionProvider>
          <LanguageProvider>
            <StoreProvider>
              {children}
              <CompareTray />
              <ToastContainer />
            </StoreProvider>
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
