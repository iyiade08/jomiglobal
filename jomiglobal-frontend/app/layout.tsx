import type { Metadata, Viewport } from "next";

import "./globals.css";
import { AuthProvider } from "../contexts/auth-context";
import { AnnouncementBar } from "../src/components/landing/announcement-bar";
import { SiteFooter } from "../src/components/landing/site-footer";
import { SiteHeader } from "../src/components/landing/site-header";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Jomi Global - Adorning Royals",
  description:
    "Premium fragrances, luxury accessories, eyewear and real gold, curated for people who express themselves with confidence.",
  openGraph: {
    title: "Jomi Global - Adorning Royals",
    description:
      "Premium fragrances, luxury accessories, eyewear and real gold, curated for people who express themselves with confidence.",
    url: "https://jomiglobal.com",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <AuthProvider>
          <AnnouncementBar />
          <SiteHeader />
          {children}
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
