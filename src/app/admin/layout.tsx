import type { Metadata } from "next";
import { martianMono, monaSans } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://innovgeist.com"),
  title: { absolute: "Admin · Innovgeist" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${monaSans.variable} ${martianMono.variable}`}>
      <body className="min-h-dvh bg-bg">{children}</body>
    </html>
  );
}
