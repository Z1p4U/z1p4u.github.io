import type { Metadata } from "next";
import Script from "next/script";
import { SiteChrome } from "@/components/site-chrome";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";
import { siteUrl } from "@/lib/seo";
import { GA_MEASUREMENT_ID } from "@/constants/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Thant Zin Htet | Full-Stack Developer",
  authors: [{ name: "Thant Zin Htet" }],
  creator: "Thant Zin Htet",
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "180x180" },
      { url: "/assets/logo/zip-tile.svg", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });
          `}
        </Script>
        <AppProviders>
          <SiteChrome>{children}</SiteChrome>
        </AppProviders>
      </body>
    </html>
  );
}
