import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Admin · Innovgeist" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg">{children}</div>;
}
