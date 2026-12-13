import type { Metadata } from "next";
import { martianMono, monaSans } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://innovgeist.com"),
  title: "Innovgeist",
  robots: { index: false, follow: false },
};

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
      </body>
    </html>
  );
}
