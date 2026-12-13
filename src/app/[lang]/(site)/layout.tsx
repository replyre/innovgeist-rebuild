import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { siteFacts } from "@/site/nav";
import type { Locale } from "@/i18n/config";

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Locale;
  return (
    <>
      <Header lang={lang} />
      {children}
      <Footer lang={lang} />
      <WhatsAppFloat number={siteFacts().whatsapp} />
    </>
  );
}
