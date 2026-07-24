import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/siteConfig";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { AppInsights } from "@/components/analytics/app-insights";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Random Travel Notes",
    template: "%s | Random Travel Notes",
  },
  description: siteConfig.description,
  keywords: [
    "travel",
    "travel blog",
    "travel notes",
    "city guides",
    "food",
    "culture",
    "Latin America",
  ],
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Random Travel Notes",
  },
  twitter: {
    card: "summary_large_image",
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[--background] text-stone-900">
        {children}
        <GoogleAnalytics />
        <AppInsights />
      </body>
    </html>
  );
}
