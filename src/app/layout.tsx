import type { Metadata, Viewport } from "next";
import { martianMono, monaSans } from "@/lib/fonts";
import { rootMetadata } from "@/seo/metadata";
import { JsonLd, organizationLd, websiteLd } from "@/seo/jsonld";
import "./globals.css";

export const metadata: Metadata = {
  ...rootMetadata,
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};

export const viewport: Viewport = { themeColor: "#FDFCFA", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${monaSans.variable} ${martianMono.variable}`}>
      <body>
        <a
          href="#main"
          className="fixed left-3 top-[-60px] z-50 rounded-m bg-n-900 px-3 py-2 text-small text-n-0 focus:top-3"
        >
          Skip to content
        </a>
        {children}
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </body>
    </html>
  );
}
