import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

// Link-preview image for Facebook, Instagram DMs, iMessage, X, LinkedIn, WhatsApp, etc.
// 1200 × 630 JPG in public/images/social-share-2027.jpg.
const shareImage = {
  url: "/images/social-share-2027.jpg",
  width: 1200,
  height: 630,
  alt: "Sleeping in Dirty Sheets — Casting Call Now Open. Filming February 8–12, 2027 in Charleston, SC.",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sleeping in Dirty Sheets — Casting Call Now Open",
  description:
    "Casting call for Sleeping in Dirty Sheets, a feature film written by Larry Everett and directed by Felicia Rivers. Seven recurring roles. Deadline to submit: Monday, December 28, 2026. Filming February 8–12, 2027 in Charleston, South Carolina.",
  openGraph: {
    title: "Sleeping in Dirty Sheets — Casting Call Now Open",
    description: "Some secrets don't wash out. Seven recurring roles. Submit by Monday, December 28, 2026. Filming February 8–12, 2027 in Charleston, South Carolina.",
    images: [shareImage],
    type: "website",
    siteName: "Sleeping in Dirty Sheets",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sleeping in Dirty Sheets — Casting Call Now Open",
    description: "Some secrets don't wash out. Seven recurring roles. Submit by Monday, December 28, 2026. Filming February 8–12, 2027 in Charleston, South Carolina.",
    images: [shareImage],
  },
};

export const viewport: Viewport = { themeColor: "#0d0a07" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Montserrat:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
