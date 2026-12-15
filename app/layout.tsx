import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sleeping in Dirty Sheets — Casting Call Now Open",
  description:
    "Casting call for Sleeping in Dirty Sheets, a feature film written by Larry Everett. Seven recurring roles. Filming in Charleston, South Carolina.",
  openGraph: {
    title: "Sleeping in Dirty Sheets — Casting Call Now Open",
    description: "Some secrets don't wash out. Seven recurring roles. Filming in Charleston, South Carolina.",
    images: ["/images/hero.webp"],
    type: "website",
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
