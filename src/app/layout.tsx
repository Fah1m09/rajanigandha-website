import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { DM_Sans, Sora } from "next/font/google";
import "../tailwind.css";
import "../assets/scss/App.scss";
import "../assets/scss/brand.scss";
import "../assets/scss/home.scss";
import "../assets/scss/pages.scss";
import "../assets/scss/assistant.scss";
import SiteShell from "../components/SiteShell";
import RouteTracker from "../components/RouteTracker";
import { siteUrl } from "../data/seo";

// Fonts are downloaded at build time and served from this site (no request to Google),
// preloaded, and given size-matched fallbacks so text doesn't shift when they arrive.
const sora = Sora({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-sora", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--font-dm-sans", display: "swap" });

export const metadata: Metadata = {
  // Makes canonical and share-image links absolute (see siteUrl in data/seo.ts)
  metadataBase: new URL(siteUrl),
  title: {
    default: "Rajanigandha International",
    template: "%s | Rajanigandha International",
  },
  description: "Diagnostic equipment, reagents and technical service for laboratories across Bangladesh.",
  applicationName: "Rajanigandha International",
  openGraph: { type: "website", siteName: "Rajanigandha International", locale: "en_BD" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable}`}>
      <body>
        <SiteShell>{children}</SiteShell>
        {/* Reads the query string, so it must sit in Suspense for the static export */}
        <Suspense fallback={null}>
          <RouteTracker />
        </Suspense>
      </body>
    </html>
  );
}
