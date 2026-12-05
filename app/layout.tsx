import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { baseUrl, indexable, site } from "@/lib/site";
import "./globals.css";

const title = "Dually: per-app volume, audio routing and EQ for Mac";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title,
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.name, title, description: site.description, locale: "en" },
  twitter: { card: "summary_large_image", title, description: site.description },
  // Indexable only when SITE_INDEXING=on, which is set for Production (see lib/site.ts).
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0e",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="bg-ink">
      <body>
        <a
          href="#main"
          className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-full bg-mint px-4 py-2 text-sm font-medium text-mint-ink focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
        {/* Vercel Web Analytics (page views) and Speed Insights (Web Vitals): no cookies (see README). */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
